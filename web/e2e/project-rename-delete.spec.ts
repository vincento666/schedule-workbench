import { expect, test, type Page } from "@playwright/test";
import { seedFixtures } from "./fixtures";

async function exportWorkspace(page: Page): Promise<{
  projects: { id: string; title: string }[];
  items: { id: string; title: string; projectId: string | null; plainDate?: string; endsDate?: string }[];
}> {
  const res = await page.request.get("/api/export");
  return (await res.json()) as never;
}

test("004.8 project: renaming from the row header persists; empty title rejected", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const row = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  await row.getByRole("rowheader", { name: "Alpha" }).hover();
  await row.getByRole("button", { name: "重命名项目 Alpha" }).click();

  const input = page.getByLabel("项目名");
  await expect(input).toHaveValue("Alpha");

  // Empty title is rejected: no rename happens.
  await input.fill("   ");
  await input.press("Enter");
  await expect(page.getByRole("rowheader", { name: "Alpha" })).toBeVisible();

  // Rename for real.
  await row.getByRole("rowheader", { name: "Alpha" }).hover();
  await row.getByRole("button", { name: "重命名项目 Alpha" }).click();
  const input2 = page.getByLabel("项目名");
  await input2.fill("阿尔法");
  const persisted = page.waitForResponse(
    (r) => r.url().includes("/api/projects/") && r.request().method() === "PUT",
  );
  await input2.press("Enter");
  await persisted;

  await expect(page.getByRole("rowheader", { name: "阿尔法" })).toBeVisible();

  // Canonical: survives a reload.
  await page.reload();
  await expect(page.getByRole("rowheader", { name: "阿尔法" })).toBeVisible();
  const exported = await exportWorkspace(page);
  expect(exported.projects.find((p) => p.id === "alpha")?.title).toBe("阿尔法");
});

test("004.8 project: delete confirms inline, cascades across views, persists", async ({
  page,
}) => {
  await seedFixtures(page);
  // An undated Beta node so the inbox has a Beta group to cascade away.
  const created = await page.request.post("/api/items", {
    data: { projectId: "beta", title: "未排期想法", kind: "task" },
  });
  expect(created.ok()).toBe(true);
  await page.goto("/prototype");

  const row = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Beta" }) });

  // Two-step confirm, cancel path: Escape keeps everything.
  await row.getByRole("rowheader", { name: "Beta" }).hover();
  await row.getByRole("button", { name: "删除项目 Beta" }).click();
  await expect(row.getByRole("button", { name: "确认删除项目 Beta" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("rowheader", { name: "Beta" })).toBeVisible();
  let exported = await exportWorkspace(page);
  expect(exported.projects.some((p) => p.id === "beta")).toBe(true);
  expect(exported.items.some((i) => i.id === "n3")).toBe(true);

  // Confirm for real.
  await row.getByRole("rowheader", { name: "Beta" }).hover();
  await row.getByRole("button", { name: "删除项目 Beta" }).click();
  const deleted = page.waitForResponse(
    (r) => r.url().includes("/api/projects/") && r.request().method() === "DELETE",
  );
  await row.getByRole("button", { name: "确认删除项目 Beta" }).click();
  await deleted;

  // Row and all its nodes disappear from the matrix…
  await expect(page.getByRole("rowheader", { name: "Beta" })).toHaveCount(0);
  await expect(page.getByText("User interviews")).toHaveCount(0);
  // …from the month calendar…
  await page.getByRole("tab", { name: "日历" }).click();
  await expect(page.getByText("Focus block")).toHaveCount(0);
  await page.getByRole("tab", { name: "矩阵" }).click();
  // …and the inbox group is gone.
  await expect(page.getByTestId("inbox-group-beta")).toHaveCount(0);
  await expect(page.getByText("未排期想法")).toHaveCount(0);

  // Canonical: survives a reload; other projects and nodes untouched.
  await page.reload();
  await expect(page.getByRole("rowheader", { name: "Beta" })).toHaveCount(0);
  exported = await exportWorkspace(page);
  expect(exported.projects.map((p) => p.id).sort()).toEqual(["alpha", "gamma"]);
  expect(exported.items.map((i) => i.id).sort()).toEqual(["n1", "n2", "n5"]);
});

test("004.8 project: undo restores the project and its nodes with original ids", async ({
  page,
}) => {
  await seedFixtures(page);
  // 007-review R1: n3 carries a span — the undo restore must bring back BOTH
  // plainDate and endsDate (the canonical-create seam used to drop endsDate).
  const span = await page.request.put("/api/items/n3", { data: { endsDate: "2026-07-25" } });
  expect(span.ok()).toBeTruthy();
  await page.goto("/prototype");

  const row = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  await row.getByRole("rowheader", { name: "Beta" }).hover();
  await row.getByRole("button", { name: "删除项目 Beta" }).click();
  const deleted = page.waitForResponse(
    (r) => r.url().includes("/api/projects/") && r.request().method() === "DELETE",
  );
  await row.getByRole("button", { name: "确认删除项目 Beta" }).click();
  await deleted;
  await expect(page.getByRole("rowheader", { name: "Beta" })).toHaveCount(0);

  // Undo: the notice (shown after the restore chain is persisted) is the
  // synchronization point for the reload assertions below.
  await page.getByRole("button", { name: "撤销" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "已撤销项目操作" }),
  ).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Beta" })).toBeVisible();

  // Nodes land back in their original cells.
  const restoredRow = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  await expect(
    restoredRow
      .locator('[role="gridcell"][data-date="2026-07-23"]')
      .getByText("User interviews"),
  ).toBeVisible();
  await expect(
    restoredRow
      .locator('[role="gridcell"][data-date="2026-07-30"]')
      .getByText("Focus block"),
  ).toBeVisible();

  // Canonical after reload: original ids, project, and dates.
  await page.reload();
  await expect(page.getByRole("rowheader", { name: "Beta" })).toBeVisible();
  const exported = await exportWorkspace(page);
  expect(exported.projects.some((p) => p.id === "beta" && p.title === "Beta")).toBe(true);
  const n3 = exported.items.find((i) => i.id === "n3");
  expect(n3?.projectId).toBe("beta");
  expect(n3?.plainDate).toBe("2026-07-23");
  expect(n3?.endsDate).toBe("2026-07-25");
  const n4 = exported.items.find((i) => i.id === "n4");
  expect(n4?.projectId).toBe("beta");
  expect(n4?.plainDate).toBe("2026-07-30");
});

test("004.8 project: undo restores the old title after a rename", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const row = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  await row.getByRole("rowheader", { name: "Alpha" }).hover();
  await row.getByRole("button", { name: "重命名项目 Alpha" }).click();
  const input = page.getByLabel("项目名");
  await input.fill("阿尔法");
  const renamed = page.waitForResponse(
    (r) => r.url().includes("/api/projects/") && r.request().method() === "PUT",
  );
  await input.press("Enter");
  await renamed;
  await expect(page.getByRole("rowheader", { name: "阿尔法" })).toBeVisible();

  // Undo: the notice (shown after the canonical rename-back has landed) is
  // the synchronization point for the reload assertions below.
  await page.getByRole("button", { name: "撤销" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "已撤销项目操作" }),
  ).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Alpha" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("rowheader", { name: "Alpha" })).toBeVisible();
  const exported = await exportWorkspace(page);
  expect(exported.projects.find((p) => p.id === "alpha")?.title).toBe("Alpha");
});

test("004.8 project: POST /api/projects rejects an explicit id that already exists", async ({
  page,
}) => {
  await seedFixtures(page);

  // Explicit-id conflict: 409, never an overwrite (004.10 hygiene).
  const conflict = await page.request.post("/api/projects", {
    data: { title: "冒名顶替", id: "alpha" },
  });
  expect(conflict.status()).toBe(409);
  const exported = await exportWorkspace(page);
  expect(exported.projects.find((p) => p.id === "alpha")?.title).toBe("Alpha");

  // A free explicit id still works — this is the undo-restore path.
  const created = await page.request.post("/api/projects", {
    data: { title: "显式编号", id: "explicit-1" },
  });
  expect(created.status()).toBe(201);
  const after = await exportWorkspace(page);
  expect(after.projects.find((p) => p.id === "explicit-1")?.title).toBe("显式编号");
});

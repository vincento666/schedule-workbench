import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// Same fail-fast root resolution as progress-display.spec.ts: the harness
// always runs with its own throwaway data root.
function workspaceRoot(): string {
  const root = process.env.SCHEDULE_WORKBENCH_ROOT;
  if (!root) {
    throw new Error(
      "e2e must run with SCHEDULE_WORKBENCH_ROOT set — never fall back to default-workspace",
    );
  }
  return root;
}

/** Credit actualMinutes directly in the canonical item record (test seeding). */
async function setActualMinutes(itemId: string, minutes: number): Promise<void> {
  const path = resolve(workspaceRoot(), "items", `${itemId}.json`);
  const item = JSON.parse(await readFile(path, "utf8")) as Record<string, unknown>;
  item.actualMinutes = minutes;
  await writeFile(path, `${JSON.stringify(item, null, 2)}\n`);
}

/** Write minutes fields directly into the canonical item record (test seeding). */
async function patchItemFile(
  itemId: string,
  patch: Record<string, unknown>,
): Promise<void> {
  const path = resolve(workspaceRoot(), "items", `${itemId}.json`);
  const item = JSON.parse(await readFile(path, "utf8")) as Record<string, unknown>;
  Object.assign(item, patch);
  await writeFile(path, `${JSON.stringify(item, null, 2)}\n`);
}

async function apiCreateNode(
  page: Page,
  input: { title: string; kind: string; projectId?: string },
): Promise<void> {
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", ...input },
  });
  if (!res.ok()) throw new Error(`create node failed: ${await res.text()}`);
}

/** Switch to the table view and return its region. */
async function openTable(page: Page) {
  await page.goto("/prototype");
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "表格" })
    .click();
  const region = page.getByRole("region", { name: "表格视图" });
  await expect(region).toBeVisible();
  return region;
}

function rowTitles(page: Page): Promise<string[]> {
  return page.locator('[data-testid="table-row"] .table-cell-title').allTextContents();
}

function row(page: Page, title: string) {
  return page.locator('[data-testid="table-row"]').filter({ hasText: title });
}

test("006.1 table view: 表格 tab switches to the table and persists across reload", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const switcher = page.getByRole("tablist", { name: "视图切换" });
  await expect(switcher.getByRole("tab", { name: "矩阵" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toBeVisible();

  await switcher.getByRole("tab", { name: "表格" }).click();
  await expect(switcher.getByRole("tab", { name: "表格" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "表格视图" })).toBeVisible();
  expect(await page.evaluate(() => window.localStorage.getItem("sw.view"))).toBe("table");

  await page.reload();
  await expect(page.getByRole("region", { name: "表格视图" })).toBeVisible();
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toHaveCount(0);
  await expect(switcher.getByRole("tab", { name: "表格" })).toHaveAttribute(
    "aria-selected",
    "true",
  );

  // Switching back to the matrix restores the Slice 1 view.
  await switcher.getByRole("tab", { name: "矩阵" }).click();
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toBeVisible();
});

test("006.1 table view: every item listed with all columns, inbox rows last by default", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "Inbox task", kind: "task", projectId: "beta" });
  // Timed block + credited minutes to exercise the 时间 / 实际时间 columns.
  await page.request.put("/api/items/n4", { data: { startsAt: "09:00", endsAt: "10:30" } });
  await setActualMinutes("n2", 45);

  const region = await openTable(page);

  // Default order: date asc → startsAt asc; the undated inbox row is last.
  expect(await rowTitles(page)).toEqual([
    "Design review",
    "User interviews",
    "Build matrix",
    "Focus block",
    "Launch",
    "Inbox task",
  ]);

  const review = row(page, "Design review");
  await expect(review.locator(".table-cell-status")).toContainText("○");
  await expect(review.locator(".table-cell-status")).toContainText("计划中");
  await expect(review.locator(".table-cell-kind")).toHaveText("里程碑");
  await expect(review.locator(".table-cell-project")).toHaveText("Alpha");
  await expect(review.locator(".table-cell-date")).toHaveText("7月22日");
  await expect(review.locator(".table-cell-time")).toHaveText("—");
  await expect(review.locator(".table-cell-actual")).toHaveText("—");

  const focus = row(page, "Focus block");
  await expect(focus.locator(".table-cell-kind")).toHaveText("时间块");
  await expect(focus.locator(".table-cell-time")).toHaveText("09:00–10:30");

  await expect(row(page, "Build matrix").locator(".table-cell-actual")).toHaveText("45 分钟");
  await expect(row(page, "User interviews").locator(".table-cell-status")).toContainText("已完成");
  await expect(row(page, "Build matrix").locator(".table-cell-status")).toContainText("进行中");

  // Inbox row: no date, no time.
  const inbox = row(page, "Inbox task");
  await expect(inbox.locator(".table-cell-date")).toHaveText("—");
  await expect(inbox.locator(".table-cell-project")).toHaveText("Beta");

  await expect(region.getByRole("columnheader", { name: "标题" })).toBeVisible();
  await expect(region.getByRole("columnheader", { name: "实际时间" })).toBeVisible();
});

test("006.UAT R2 table view: 实际/预估 columns render adaptive units, dash semantics unchanged", async ({
  page,
}) => {
  await seedFixtures(page);
  // Known minutes across every unit band; n4 keeps both cells unset (dash).
  await patchItemFile("n1", { actualMinutes: 45, estimatedMinutes: 90 });
  await patchItemFile("n2", { actualMinutes: 1560, estimatedMinutes: 120 });
  await patchItemFile("n3", { actualMinutes: 15120, estimatedMinutes: 0 });
  await openTable(page);

  await expect(row(page, "Design review").locator(".table-cell-actual")).toHaveText("45 分钟");
  await expect(row(page, "Design review").locator(".table-cell-estimate")).toHaveText("1.5 小时");
  await expect(row(page, "Build matrix").locator(".table-cell-actual")).toHaveText("1.1 天");
  await expect(row(page, "Build matrix").locator(".table-cell-estimate")).toHaveText("2 小时");
  await expect(row(page, "User interviews").locator(".table-cell-actual")).toHaveText("1.5 周");
  // An explicit 0 estimate is a real value → "0 分钟"; unset cells stay dash.
  await expect(row(page, "User interviews").locator(".table-cell-estimate")).toHaveText("0 分钟");
  await expect(row(page, "Focus block").locator(".table-cell-actual")).toHaveText("—");
  await expect(row(page, "Focus block").locator(".table-cell-estimate")).toHaveText("—");
});

test("006.1 table view: date header sorts both directions, inbox last either way", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "Inbox task", kind: "task" });
  await openTable(page);

  const dateHeader = page.getByRole("columnheader", { name: "日期" });
  await dateHeader.getByRole("button").click();
  await expect(dateHeader).toHaveAttribute("aria-sort", "ascending");
  expect(await rowTitles(page)).toEqual([
    "Design review",
    "User interviews",
    "Build matrix",
    "Focus block",
    "Launch",
    "Inbox task",
  ]);

  await dateHeader.getByRole("button").click();
  await expect(dateHeader).toHaveAttribute("aria-sort", "descending");
  expect(await rowTitles(page)).toEqual([
    "Launch",
    "Focus block",
    "Build matrix",
    "User interviews",
    "Design review",
    "Inbox task",
  ]);
});

test("006.1 table view: title and 实际时间 sort; empty values last in both directions", async ({
  page,
}) => {
  await seedFixtures(page);
  await apiCreateNode(page, { title: "Inbox task", kind: "task" });
  await setActualMinutes("n2", 45);
  await setActualMinutes("n3", 25);
  await openTable(page);

  const titleHeader = page.getByRole("columnheader", { name: "标题" });
  await titleHeader.getByRole("button").click();
  expect(await rowTitles(page)).toEqual([
    "Build matrix",
    "Design review",
    "Focus block",
    "Inbox task",
    "Launch",
    "User interviews",
  ]);
  await titleHeader.getByRole("button").click();
  expect(await rowTitles(page)).toEqual([
    "User interviews",
    "Launch",
    "Inbox task",
    "Focus block",
    "Design review",
    "Build matrix",
  ]);

  const actualHeader = page.getByRole("columnheader", { name: "实际时间" });
  await actualHeader.getByRole("button").click();
  await expect(actualHeader).toHaveAttribute("aria-sort", "ascending");
  expect(await rowTitles(page)).toEqual([
    "User interviews",
    "Build matrix",
    "Design review",
    "Focus block",
    "Launch",
    "Inbox task",
  ]);
  // Descending: the two credited rows flip; the empty cells stay last.
  await actualHeader.getByRole("button").click();
  expect((await rowTitles(page)).slice(0, 2)).toEqual(["Build matrix", "User interviews"]);
  expect((await rowTitles(page)).slice(-4)).toEqual([
    "Design review",
    "Focus block",
    "Launch",
    "Inbox task",
  ]);
});

test("006.1 table view: search matches titles case-insensitively, never project names", async ({
  page,
}) => {
  await seedFixtures(page);
  await openTable(page);

  const search = page.getByRole("searchbox", { name: "搜索标题" });
  await search.fill("design");
  expect(await rowTitles(page)).toEqual(["Design review"]);
  await search.fill("DESIGN");
  expect(await rowTitles(page)).toEqual(["Design review"]);

  // "Alpha" is a project title, not an item title: no matches.
  await search.fill("alpha");
  await expect(page.locator('[data-testid="table-row"]')).toHaveCount(0);
  await expect(page.getByText("没有匹配的事项")).toBeVisible();

  await search.fill("");
  expect(await rowTitles(page)).toHaveLength(5);
});

test("006.1 table view: status/kind/project/stage chips combine with each other and search", async ({
  page,
}) => {
  await seedFixtures(page);
  // One stage assigned to n1 so the 阶段 filter group exists.
  const stageRes = await page.request.post("/api/stages", {
    data: { title: "草稿", colorToken: "blue" },
  });
  const { stage } = (await stageRes.json()) as { stage: { id: string } };
  await page.request.put("/api/items/n1", { data: { stageId: stage.id } });
  const region = await openTable(page);

  // Status group: OR semantics surface through a single selection first.
  const statusGroup = region.getByRole("group", { name: "状态" });
  await statusGroup.getByRole("button", { name: "已完成" }).click();
  expect(await rowTitles(page)).toEqual(["User interviews"]);
  // Toggle off restores the full list.
  await statusGroup.getByRole("button", { name: "已完成" }).click();
  expect(await rowTitles(page)).toHaveLength(5);

  // Kind group.
  await region.getByRole("group", { name: "类型" }).getByRole("button", { name: "里程碑" }).click();
  expect(await rowTitles(page)).toEqual(["Design review", "Launch"]);

  // AND across groups: 计划中 + 里程碑 + 项目 Alpha leaves only Design review.
  await statusGroup.getByRole("button", { name: "计划中" }).click();
  expect(await rowTitles(page)).toEqual(["Design review", "Launch"]);
  // 006.UAT R2: the project chips live in the primary tab row ABOVE the
  // filter bar (same group label, same toggle semantics) — not inside the bar.
  const projectTabs = region.locator(".table-project-tabs");
  await expect(projectTabs.getByRole("button", { name: "Alpha" })).toBeVisible();
  await expect(
    region.locator(".table-filter-bar").getByRole("group", { name: "项目" }),
  ).toHaveCount(0);
  const tabsBox = (await projectTabs.boundingBox())!;
  const barBox = (await region.locator(".table-filter-bar").boundingBox())!;
  expect(tabsBox.y + tabsBox.height).toBeLessThanOrEqual(barBox.y + 1);
  // Filtering works from the new location.
  await projectTabs.getByRole("button", { name: "Beta" }).click();
  await expect(page.locator('[data-testid="table-row"]')).toHaveCount(0);
  await projectTabs.getByRole("button", { name: "Alpha" }).click();
  expect(await rowTitles(page)).toEqual(["Design review"]);

  // Stage group appears only when stages exist; ANDs with the rest.
  await region.getByRole("group", { name: "阶段" }).getByRole("button", { name: "草稿" }).click();
  expect(await rowTitles(page)).toEqual(["Design review"]);

  // Search ANDs with the active chips.
  await page.getByRole("searchbox", { name: "搜索标题" }).fill("launch");
  await expect(page.locator('[data-testid="table-row"]')).toHaveCount(0);
  await page.getByRole("searchbox", { name: "搜索标题" }).fill("design");
  expect(await rowTitles(page)).toEqual(["Design review"]);
});

test("006.1 table view: clicking a row selects it; inspector edits persist", async ({ page }) => {
  await seedFixtures(page);
  await openTable(page);

  await row(page, "Design review").click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  await expect(inspector.getByLabel("标题")).toHaveValue("Design review");

  // Editing stays with the inspector (single edit path); the row follows.
  await inspector.getByLabel("标题").fill("Design review v2");
  await inspector.getByLabel("标题").press("Enter");
  expect(await rowTitles(page)).toContain("Design review v2");

  await page.reload();
  await page.getByRole("region", { name: "表格视图" }).waitFor();
  expect(await rowTitles(page)).toContain("Design review v2");
});

test("006.1 table view: empty states for an empty workspace and no matches", async ({ page }) => {
  await page.request.post("/api/clear-workspace");
  await openTable(page);
  await expect(page.getByText("还没有事项")).toBeVisible();
  await expect(page.locator('[data-testid="table-row"]')).toHaveCount(0);

  await seedFixtures(page);
  await openTable(page);
  await page.getByRole("searchbox", { name: "搜索标题" }).fill("不存在的事项");
  await expect(page.getByText("没有匹配的事项")).toBeVisible();
  await expect(page.locator('[data-testid="table-row"]')).toHaveCount(0);
});

test("006.1 table view: table chrome is Chinese with no English residue", async ({ page }) => {
  await seedFixtures(page);
  const region = await openTable(page);

  await expect(page.getByRole("tab", { name: "表格" })).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "搜索标题" })).toBeVisible();
  for (const label of ["状态", "类型", "项目", "日期", "时间", "实际时间"]) {
    // exact: 时间 is a substring of 实际时间/预估时间 (006.UAT R3 rename).
    await expect(
      region.getByRole("columnheader", { name: label, exact: true }),
    ).toBeVisible();
  }
  await expect(region.getByRole("group", { name: "状态" })).toBeVisible();
  await expect(region.getByRole("group", { name: "类型" })).toBeVisible();
  await expect(region.getByRole("group", { name: "项目" })).toBeVisible();

  // Chrome-only sweep: column headers plus the fixed status/kind filter
  // groups. Project/stage chips carry user-data titles and stay as entered.
  const headerText = await region.locator("thead").innerText();
  const statusGroupText = await region.getByRole("group", { name: "状态" }).innerText();
  const kindGroupText = await region.getByRole("group", { name: "类型" }).innerText();
  expect(`${headerText}\n${statusGroupText}\n${kindGroupText}`).not.toMatch(/[A-Za-z]{2,}/);
  await expect(page.getByRole("searchbox", { name: "搜索标题" })).toHaveAttribute(
    "placeholder",
    "按标题搜索",
  );
});

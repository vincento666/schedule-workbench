import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// Same fail-fast root resolution as table-view.spec.ts: the harness always
// runs with its own throwaway data root.
function workspaceRoot(): string {
  const root = process.env.SCHEDULE_WORKBENCH_ROOT;
  if (!root) {
    throw new Error(
      "e2e must run with SCHEDULE_WORKBENCH_ROOT set — never fall back to default-workspace",
    );
  }
  return root;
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

interface StateItem {
  id: string;
  actualMinutes?: number;
  estimatedMinutes?: number;
}

async function stateEstimatedMinutes(page: Page, itemId: string): Promise<number | undefined> {
  const res = await page.request.get("/api/state");
  const body = (await res.json()) as { items: StateItem[] };
  return body.items.find((i) => i.id === itemId)?.estimatedMinutes;
}

/**
 * The inspector commit seam is optimistic: the UI reflects the edit before the
 * PUT lands. Register this BEFORE the action that commits, and await it before
 * any canonical /api/state read — the bare read races the async write
 * (006-review checker flake: expected undefined, got 45).
 */
function waitForItemPut(page: Page, itemId: string) {
  return page.waitForResponse(
    (res) =>
      res.request().method() === "PUT" &&
      res.url().includes(`/api/items/${itemId}`) &&
      res.ok(),
  );
}

async function selectNode(page: Page, title: string) {
  await page.getByTestId("schedule-node").filter({ hasText: title }).click();
}

function inspectorOf(page: Page) {
  return page.getByRole("complementary", { name: "检查器" });
}

test("006.3 estimates: inspector 预估分钟 input commits, persists via /api/state and reload", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = inspectorOf(page);
  await selectNode(page, "Build matrix");
  const input = inspector.getByLabel("预估分钟");
  await expect(input).toHaveValue("");

  const setPut = waitForItemPut(page, "n2");
  await input.fill("45");
  await input.press("Enter");
  await expect(input).toHaveValue("45");
  // Optimistic commit: wait for the PUT before the canonical read.
  await setPut;
  expect(await stateEstimatedMinutes(page, "n2")).toBe(45);

  await page.reload();
  await selectNode(page, "Build matrix");
  await expect(inspectorOf(page).getByLabel("预估分钟")).toHaveValue("45");
  expect(await stateEstimatedMinutes(page, "n2")).toBe(45);
});

test("006.3 estimates: invalid input reverts with role=alert and never persists", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = inspectorOf(page);
  await selectNode(page, "Build matrix");
  const input = inspector.getByLabel("预估分钟");

  await input.fill("abc");
  await input.press("Enter");
  await expect(inspector.getByRole("alert")).toHaveText("预估分钟必须是非负整数");
  await expect(input).toHaveValue("");
  expect(await stateEstimatedMinutes(page, "n2")).toBeUndefined();

  await input.fill("-5");
  await input.press("Enter");
  await expect(inspector.getByRole("alert")).toHaveText("预估分钟必须是非负整数");
  await expect(input).toHaveValue("");
  expect(await stateEstimatedMinutes(page, "n2")).toBeUndefined();

  // Escape reverts without committing and clears the alert.
  await input.fill("60");
  await input.press("Escape");
  await expect(input).toHaveValue("");
  await expect(inspector.getByRole("alert")).toHaveCount(0);
  expect(await stateEstimatedMinutes(page, "n2")).toBeUndefined();
});

test("006.3 estimates: 按块时长填入 fills block minutes; hidden for date-level items", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = inspectorOf(page);
  const fillButton = inspector.getByRole("button", { name: "按块时长填入" });

  // Date-level item: no button.
  await selectNode(page, "Design review");
  await expect(fillButton).toHaveCount(0);

  // Untimed time_block: still no button.
  await selectNode(page, "Focus block");
  await expect(fillButton).toHaveCount(0);

  // Give the block 09:00–10:30 (90 minutes) and reload.
  const patch = await page.request.put("/api/items/n4", {
    data: { startsAt: "09:00", endsAt: "10:30" },
  });
  expect(patch.ok()).toBeTruthy();
  await page.reload();

  await selectNode(page, "Focus block");
  await expect(fillButton).toBeVisible();
  // The fill commits optimistically — wait for the PUT before the canonical read.
  const fillPut = waitForItemPut(page, "n4");
  await fillButton.click();
  await expect(inspector.getByLabel("预估分钟")).toHaveValue("90");
  await fillPut;
  expect(await stateEstimatedMinutes(page, "n4")).toBe(90);
});

test("006-review R3: empty estimate input clears the estimate (persists via /api/state; undo restores)", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = inspectorOf(page);
  await selectNode(page, "Build matrix");
  const input = inspector.getByLabel("预估分钟");

  // Set an estimate first. Every canonical read below awaits the commit's PUT
  // (registered before the action) — the commit seam is optimistic, so a bare
  // /api/state read races the write.
  const setPut = waitForItemPut(page, "n2");
  await input.fill("45");
  await input.press("Enter");
  await expect(input).toHaveValue("45");
  await setPut;
  expect(await stateEstimatedMinutes(page, "n2")).toBe(45);

  // Clearing the field commits a null-clear — no role=alert, value stays empty.
  const clearPut = waitForItemPut(page, "n2");
  await input.fill("");
  await input.press("Enter");
  await expect(input).toHaveValue("");
  await expect(inspector.getByRole("alert")).toHaveCount(0);
  await clearPut;
  expect(await stateEstimatedMinutes(page, "n2")).toBeUndefined();

  // The clear is a node edit: undo restores the estimate (Enter blurred the
  // field, so the global undo shortcut applies). Undo writes via the same seam.
  const undoPut = waitForItemPut(page, "n2");
  await page.keyboard.press("Control+z");
  await expect(inspector.getByLabel("预估分钟")).toHaveValue("45");
  await undoPut;
  expect(await stateEstimatedMinutes(page, "n2")).toBe(45);

  // Clear once more, then prove it canonically: /api/state after a reload.
  const clearAgainPut = waitForItemPut(page, "n2");
  await inspector.getByLabel("预估分钟").fill("");
  await inspector.getByLabel("预估分钟").press("Enter");
  await clearAgainPut;
  expect(await stateEstimatedMinutes(page, "n2")).toBeUndefined();
  await page.reload();
  await selectNode(page, "Build matrix");
  await expect(inspectorOf(page).getByLabel("预估分钟")).toHaveValue("");
  expect(await stateEstimatedMinutes(page, "n2")).toBeUndefined();
});

test("006-review R1: an unrelated title edit preserves actualMinutes (PUT carry-forward)", async ({
  page,
}) => {
  await seedFixtures(page);
  // Seed actualMinutes straight into the canonical item record (the patch
  // helper pattern); the inspector title edit below must not strip it.
  await patchItemFile("n2", { actualMinutes: 45 });
  await page.goto("/prototype");

  const inspector = inspectorOf(page);
  await selectNode(page, "Build matrix");
  const titleInput = inspector.getByLabel("标题");
  await expect(titleInput).toHaveValue("Build matrix");

  // Edit an UNRELATED field (title); wait for the PUT so the write lands
  // before the canonical assertions (the UI update is optimistic).
  const titlePut = waitForItemPut(page, "n2");
  await titleInput.fill("Build matrix v2");
  await titleInput.press("Enter");
  await titlePut;

  await page.reload();
  const res = await page.request.get("/api/state");
  const body = (await res.json()) as { items: (StateItem & { title: string })[] };
  const item = body.items.find((i) => i.id === "n2");
  expect(item?.title).toBe("Build matrix v2");
  expect(item?.actualMinutes).toBe(45);
});

test("006.3 estimates: an estimate edit is undoable (Ctrl+Z)", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = inspectorOf(page);
  await selectNode(page, "Build matrix");
  const input = inspector.getByLabel("预估分钟");
  // Optimistic commit seam: register the PUT wait before each action and
  // await it before each canonical read (same-class flake fix, 006-review).
  const setPut = waitForItemPut(page, "n2");
  await input.fill("45");
  await input.press("Enter");
  await expect(input).toHaveValue("45");
  await setPut;
  expect(await stateEstimatedMinutes(page, "n2")).toBe(45);

  // Enter blurred the field, so the global undo shortcut applies.
  const undoPut = waitForItemPut(page, "n2");
  await page.keyboard.press("Control+z");
  await expect(inspector.getByLabel("预估分钟")).toHaveValue("");
  await undoPut;
  expect(await stateEstimatedMinutes(page, "n2")).toBeUndefined();
});

test("006.3 estimates: inspector line shows 实际/预估 and warns when actual > estimate", async ({
  page,
}) => {
  await seedFixtures(page);
  await patchItemFile("n2", { actualMinutes: 45 });
  await page.goto("/prototype");

  const inspector = inspectorOf(page);
  await selectNode(page, "Build matrix");
  const progress = inspector.getByTestId("inspector-progress");
  // No estimate yet: the planned-based line is preserved.
  await expect(progress).toHaveText("实际 45 分钟 / 计划 25 分钟");

  const input = inspector.getByLabel("预估分钟");
  await input.fill("60");
  await input.press("Enter");
  await expect(progress).toHaveText("实际 45 分钟 / 预估 60 分钟");
  await expect(progress).not.toHaveClass(/estimate-warning/);

  await input.fill("30");
  await input.press("Enter");
  await expect(progress).toHaveText("实际 45 分钟 / 预估 30 分钟");
  await expect(progress).toHaveClass(/estimate-warning/);
});

test("006.3 estimates: table shows 预估分钟, sorts it (nulls last both ways), warns on over-estimate", async ({
  page,
}) => {
  await seedFixtures(page);
  await patchItemFile("n2", { estimatedMinutes: 25, actualMinutes: 45 });
  await patchItemFile("n3", { estimatedMinutes: 90 });
  await page.goto("/prototype");
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "表格" })
    .click();
  const region = page.getByRole("region", { name: "表格视图" });
  await expect(region).toBeVisible();

  const row = (title: string) =>
    region.locator('[data-testid="table-row"]').filter({ hasText: title });
  const titles = () =>
    region.locator('[data-testid="table-row"] .table-cell-title').allTextContents();

  // Column renders after 实际分钟, in adaptive units (006.UAT R2): 25 分钟 /
  // 1.5 小时 / dash.
  await expect(region.getByRole("columnheader", { name: "预估分钟" })).toBeVisible();
  await expect(row("Build matrix").locator(".table-cell-estimate")).toHaveText("25 分钟");
  await expect(row("User interviews").locator(".table-cell-estimate")).toHaveText("1.5 小时");
  await expect(row("Design review").locator(".table-cell-estimate")).toHaveText("—");

  // Over-estimate (actual 45 > estimated 25): the 实际 cell warns.
  await expect(row("Build matrix").locator(".table-cell-actual")).toHaveClass(
    /estimate-warning/,
  );
  await expect(row("User interviews").locator(".table-cell-actual")).not.toHaveClass(
    /estimate-warning/,
  );

  // Sort ascending: values first, unset rows last; descending keeps unset last.
  const header = region.getByRole("columnheader", { name: "预估分钟" });
  await header.getByRole("button").click();
  await expect(header).toHaveAttribute("aria-sort", "ascending");
  expect(await titles()).toEqual([
    "Build matrix",
    "User interviews",
    "Design review",
    "Focus block",
    "Launch",
  ]);
  await header.getByRole("button").click();
  await expect(header).toHaveAttribute("aria-sort", "descending");
  expect((await titles()).slice(0, 2)).toEqual(["User interviews", "Build matrix"]);
  expect((await titles()).slice(-3)).toEqual(["Design review", "Focus block", "Launch"]);
});

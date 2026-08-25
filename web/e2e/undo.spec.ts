import { expect, test } from "@playwright/test";
import { scrollMatrixColumnIntoView, seedFixtures } from "./fixtures";

async function dragTo(
  page: import("@playwright/test").Page,
  from: { x: number; y: number; width: number; height: number },
  to: { x: number; y: number; width: number; height: number },
) {
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
}

test("003.6 undo: undo button starts disabled; Ctrl+Z undoes a move", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const undoButton = page.getByRole("button", { name: "撤销" });
  await expect(undoButton).toBeDisabled();

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const origin = alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]');
  const target = betaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await scrollMatrixColumnIntoView(page, "2026-07-22");
  const node = page.getByTestId("schedule-node").filter({ hasText: "Design review" });

  await expect(node).toBeVisible();
  const fromBox = await node.boundingBox();
  const toBox = await target.boundingBox();
  if (!fromBox || !toBox) throw new Error("missing box");
  await dragTo(page, fromBox, toBox);
  await expect(target.getByTestId("schedule-node").filter({ hasText: "Design review" })).toBeVisible();

  await expect(undoButton).toBeEnabled();
  await page.keyboard.press("Control+z");

  await expect(origin.getByTestId("schedule-node").filter({ hasText: "Design review" })).toBeVisible();
  await expect(target.getByTestId("schedule-node")).toHaveCount(0);
  await expect(page.getByTestId("inspector").getByRole("status")).toContainText(/已撤销/);
});

test("003.6 undo: undoes a node creation", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-25"]');
  await cell.dblclick();
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await popover.getByLabel("标题").fill("Temp node");
  await page.keyboard.press("Enter");
  await expect(cell.getByTestId("schedule-node").filter({ hasText: "Temp node" })).toBeVisible();

  await page.getByRole("button", { name: "撤销" }).click();
  await expect(cell.getByTestId("schedule-node")).toHaveCount(0);
});

test("003.6 undo: undoes a node deletion", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const cell = betaRow.locator('[role="gridcell"][data-date="2026-07-23"]');
  const node = cell.getByTestId("schedule-node").filter({ hasText: "User interviews" });

  await node.hover();
  await node.getByRole("button", { name: "删除 User interviews" }).click();
  await node.getByRole("button", { name: /确认删除/ }).click();
  await expect(cell.getByTestId("schedule-node")).toHaveCount(0);

  await page.getByRole("button", { name: "撤销" }).click();
  await expect(cell.getByTestId("schedule-node").filter({ hasText: "User interviews" })).toBeVisible();
});

const isCreatePost = (r: import("@playwright/test").Response) =>
  r.url().includes("/api/items") && r.request().method() === "POST";
const isMovePut = (r: import("@playwright/test").Response) =>
  r.url().includes("/api/items/") && r.request().method() === "PUT";

/** Browser-local calendar day (never toISOString — that is UTC). */
function todayLocal(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

test("004.12 undo: capacity 10 — the 11th operation evicts the stack bottom", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  // Eleven creates in eleven empty cells (fixture cells 07-22/07-27 skipped).
  const dates = [
    "2026-07-24", "2026-07-25", "2026-07-26", "2026-07-28", "2026-07-29",
    "2026-07-31", "2026-08-01", "2026-08-02", "2026-08-04", "2026-08-05",
    "2026-08-06",
  ];
  for (let i = 0; i < dates.length; i++) {
    const cell = alphaRow.locator(`[role="gridcell"][data-date="${dates[i]}"]`);
    await cell.dblclick();
    const popover = page.getByRole("dialog", { name: "新建节点" });
    await popover.getByLabel("标题").fill(`Cap ${i + 1}`);
    const persisted = page.waitForResponse(isCreatePost);
    await page.keyboard.press("Enter");
    await persisted;
    await expect(
      cell.getByTestId("schedule-node").filter({ hasText: `Cap ${i + 1}` }),
    ).toBeVisible();
  }

  // Only the last 10 entries fit: undoing 10 times removes Cap 11 … Cap 2;
  // an 11th undo would be a no-op — the button is already disabled.
  const undoButton = page.getByRole("button", { name: "撤销" });
  for (let i = 11; i >= 2; i--) {
    await undoButton.click();
    await expect(
      alphaRow.getByTestId("schedule-node").filter({ hasText: `Cap ${i}` }),
    ).toHaveCount(0);
  }
  await expect(undoButton).toBeDisabled();
  // The oldest operation was evicted from the stack bottom: Cap 1 survives.
  await expect(
    alphaRow.getByTestId("schedule-node").filter({ hasText: "Cap 1" }),
  ).toBeVisible();
});

test("004.12 undo: pure UI state (view switch, inbox/inspector collapse) never pushes undo entries", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const undoButton = page.getByRole("button", { name: "撤销" });
  await expect(undoButton).toBeDisabled();

  // View switching: matrix → month → week → matrix.
  const switcher = page.getByRole("tablist", { name: "视图切换" });
  await switcher.getByRole("tab", { name: "日历" }).click();
  await expect(page.getByRole("region", { name: "月日历" })).toBeVisible();
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }).click();
  await expect(page.getByRole("region", { name: "周议程" })).toBeVisible();
  await switcher.getByRole("tab", { name: "矩阵" }).click();
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toBeVisible();

  // Inbox collapse/expand.
  const rail = page.getByRole("complementary", { name: /收件箱/ });
  await rail.getByRole("button", { name: "折叠收件箱" }).click();
  await page.getByRole("button", { name: "展开收件箱" }).click();

  // Inspector collapse/expand.
  await page.getByRole("button", { name: "折叠检查器" }).click();
  await page.getByRole("button", { name: "展开检查器" }).click();

  // The stack is still empty: nothing above was undoable.
  await expect(undoButton).toBeDisabled();
});

test("004.12 undo: week-agenda resize undo restores the original duration", async ({ page }) => {
  await seedFixtures(page);
  const today = todayLocal();
  const res = await page.request.post("/api/items", {
    data: {
      projectId: "alpha",
      title: "撤销调长",
      kind: "time_block",
      plainDate: today,
      startsAt: "09:00",
      endsAt: "10:00",
    },
  });
  if (!res.ok()) throw new Error(`create failed: ${await res.text()}`);
  await page.goto("/prototype");

  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "日历" }).click();
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }).click();
  const region = page.getByRole("region", { name: "周议程" });
  const block = () => region.getByTestId("week-block").filter({ hasText: "撤销调长" });
  await expect(block()).toContainText("09:00–10:00");

  // Bottom-edge drag +35px → snaps to +30 minutes.
  const handleBox = (await block().getByTestId("week-block-resize").boundingBox())!;
  const persisted = page.waitForResponse(isMovePut);
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + 35, { steps: 8 });
  await page.mouse.up();
  await persisted;
  await expect(block()).toContainText("09:00–10:30");

  // Undo restores the original duration (Ctrl+Z — dnd-kit's click suppressor
  // eats toolbar clicks right after a drag).
  await page.keyboard.press("Control+z");
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  await expect(block()).toContainText("09:00–10:00");

  const exported = (await (await page.request.get("/api/export")).json()) as {
    items: { title: string; startsAt?: string; endsAt?: string }[];
  };
  const item = exported.items.find((i) => i.title === "撤销调长");
  expect(item?.startsAt).toBe("09:00");
  expect(item?.endsAt).toBe("10:00");
});

test("004.12 undo: inbox → month schedule, undo returns the node to the inbox", async ({ page }) => {
  await seedFixtures(page);
  const res = await page.request.post("/api/items", {
    data: { projectId: "beta", title: "月撤销", kind: "task" },
  });
  if (!res.ok()) throw new Error(`create failed: ${await res.text()}`);
  await page.goto("/prototype");

  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "日历" }).click();
  const region = page.getByRole("region", { name: "月日历" });
  await expect(region).toBeVisible();

  const rail = page.getByRole("complementary", { name: /收件箱/ });
  const chip = rail.getByTestId("schedule-node").filter({ hasText: "月撤销" });
  const today = todayLocal();
  const dayCell = region.locator(`[role="gridcell"][data-date="${today}"]`);

  const persisted = page.waitForResponse(isMovePut);
  await dragTo(page, (await chip.boundingBox())!, (await dayCell.boundingBox())!);
  await persisted;
  await expect(dayCell.getByTestId("schedule-node").filter({ hasText: "月撤销" })).toBeVisible();
  await expect(rail.getByText("收件箱 (0)")).toBeVisible();

  await page.keyboard.press("Control+z");
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  await expect(rail.getByTestId("schedule-node").filter({ hasText: "月撤销" })).toBeVisible();
  await expect(rail.getByText("收件箱 (1)")).toBeVisible();

  const exported = (await (await page.request.get("/api/export")).json()) as {
    items: { title: string; plainDate?: string }[];
  };
  expect(exported.items.find((i) => i.title === "月撤销")?.plainDate).toBeUndefined();
});

test("004.12 undo: inbox → week grid schedule, undo returns the node to the inbox", async ({
  page,
}) => {
  await seedFixtures(page);
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", title: "周撤销", kind: "time_block" },
  });
  if (!res.ok()) throw new Error(`create failed: ${await res.text()}`);
  await page.goto("/prototype");

  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "日历" }).click();
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }).click();
  const region = page.getByRole("region", { name: "周议程" });
  await expect(region).toBeVisible();

  const rail = page.getByRole("complementary", { name: /收件箱/ });
  const chip = rail.getByTestId("schedule-node").filter({ hasText: "周撤销" });
  const chipBox = (await chip.boundingBox())!;
  const today = todayLocal();
  const col = region.locator(`.week-day-col[data-date="${today}"]`);
  const colBox = (await col.boundingBox())!;

  // Drop at 10:00 on the time grid → startsAt 10:00, default 60 minutes.
  const persisted = page.waitForResponse(isMovePut);
  await page.mouse.move(chipBox.x + chipBox.width / 2, chipBox.y + chipBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(colBox.x + colBox.width / 2, colBox.y + (10 * 60 - 360), { steps: 12 });
  await page.mouse.up();
  await persisted;
  await expect(col.getByTestId("week-block").filter({ hasText: "周撤销" })).toContainText(
    "10:00–11:00",
  );

  await page.keyboard.press("Control+z");
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  await expect(rail.getByTestId("schedule-node").filter({ hasText: "周撤销" })).toBeVisible();
  await expect(rail.getByText("收件箱 (1)")).toBeVisible();

  const exported = (await (await page.request.get("/api/export")).json()) as {
    items: { title: string; plainDate?: string; startsAt?: string; endsAt?: string }[];
  };
  const item = exported.items.find((i) => i.title === "周撤销");
  expect(item?.plainDate).toBeUndefined();
  expect(item?.startsAt).toBeUndefined();
});

import { expect, test } from "@playwright/test";
import { scrollMatrixColumnIntoView, seedFixtures } from "./fixtures";

async function dragTo(page: import("@playwright/test").Page, fromBox: { x: number; y: number; width: number; height: number }, toBox: { x: number; y: number; width: number; height: number }) {
  await page.mouse.move(fromBox.x + fromBox.width / 2, fromBox.y + fromBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(toBox.x + toBox.width / 2, toBox.y + toBox.height / 2, { steps: 12 });
  await page.mouse.up();
}

test("002.2 pointer move: dragging a node to a valid cell moves it via the move_item seam", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const node = page.getByTestId("schedule-node").filter({ hasText: "Design review" });
  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const targetCell = betaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await scrollMatrixColumnIntoView(page, "2026-07-22");

  // State loads async via /api/state — wait for layout before measuring boxes.
  await expect(node).toBeVisible();
  await expect(targetCell).toBeVisible();
  const nodeBox = await node.boundingBox();
  const cellBox = await targetCell.boundingBox();
  if (!nodeBox || !cellBox) throw new Error("node or target cell not found");

  await dragTo(page, nodeBox, cellBox);

  // Node now appears in Beta / 7-24 ...
  await expect(targetCell.getByTestId("schedule-node").filter({ hasText: "Design review" })).toBeVisible();
  // ... and is gone from Alpha / 7-22 ...
  await expect(
    alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]').getByTestId("schedule-node"),
  ).toHaveCount(0);
  // ... and the inspector reflects the new project.
  await expect(page.getByRole("complementary", { name: "检查器" })).toContainText("Beta");
});

test("002.2 pointer move: dropping a node outside the matrix is a no-op", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const node = page.getByTestId("schedule-node").filter({ hasText: "Design review" });
  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const originCell = alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]');
  await originCell.scrollIntoViewIfNeeded();
  await node.scrollIntoViewIfNeeded();

  // The node starts in Alpha / 7-22.
  await expect(originCell.getByTestId("schedule-node").filter({ hasText: "Design review" })).toBeVisible();

  const nodeBox = await node.boundingBox();
  const inspectorBox = await page
    .getByRole("complementary", { name: "检查器" })
    .boundingBox();
  if (!nodeBox || !inspectorBox) throw new Error("node or inspector not found");

  // Drag onto the inspector (not a droppable cell) and release.
  await dragTo(page, nodeBox, inspectorBox);

  // The node stays in its original cell - no move, no-op.
  await expect(originCell.getByTestId("schedule-node").filter({ hasText: "Design review" })).toBeVisible();
});


test("004.UAT matrix drag: the dragged chip carries the highlight, not another chip", async ({
  page,
}) => {
  await seedFixtures(page);
  // A second chip in the same cell. Newer nodes render first, so the cell's
  // first node is 随行块 and Design review is second — dragging Design review
  // reproduces the bug: pointer-down focus selects the cell's FIRST node, so
  // the accent outline lands on 随行块 instead of the dragged chip.
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", title: "随行块", kind: "task", plainDate: "2026-07-22" },
  });
  if (!res.ok()) throw new Error(`create node failed: ${await res.text()}`);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]');
  const selectedChip = cell
    .getByTestId("schedule-node")
    .filter({ hasText: "随行块" });
  const draggedChip = cell
    .getByTestId("schedule-node")
    .filter({ hasText: "Design review" });
  const targetCell = alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await scrollMatrixColumnIntoView(page, "2026-07-22");

  // Select a DIFFERENT chip first: the accent outline sits on 随行块.
  await selectedChip.click();
  await expect(selectedChip).toHaveClass(/node-selected/);

  // Start dragging Design review toward Alpha / 7-24 and hold mid-drag.
  await expect(draggedChip).toBeVisible();
  await expect(targetCell).toBeVisible();
  const chipBox = await draggedChip.boundingBox();
  const cellBox = await targetCell.boundingBox();
  if (!chipBox || !cellBox) throw new Error("chip or target cell not found");
  await page.mouse.move(chipBox.x + chipBox.width / 2, chipBox.y + chipBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    cellBox.x + cellBox.width / 2,
    cellBox.y + cellBox.height / 2,
    { steps: 6 },
  );

  // Mid-drag: the highlight follows the dragged block. The drag overlay is the
  // dragged chip's clone, and the selection outline moves off the other chip.
  await expect(page.locator(".node-dragging")).toContainText("Design review");
  await expect(draggedChip).toHaveClass(/node-selected/);
  await expect(selectedChip).not.toHaveClass(/node-selected/);

  await page.mouse.up();
});

test("004.UAT matrix drag: the dragged chip shows no delete icon mid-drag and its width stays stable", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const node = alphaRow
    .locator('[role="gridcell"][data-date="2026-07-22"]')
    .getByTestId("schedule-node")
    .filter({ hasText: "Design review" });
  const targetCell = betaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await scrollMatrixColumnIntoView(page, "2026-07-22");
  await expect(node).toBeVisible();
  await expect(targetCell).toBeVisible();

  const deleteButton = node.getByRole("button", { name: "删除 Design review" });

  // Baseline: plain hover reveals the delete affordance.
  await node.hover();
  await expect(deleteButton).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(deleteButton).not.toBeVisible();

  const beforeBox = await node.boundingBox();
  const cellBox = await targetCell.boundingBox();
  if (!beforeBox || !cellBox) throw new Error("node or target cell not found");

  // Hold a drag mid-way. Pointer-down focuses the chip, which used to reveal
  // the inline delete icon for the whole drag (focus-within) and grow the
  // chip's width; both are suppressed while any drag is active.
  await page.mouse.move(beforeBox.x + beforeBox.width / 2, beforeBox.y + beforeBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    cellBox.x + cellBox.width / 2,
    cellBox.y + cellBox.height / 2,
    { steps: 6 },
  );

  await expect(deleteButton).not.toBeVisible();
  const midBox = await node.boundingBox();
  if (!midBox) throw new Error("dragged node not found");
  expect(Math.round(midBox.width)).toBe(Math.round(beforeBox.width));

  await page.mouse.up();
});


test("004.UAT matrix drag: the drag overlay clone matches the source chip's size", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const node = alphaRow
    .locator('[role="gridcell"][data-date="2026-07-22"]')
    .getByTestId("schedule-node")
    .filter({ hasText: "Design review" });
  const targetCell = betaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await scrollMatrixColumnIntoView(page, "2026-07-22");
  await expect(node).toBeVisible();
  await expect(targetCell).toBeVisible();

  const beforeBox = await node.boundingBox();
  const cellBox = await targetCell.boundingBox();
  if (!beforeBox || !cellBox) throw new Error("node or target cell not found");

  await page.mouse.move(beforeBox.x + beforeBox.width / 2, beforeBox.y + beforeBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    cellBox.x + cellBox.width / 2,
    cellBox.y + cellBox.height / 2,
    { steps: 6 },
  );

  // The dragged representation (DragOverlay clone) keeps the source chip's
  // exact size — no scale-up, no content re-sizing (004.UAT R3 item 8).
  const overlay = page.locator(".node-dragging");
  await expect(overlay).toBeVisible();
  const overlayBox = await overlay.boundingBox();
  if (!overlayBox) throw new Error("drag overlay not found");
  expect(Math.abs(overlayBox.width - beforeBox.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(overlayBox.height - beforeBox.height)).toBeLessThanOrEqual(1);

  await page.mouse.up();
});

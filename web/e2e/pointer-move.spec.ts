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

import { expect, test } from "@playwright/test";
import { scrollMatrixColumnIntoView, seedFixtures } from "./fixtures";

async function createNodeInCell(
  page: import("@playwright/test").Page,
  cell: import("@playwright/test").Locator,
  title: string,
) {
  await cell.click();
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await popover.getByLabel("标题").fill(title);
  await page.keyboard.press("Enter");
  await expect(cell.getByTestId("schedule-node").filter({ hasText: title })).toBeVisible();
}

test("insert position: dragging over a cell shows a gap placeholder at the insertion point", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const targetCell = betaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await scrollMatrixColumnIntoView(page, "2026-07-22");
  await createNodeInCell(page, targetCell, "First");
  await createNodeInCell(page, targetCell, "Second");

  const node = page.getByTestId("schedule-node").filter({ hasText: "Design review" });
  const nodeBox = await node.boundingBox();
  const cellBox = await targetCell.boundingBox();
  if (!nodeBox || !cellBox) throw new Error("missing box");

  // Drag to just below the top of the cell: insertion index 0, existing
  // chips must make room below the placeholder.
  await page.mouse.move(nodeBox.x + nodeBox.width / 2, nodeBox.y + nodeBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(cellBox.x + cellBox.width / 2, cellBox.y + 8, { steps: 12 });

  const placeholder = targetCell.getByTestId("drop-placeholder");
  await expect(placeholder).toHaveCount(1);
  // Placeholder is before the first chip (existing content yields space).
  await expect(targetCell.locator(":scope > *").first()).toHaveAttribute(
    "data-testid",
    "drop-placeholder",
  );

  await page.mouse.up();
  await expect(placeholder).toHaveCount(0);

  // Dropped at the indicated position: Design review is FIRST, not appended.
  await expect(targetCell.getByTestId("schedule-node")).toHaveCount(3);
  await expect(targetCell.getByTestId("schedule-node").first()).toContainText("Design review");
  await expect(targetCell.getByTestId("schedule-node").nth(1)).toContainText("First");
  await expect(targetCell.getByTestId("schedule-node").last()).toContainText("Second");
});

test("insert position: dropping near the bottom appends after existing nodes", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const targetCell = betaRow.locator('[role="gridcell"][data-date="2026-07-25"]');
  await scrollMatrixColumnIntoView(page, "2026-07-23");
  await createNodeInCell(page, targetCell, "First");

  const node = page.getByTestId("schedule-node").filter({ hasText: "User interviews" });
  const nodeBox = await node.boundingBox();
  const cellBox = await targetCell.boundingBox();
  if (!nodeBox || !cellBox) throw new Error("missing box");

  await page.mouse.move(nodeBox.x + nodeBox.width / 2, nodeBox.y + nodeBox.height / 2);
  await page.mouse.down();
  // Below the existing chip's center.
  await page.mouse.move(cellBox.x + cellBox.width / 2, cellBox.y + cellBox.height - 6, { steps: 12 });
  await page.mouse.up();

  await expect(targetCell.getByTestId("schedule-node").first()).toContainText("First");
  await expect(targetCell.getByTestId("schedule-node").last()).toContainText("User interviews");
});

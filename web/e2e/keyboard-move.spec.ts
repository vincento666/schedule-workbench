import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("002.3 keyboard move: Space + arrows move a node via the same move_item seam", async ({
  page,
}) => {
  await seedFixtures(page);
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const targetCell = betaRow.locator('[role="gridcell"][data-date="2026-07-24"]');

  // 002.4b reconciliation: focus the CELL; Space grabs the node inside the focused cell.
  const originCell = alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]');
  await expect(originCell.getByTestId("schedule-node").filter({ hasText: "Design review" })).toBeVisible();
  await originCell.focus();
  await page.keyboard.press("Space"); // grab
  await page.keyboard.press("ArrowRight"); // 7-22 -> 7-23
  await page.keyboard.press("ArrowRight"); // 7-23 -> 7-24
  await page.keyboard.press("ArrowDown"); // Alpha -> Beta
  await page.keyboard.press("Space"); // commit

  // Same result as the pointer path: node now in Beta / 7-24, gone from Alpha / 7-22.
  await expect(targetCell.getByTestId("schedule-node").filter({ hasText: "Design review" })).toBeVisible();
  await expect(
    alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]').getByTestId("schedule-node"),
  ).toHaveCount(0);
  await expect(page.getByRole("complementary", { name: "Inspector" })).toContainText("Beta");
  // Focus follows the committed node to its target cell.
  await expect(targetCell).toBeFocused();
});

import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("grab mode: pointer interaction cancels a latched keyboard grab", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  // Start a keyboard grab (Space on a cell with a node).
  await alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]').focus();
  await page.keyboard.press("Space");

  // Keyboard-target highlight is active.
  await expect(alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]')).toHaveClass(/cell-keyboard-target/);

  // A mouse click anywhere in the matrix takes over from keyboard mode:
  // the grab is cancelled and the click behaves normally (opens create on an empty cell).
  const emptyCell = alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await emptyCell.click();

  await expect(alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]')).not.toHaveClass(/cell-keyboard-target/);
  await expect(page.getByRole("dialog", { name: "New node" })).toBeVisible();
});

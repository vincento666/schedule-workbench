import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("002.4b grid focus: the matrix exposes exactly one roving tab stop", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const grid = page.getByRole("grid", { name: "日程矩阵" });
  await expect(grid.locator('[tabindex="0"]')).toHaveCount(1);

  // Tab through the toolbar until the grid's tab stop (the first cell that
  // contains a node, Alpha / 2026-07-22) receives focus. The cap stays
  // generous so adding toolbar chrome (e.g. the 004.2 view switcher tabs)
  // does not break the traversal. 013.1 added the 看板 tab — ONE more stop in
  // the same tablist — so the budget moves from 12 to 16. The CLAIM is
  // unchanged: the grid still exposes exactly one roving tab stop, and Tab
  // still reaches it.
  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const firstNodeCell = alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]');
  for (let i = 0; i < 16; i++) {
    await page.keyboard.press("Tab");
    if (await firstNodeCell.evaluate((el) => el === document.activeElement)) break;
  }
  await expect(firstNodeCell).toBeFocused();
});

test("002.4b grid focus: arrow keys move cell focus and clamp at grid edges", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const alphaCell = (date: string) => alphaRow.locator(`[role="gridcell"][data-date="${date}"]`);
  const betaCell = (date: string) => betaRow.locator(`[role="gridcell"][data-date="${date}"]`);

  await alphaCell("2026-07-22").focus();
  await page.keyboard.press("ArrowRight");
  await expect(alphaCell("2026-07-23")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(betaCell("2026-07-23")).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(betaCell("2026-07-22")).toBeFocused();
  await page.keyboard.press("ArrowUp");
  await expect(alphaCell("2026-07-22")).toBeFocused();

  // Edges clamp: focus stays put instead of leaving the grid.
  await page.keyboard.press("ArrowUp"); // top row already -> stays
  await expect(alphaCell("2026-07-22")).toBeFocused();
  await page.keyboard.press("ArrowLeft"); // 7-22 -> 7-21
  await page.keyboard.press("ArrowLeft"); // 7-21 -> 7-20 (first day column)
  await expect(alphaCell("2026-07-20")).toBeFocused();
  await page.keyboard.press("ArrowLeft"); // left edge -> stays
  await expect(alphaCell("2026-07-20")).toBeFocused();
});

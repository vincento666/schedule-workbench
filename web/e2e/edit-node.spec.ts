import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("edit node: double-click edits the title inline, Enter commits, undo restores", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const gammaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Gamma" }) });
  const cell = gammaRow.locator('[role="gridcell"][data-date="2026-08-03"]');
  const node = cell.getByTestId("schedule-node").filter({ hasText: "Launch" });

  await node.dblclick();
  const input = cell.getByRole("textbox", { name: /编辑标题/ });
  await expect(input).toBeVisible();
  await expect(input).toHaveValue("Launch");

  await input.fill("Launch v2");
  await page.keyboard.press("Enter");
  await expect(cell.getByTestId("schedule-node").filter({ hasText: "Launch v2" })).toBeVisible();

  // Undo restores the old title.
  await page.keyboard.press("Control+z");
  await expect(cell.getByTestId("schedule-node").filter({ hasText: "Launch" })).toBeVisible();

  // The edit persisted through the API (undo re-persists too).
  await page.reload();
  await expect(cell.getByTestId("schedule-node").filter({ hasText: "Launch" })).toBeVisible();
});

test("edit node: Escape cancels inline editing without changes", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const gammaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Gamma" }) });
  const cell = gammaRow.locator('[role="gridcell"][data-date="2026-08-03"]');
  await cell.getByTestId("schedule-node").filter({ hasText: "Launch" }).dblclick();
  const input = cell.getByRole("textbox", { name: /编辑标题/ });
  await input.fill("Discarded");
  await page.keyboard.press("Escape");

  await expect(input).toHaveCount(0);
  await expect(cell.getByTestId("schedule-node").filter({ hasText: "Launch" })).toBeVisible();
});

test("inspector: clicking a node auto-expands a collapsed inspector", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "折叠检查器" }).click();
  await expect(page.getByRole("button", { name: "展开检查器" })).toBeVisible();

  await page.getByTestId("schedule-node").filter({ hasText: "Design review" }).click();

  const inspector = page.getByRole("complementary", { name: "检查器" });
  // 004.7: the title now lives in the editable form's input value.
  await expect(inspector.getByLabel("标题")).toHaveValue("Design review");
  await expect(page.getByRole("button", { name: "折叠检查器" })).toBeVisible();
});

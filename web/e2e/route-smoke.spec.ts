import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("002.1 route smoke: prototype route renders the fixture matrix and inspector", async ({
  page,
}) => {
  await seedFixtures(page);
  await seedFixtures(page);
  const response = await page.goto("/prototype");
  expect(response?.status()).toBeLessThan(400);

  const matrix = page.getByRole("grid", { name: "Schedule matrix" });
  await expect(matrix).toBeVisible();

  // At least three project rows (rowheader = project name cell).
  await expect(matrix.getByRole("rowheader")).toHaveCount(3);

  // Four weeks = 28 day columns.
  await expect(matrix.locator('[role="columnheader"][data-date]')).toHaveCount(28);

  // At least one fixture node.
  await expect(page.getByTestId("schedule-node").first()).toBeVisible();

  // Non-blocking right inspector panel.
  await expect(page.getByRole("complementary", { name: "Inspector" })).toBeVisible();
});

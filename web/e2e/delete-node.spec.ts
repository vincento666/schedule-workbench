import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("003.5 delete node: hover delete icon -> red confirm -> node removed", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]');
  const node = cell.getByTestId("schedule-node").filter({ hasText: "Design review" });

  await node.hover();
  const deleteButton = node.getByRole("button", { name: /delete design review/i });
  await expect(deleteButton).toBeVisible();
  await deleteButton.click();

  // Inline red confirm state.
  const confirmButton = node.getByRole("button", { name: /confirm delete/i });
  await expect(confirmButton).toBeVisible();
  await confirmButton.click();

  await expect(cell.getByTestId("schedule-node")).toHaveCount(0);
});

test("003.5 delete node: Escape cancels the confirm state and keeps the node", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const cell = betaRow.locator('[role="gridcell"][data-date="2026-07-23"]');
  const node = cell.getByTestId("schedule-node").filter({ hasText: "User interviews" });

  await node.hover();
  await node.getByRole("button", { name: /delete user interviews/i }).click();
  await expect(node.getByRole("button", { name: /confirm delete/i })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(node.getByRole("button", { name: /confirm delete/i })).toHaveCount(0);
  await expect(node).toBeVisible();
});

test("003.5 delete node: clicking elsewhere cancels the confirm state", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const gammaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Gamma" }) });
  const cell = gammaRow.locator('[role="gridcell"][data-date="2026-08-03"]');
  const node = cell.getByTestId("schedule-node").filter({ hasText: "Launch" });

  await node.hover();
  await node.getByRole("button", { name: /delete launch/i }).click();
  await expect(node.getByRole("button", { name: /confirm delete/i })).toBeVisible();

  // Click a different cell (outside the node).
  await gammaRow.locator('[role="gridcell"][data-date="2026-08-04"]').click();
  await expect(node.getByRole("button", { name: /confirm delete/i })).toHaveCount(0);
  await expect(node).toBeVisible();
});

test("003.5 delete node: confirm state is a red block with a light-weight check", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const node = page.getByTestId("schedule-node").filter({ hasText: "Launch" });
  await node.hover();
  await node.getByRole("button", { name: /delete launch/i }).click();

  const confirmButton = node.getByRole("button", { name: /confirm delete/i });
  const styles = await confirmButton.evaluate((el) => {
    const s = getComputedStyle(el);
    return { background: s.backgroundColor, color: s.color, weight: s.fontWeight };
  });
  expect(styles.background).toBe("rgb(214, 69, 69)");
  expect(styles.color).toBe("rgb(255, 255, 255)");
  expect(Number(styles.weight)).toBeLessThanOrEqual(400);
});

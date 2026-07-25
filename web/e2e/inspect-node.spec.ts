import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("inspector: clicking a node shows its details in the inspector", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = page.getByRole("complementary", { name: "Inspector" });
  await expect(inspector).toContainText("Drag a node to move it");

  await page.getByTestId("schedule-node").filter({ hasText: "Design review" }).click();
  await expect(inspector).toContainText("Design review");
  await expect(inspector).toContainText("Alpha");
  await expect(inspector).toContainText("2026-07-22");
  await expect(inspector).toContainText("planned");

  // Selection switches to another node on click.
  await page.getByTestId("schedule-node").filter({ hasText: "User interviews" }).click();
  await expect(inspector).toContainText("User interviews");
  await expect(inspector).toContainText("Beta");
  await expect(inspector).toContainText("done");
});

test("inspector: follows keyboard focus to a cell with a node", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  await betaRow.locator('[role="gridcell"][data-date="2026-07-23"]').focus();

  const inspector = page.getByRole("complementary", { name: "Inspector" });
  await expect(inspector).toContainText("User interviews");
});

test("popover: anchored popovers show a caret pointing at the anchor", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  await alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]').click();

  const popover = page.getByRole("dialog", { name: "New node" });
  await expect(popover).toBeVisible();
  await expect(popover.locator(".popover-caret")).toBeVisible();
});

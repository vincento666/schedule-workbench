import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("003.4 create node: double-click empty cell creates a node with chosen kind", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await cell.dblclick();

  const popover = page.getByRole("dialog", { name: "New node" });
  await expect(popover).toBeVisible();
  await expect(popover).toContainText("Alpha · 7/24");

  await popover.getByLabel("Title").fill("Sprint planning");
  await popover.getByRole("radio", { name: "Milestone" }).check();
  await page.keyboard.press("Enter");

  const chip = cell.getByTestId("schedule-node").filter({ hasText: "Sprint planning" });
  await expect(chip).toBeVisible();
  await expect(chip).toHaveAttribute("aria-label", /milestone/i);
  await expect(chip).toHaveAttribute("aria-label", /planned/i);
});

test("003.4 create node: Enter on a focused empty cell opens the popover; invalid title rejected", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const cell = betaRow.locator('[role="gridcell"][data-date="2026-07-25"]');
  await cell.focus();
  await page.keyboard.press("Enter");

  const popover = page.getByRole("dialog", { name: "New node" });
  await expect(popover).toBeVisible();

  // Blank title is rejected inline.
  await popover.getByLabel("Title").fill("   ");
  await page.keyboard.press("Enter");
  await expect(popover).toBeVisible();
  await expect(popover.getByRole("alert")).toBeVisible();

  // Escape cancels; no node was created.
  await page.keyboard.press("Escape");
  await expect(popover).not.toBeVisible();
  await expect(cell.getByTestId("schedule-node")).toHaveCount(0);
});

test("003.4 create node: kind defaults to task", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const gammaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Gamma" }) });
  const cell = gammaRow.locator('[role="gridcell"][data-date="2026-07-28"]');
  await cell.dblclick();

  const popover = page.getByRole("dialog", { name: "New node" });
  await expect(popover.getByRole("radio", { name: "Task" })).toBeChecked();
  await popover.getByLabel("Title").fill("Research spike");
  await page.keyboard.press("Enter");

  const chip = cell.getByTestId("schedule-node").filter({ hasText: "Research spike" });
  await expect(chip).toBeVisible();
  await expect(chip).toHaveAttribute("aria-label", /task/i);
});

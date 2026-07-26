import { expect, test } from "@playwright/test";

test("repro: create node inside a freshly created project", async ({ page }) => {
  await page.request.post("/api/clear-workspace");
  await page.goto("/prototype");

  await page.getByRole("button", { name: "New project" }).click();
  await page.getByRole("dialog", { name: "New project" }).getByLabel("Title").fill("Delta");
  await page.keyboard.press("Enter");

  const deltaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Delta" }) });
  await expect(deltaRow).toBeVisible();

  // Single-click the first cell of the new project row.
  const firstCell = deltaRow.locator('[role="gridcell"]').first();
  await firstCell.click();
  const popover = page.getByRole("dialog", { name: "New node" });
  await expect(popover).toBeVisible();
  await popover.getByLabel("Title").fill("Kickoff");
  await page.keyboard.press("Enter");

  await expect(firstCell.getByTestId("schedule-node").filter({ hasText: "Kickoff" })).toBeVisible();
});

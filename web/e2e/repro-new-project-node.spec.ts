import { expect, test } from "@playwright/test";

test("repro: create node inside a freshly created project", async ({ page }) => {
  await page.request.post("/api/clear-workspace");
  await page.goto("/prototype");

  await page.getByRole("button", { name: "新建项目" }).click();
  await page.getByRole("dialog", { name: "新建项目" }).getByLabel("标题").fill("Delta");
  await page.keyboard.press("Enter");

  const deltaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Delta" }) });
  await expect(deltaRow).toBeVisible();

  // Single-click the first cell of the new project row.
  const firstCell = deltaRow.locator('[role="gridcell"]').first();
  await firstCell.click();
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await expect(popover).toBeVisible();
  await popover.getByLabel("标题").fill("Kickoff");
  await page.keyboard.press("Enter");

  await expect(firstCell.getByTestId("schedule-node").filter({ hasText: "Kickoff" })).toBeVisible();
});

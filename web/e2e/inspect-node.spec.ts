import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("inspector: clicking a node shows its details in the inspector", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = page.getByRole("complementary", { name: "检查器" });
  await expect(inspector).toContainText("拖动节点以移动它");

  await page.getByTestId("schedule-node").filter({ hasText: "Design review" }).click();
  // 004.7: details are now an editable form — assert field values, not text.
  await expect(inspector.getByLabel("标题")).toHaveValue("Design review");
  await expect(inspector).toContainText("Alpha");
  // 005.UAT R2: the date field is a popover trigger showing the zh-CN date.
  await expect(inspector.getByRole("button", { name: "日期", exact: true })).toHaveText(/7月22日/);
  await expect(inspector.getByLabel("状态")).toHaveValue("planned");

  // Selection switches to another node on click.
  await page.getByTestId("schedule-node").filter({ hasText: "User interviews" }).click();
  await expect(inspector.getByLabel("标题")).toHaveValue("User interviews");
  await expect(inspector).toContainText("Beta");
  await expect(inspector.getByLabel("状态")).toHaveValue("done");
});

test("inspector: follows keyboard focus to a cell with a node", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  await betaRow.locator('[role="gridcell"][data-date="2026-07-23"]').focus();

  const inspector = page.getByRole("complementary", { name: "检查器" });
  await expect(inspector.getByLabel("标题")).toHaveValue("User interviews");
});

test("popover: anchored popovers show a caret pointing at the anchor", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  await alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]').click();

  const popover = page.getByRole("dialog", { name: "新建节点" });
  await expect(popover).toBeVisible();
  await expect(popover.locator(".popover-caret")).toBeVisible();
});

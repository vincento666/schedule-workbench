import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("004.2 view switch: matrix is the default view with a segmented control", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const switcher = page.getByRole("tablist", { name: "视图切换" });
  await expect(switcher).toBeVisible();

  const matrixTab = switcher.getByRole("tab", { name: "矩阵" });
  const calendarTab = switcher.getByRole("tab", { name: "日历" });
  await expect(matrixTab).toHaveAttribute("aria-selected", "true");
  await expect(calendarTab).toHaveAttribute("aria-selected", "false");

  await expect(page.getByRole("grid", { name: "日程矩阵" })).toBeVisible();
});

test("004.2 view switch: calendar tab shows the month shell and hides the matrix", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const switcher = page.getByRole("tablist", { name: "视图切换" });
  await switcher.getByRole("tab", { name: "日历" }).click();

  await expect(switcher.getByRole("tab", { name: "日历" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "月日历" })).toBeVisible();

  const modeSwitcher = page.getByRole("tablist", { name: "日历模式" });
  await expect(modeSwitcher.getByRole("tab", { name: "月" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(modeSwitcher.getByRole("tab", { name: "周" })).toHaveAttribute(
    "aria-selected",
    "false",
  );
});

test("004.2 view switch: week sub-toggle swaps the month shell for the week shell", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "日历" }).click();
  const modeSwitcher = page.getByRole("tablist", { name: "日历模式" });
  await modeSwitcher.getByRole("tab", { name: "周" }).click();

  await expect(modeSwitcher.getByRole("tab", { name: "周" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(page.getByRole("region", { name: "月日历" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "周议程" })).toBeVisible();

  await modeSwitcher.getByRole("tab", { name: "月" }).click();
  await expect(page.getByRole("region", { name: "周议程" })).toHaveCount(0);
  await expect(page.getByRole("region", { name: "月日历" })).toBeVisible();
});

test("004.2 view switch: selection persists across reload via localStorage", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "日历" }).click();
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }).click();
  await expect(page.getByRole("region", { name: "周议程" })).toBeVisible();

  expect(await page.evaluate(() => window.localStorage.getItem("sw.view"))).toBe("calendar");
  expect(await page.evaluate(() => window.localStorage.getItem("sw.calendarMode"))).toBe("week");

  await page.reload();
  await expect(page.getByRole("region", { name: "周议程" })).toBeVisible();
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toHaveCount(0);
  await expect(
    page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "日历" }),
  ).toHaveAttribute("aria-selected", "true");
  await expect(
    page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }),
  ).toHaveAttribute("aria-selected", "true");
});

test("004.2 view switch: returning to the matrix keeps Slice 1 cell interactions intact", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const switcher = page.getByRole("tablist", { name: "视图切换" });
  await switcher.getByRole("tab", { name: "日历" }).click();
  await expect(page.getByRole("region", { name: "月日历" })).toBeVisible();
  await switcher.getByRole("tab", { name: "矩阵" }).click();

  const matrix = page.getByRole("grid", { name: "日程矩阵" });
  await expect(matrix).toBeVisible();

  // 003.4 core interaction: single-click an empty cell opens the create popover.
  const alphaRow = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await cell.click();

  const popover = page.getByRole("dialog", { name: "新建节点" });
  await expect(popover).toBeVisible();
  await popover.getByLabel("标题").fill("Back to matrix");
  await page.keyboard.press("Enter");

  await expect(
    cell.getByTestId("schedule-node").filter({ hasText: "Back to matrix" }),
  ).toBeVisible();
});

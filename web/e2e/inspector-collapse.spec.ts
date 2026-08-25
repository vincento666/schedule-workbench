import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("inspector collapse: toggle hides the panel into a rail and the matrix takes the width", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = page.getByRole("complementary", { name: "检查器" });
  const matrix = page.getByRole("grid", { name: "日程矩阵" });
  await expect(inspector).toBeVisible();
  const wideBefore = (await matrix.boundingBox())!.width;

  // Collapse to a slim rail.
  await page.getByRole("button", { name: "折叠检查器" }).click();
  await expect(inspector.getByText("拖动节点以移动它")).toHaveCount(0);
  const rail = page.getByRole("button", { name: "展开检查器" });
  await expect(rail).toBeVisible();
  const wideAfter = (await matrix.boundingBox())!.width;
  expect(wideAfter).toBeGreaterThan(wideBefore + 200);

  // Expand back.
  await rail.click();
  await expect(inspector.getByText("拖动节点以移动它")).toBeVisible();
});

test("inspector collapse: preference persists across reload", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "折叠检查器" }).click();
  await expect(page.getByRole("button", { name: "展开检查器" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: "展开检查器" })).toBeVisible();
});

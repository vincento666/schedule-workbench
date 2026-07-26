import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("inspector collapse: toggle hides the panel into a rail and the matrix takes the width", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = page.getByRole("complementary", { name: "Inspector" });
  const matrix = page.getByRole("grid", { name: "Schedule matrix" });
  await expect(inspector).toBeVisible();
  const wideBefore = (await matrix.boundingBox())!.width;

  // Collapse to a slim rail.
  await page.getByRole("button", { name: "Collapse inspector" }).click();
  await expect(inspector.getByText("Drag a node to move it")).toHaveCount(0);
  const rail = page.getByRole("button", { name: "Expand inspector" });
  await expect(rail).toBeVisible();
  const wideAfter = (await matrix.boundingBox())!.width;
  expect(wideAfter).toBeGreaterThan(wideBefore + 200);

  // Expand back.
  await rail.click();
  await expect(inspector.getByText("Drag a node to move it")).toBeVisible();
});

test("inspector collapse: preference persists across reload", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "Collapse inspector" }).click();
  await expect(page.getByRole("button", { name: "Expand inspector" })).toBeVisible();

  await page.reload();
  await expect(page.getByRole("button", { name: "Expand inspector" })).toBeVisible();
});

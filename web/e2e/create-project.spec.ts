import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("003.3 create project: toolbar popover creates a project row at the matrix bottom", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "New project" }).click();
  const popover = page.getByRole("dialog", { name: "New project" });
  await expect(popover).toBeVisible();
  await popover.getByLabel("Title").fill("Delta");
  await page.keyboard.press("Enter");

  // New row appears at the bottom of the matrix.
  const matrix = page.getByRole("grid", { name: "Schedule matrix" });
  await expect(matrix.getByRole("rowheader", { name: "Delta" })).toBeVisible();
  await expect(matrix.getByRole("rowheader").last()).toHaveText("Delta");
});

test("003.3 create project: invalid or duplicate title is rejected", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "New project" }).click();
  const popover = page.getByRole("dialog", { name: "New project" });
  const titleInput = popover.getByLabel("Title");

  // Empty title: stays in the popover with an error.
  await titleInput.fill("   ");
  await page.keyboard.press("Enter");
  await expect(popover).toBeVisible();
  await expect(popover.getByRole("alert")).toBeVisible();

  // Duplicate title: rejected.
  await titleInput.fill("Alpha");
  await page.keyboard.press("Enter");
  await expect(popover).toBeVisible();
  await expect(popover.getByRole("alert")).toContainText(/already exists/i);

  // Escape cancels without creating.
  await page.keyboard.press("Escape");
  await expect(popover).not.toBeVisible();
  await expect(
    page.getByRole("grid", { name: "Schedule matrix" }).getByRole("rowheader"),
  ).toHaveCount(3);
});

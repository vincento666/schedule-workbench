import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

// Deterministic UAT artifacts: fixture data + fixed viewport give reproducible captures.
const outDir = "../specs/002-interaction-prototype/screenshots";

test("002.4b screenshots: capture light and dark prototype for UAT evidence", async ({
  page,
}) => {
  await seedFixtures(page);
  await seedFixtures(page);
  await page.goto("/prototype");
  await expect(page.getByRole("grid", { name: "日程矩阵" })).toBeVisible();

  await page.screenshot({ path: `${outDir}/prototype-light.png` });

  await page.getByRole("button", { name: "切换主题" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.screenshot({ path: `${outDir}/prototype-dark.png` });
});

import { AxeBuilder } from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

async function seriousViolations(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).analyze();
  return results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.length} nodes - ${v.help}`);
}

test("002.4b a11y scan: no serious/critical violations in light or dark theme", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  expect(await seriousViolations(page), "light theme").toEqual([]);

  await page.getByRole("button", { name: /toggle theme/i }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  expect(await seriousViolations(page), "dark theme").toEqual([]);
});

import type { Page } from "@playwright/test";

export async function seedFixtures(page: Page): Promise<void> {
  const response = await page.request.post("/api/seed-fixtures");
  if (!response.ok()) {
    throw new Error(`seed-fixtures failed: ${await response.text()}`);
  }
}

import type { Page } from "@playwright/test";

export async function seedFixtures(page: Page): Promise<void> {
  const response = await page.request.post("/api/seed-fixtures");
  if (!response.ok()) {
    throw new Error(`seed-fixtures failed: ${await response.text()}`);
  }
}

export async function dragTo(
  page: Page,
  from: { x: number; y: number; width: number; height: number },
  to: { x: number; y: number; width: number; height: number },
): Promise<void> {
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
}

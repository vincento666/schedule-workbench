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

/**
 * Scroll the matrix so the column for `date` sits right after the sticky
 * 160px rowheader — scrollIntoViewIfNeeded alone can leave the source cell
 * underneath the rowheader, where pointer drags cannot start.
 */
export async function scrollMatrixColumnIntoView(page: Page, date: string): Promise<void> {
  // State loads async via /api/state — wait for the cell to exist first.
  await page
    .locator(
      `[role="grid"][aria-label="日程矩阵"] [role="gridcell"][data-date="${date}"]`,
    )
    .first()
    .waitFor({ state: "attached" });
  await page.evaluate((d) => {
    const matrix = document.querySelector('[role="grid"][aria-label="日程矩阵"]');
    const cell = matrix?.querySelector(`[role="gridcell"][data-date="${d}"]`);
    if (!matrix || !cell) return;
    const mRect = matrix.getBoundingClientRect();
    const cRect = cell.getBoundingClientRect();
    matrix.scrollLeft += cRect.left - mRect.left - 168;
  }, date);
}

import { expect, test } from "@playwright/test";
import { scrollMatrixColumnIntoView, seedFixtures } from "./fixtures";

test("002.4 node status is announced in the accessible name (non-color)", async ({ page }) => {
  await seedFixtures(page);
  await seedFixtures(page);
  await page.goto("/prototype");
  // "Build matrix" is an in_progress task (fixture n2).
  const node = page.getByTestId("schedule-node").filter({ hasText: "Build matrix" });
  await expect(node).toHaveAttribute("aria-label", /进行中/);
  await expect(node).toHaveAttribute("aria-label", /任务/);
});

test("002.4 actionable nodes have at least 44x44 CSS px hit areas", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  const box = await page.getByTestId("schedule-node").first().boundingBox();
  if (!box) throw new Error("node not found");
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.width).toBeGreaterThanOrEqual(44);
});

test("002.4 theme toggle switches light and dark", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");
  const toggle = page.getByRole("button", { name: "切换主题" });
  await expect(toggle).toBeVisible();
  const html = page.locator("html");
  await toggle.click();
  await expect(html).toHaveClass(/dark/);
  await toggle.click();
  await expect(html).not.toHaveClass(/dark/);
});

test("002.4 pointer move still works under prefers-reduced-motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await seedFixtures(page);
  await page.goto("/prototype");
  const node = page.getByTestId("schedule-node").filter({ hasText: "Design review" });
  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const targetCell = betaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await scrollMatrixColumnIntoView(page, "2026-07-22");
  const nodeBox = await node.boundingBox();
  const cellBox = await targetCell.boundingBox();
  if (!nodeBox || !cellBox) throw new Error("missing box");
  await page.mouse.move(nodeBox.x + nodeBox.width / 2, nodeBox.y + nodeBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(cellBox.x + cellBox.width / 2, cellBox.y + cellBox.height / 2, { steps: 12 });
  await page.mouse.up();
  await expect(targetCell.getByTestId("schedule-node").filter({ hasText: "Design review" })).toBeVisible();
});

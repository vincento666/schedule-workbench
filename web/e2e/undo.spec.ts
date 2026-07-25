import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

async function dragTo(
  page: import("@playwright/test").Page,
  from: { x: number; y: number; width: number; height: number },
  to: { x: number; y: number; width: number; height: number },
) {
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
}

test("003.6 undo: undo button starts disabled; Ctrl+Z undoes a move", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const undoButton = page.getByRole("button", { name: "Undo" });
  await expect(undoButton).toBeDisabled();

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const origin = alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]');
  const target = betaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  const node = page.getByTestId("schedule-node").filter({ hasText: "Design review" });

  await expect(node).toBeVisible();
  const fromBox = await node.boundingBox();
  const toBox = await target.boundingBox();
  if (!fromBox || !toBox) throw new Error("missing box");
  await dragTo(page, fromBox, toBox);
  await expect(target.getByTestId("schedule-node").filter({ hasText: "Design review" })).toBeVisible();

  await expect(undoButton).toBeEnabled();
  await page.keyboard.press("Control+z");

  await expect(origin.getByTestId("schedule-node").filter({ hasText: "Design review" })).toBeVisible();
  await expect(target.getByTestId("schedule-node")).toHaveCount(0);
  await expect(page.getByTestId("inspector").getByRole("status")).toContainText(/undid/i);
});

test("003.6 undo: undoes a node creation", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-25"]');
  await cell.dblclick();
  const popover = page.getByRole("dialog", { name: "New node" });
  await popover.getByLabel("Title").fill("Temp node");
  await page.keyboard.press("Enter");
  await expect(cell.getByTestId("schedule-node").filter({ hasText: "Temp node" })).toBeVisible();

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(cell.getByTestId("schedule-node")).toHaveCount(0);
});

test("003.6 undo: undoes a node deletion", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const cell = betaRow.locator('[role="gridcell"][data-date="2026-07-23"]');
  const node = cell.getByTestId("schedule-node").filter({ hasText: "User interviews" });

  await node.hover();
  await node.getByRole("button", { name: /delete user interviews/i }).click();
  await node.getByRole("button", { name: /confirm delete/i }).click();
  await expect(cell.getByTestId("schedule-node")).toHaveCount(0);

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(cell.getByTestId("schedule-node").filter({ hasText: "User interviews" })).toBeVisible();
});

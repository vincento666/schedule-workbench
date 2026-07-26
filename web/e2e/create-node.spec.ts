import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("003.4 create node: single-click empty cell creates a node with chosen kind", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await cell.click();

  const popover = page.getByRole("dialog", { name: "New node" });
  await expect(popover).toBeVisible();
  await expect(popover).toContainText("Alpha · 7/24");

  await popover.getByLabel("Title").fill("Sprint planning");
  await popover.getByRole("radio", { name: "Milestone" }).check();
  await page.keyboard.press("Enter");

  const chip = cell.getByTestId("schedule-node").filter({ hasText: "Sprint planning" });
  await expect(chip).toBeVisible();
  await expect(chip).toHaveAttribute("aria-label", /milestone/i);
  await expect(chip).toHaveAttribute("aria-label", /planned/i);
});

test("003.4 create node: Enter on a focused empty cell opens the popover; invalid title rejected", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const cell = betaRow.locator('[role="gridcell"][data-date="2026-07-25"]');
  await cell.focus();
  await page.keyboard.press("Enter");

  const popover = page.getByRole("dialog", { name: "New node" });
  await expect(popover).toBeVisible();

  // Blank title is rejected inline.
  await popover.getByLabel("Title").fill("   ");
  await page.keyboard.press("Enter");
  await expect(popover).toBeVisible();
  await expect(popover.getByRole("alert")).toBeVisible();

  // Escape cancels; no node was created.
  await page.keyboard.press("Escape");
  await expect(popover).not.toBeVisible();
  await expect(cell.getByTestId("schedule-node")).toHaveCount(0);
});

test("003.4 create node: kind defaults to task", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const gammaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Gamma" }) });
  const cell = gammaRow.locator('[role="gridcell"][data-date="2026-07-28"]');
  await cell.dblclick();

  const popover = page.getByRole("dialog", { name: "New node" });
  await expect(popover.getByRole("radio", { name: "Task" })).toBeChecked();
  await popover.getByLabel("Title").fill("Research spike");
  await page.keyboard.press("Enter");

  const chip = cell.getByTestId("schedule-node").filter({ hasText: "Research spike" });
  await expect(chip).toBeVisible();
  await expect(chip).toHaveAttribute("aria-label", /task/i);
});

test("create node: matrix rows keep natural height and the popover stays in the viewport", async ({
  page,
}) => {
  await page.request.post("/api/clear-workspace");
  await page.goto("/prototype");

  await page.getByRole("button", { name: "New project" }).click();
  await page.getByRole("dialog", { name: "New project" }).getByLabel("Title").fill("Delta");
  await page.keyboard.press("Enter");

  const deltaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Delta" }) });
  await expect(deltaRow).toBeVisible();

  // Rows must not stretch to fill the screen height.
  const rowBox = await deltaRow.boundingBox();
  if (!rowBox) throw new Error("row not found");
  expect(rowBox.height).toBeLessThan(120);

  // The create popover must open fully inside the viewport.
  await deltaRow.locator('[role="gridcell"]').first().click();
  const popover = page.getByRole("dialog", { name: "New node" });
  await expect(popover).toBeVisible();
  const popBox = await popover.boundingBox();
  if (!popBox) throw new Error("popover not found");
  const viewport = page.viewportSize();
  if (!viewport) throw new Error("no viewport");
  expect(popBox.y).toBeGreaterThanOrEqual(0);
  expect(popBox.y + popBox.height).toBeLessThanOrEqual(viewport.height);
});

test("create node: an occupied cell accepts another node via Enter", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]');
  await expect(cell.getByTestId("schedule-node")).toHaveCount(1);

  await cell.focus();
  await page.keyboard.press("Enter");
  const popover = page.getByRole("dialog", { name: "New node" });
  await expect(popover).toBeVisible();
  await popover.getByLabel("Title").fill("Follow-up");
  await page.keyboard.press("Enter");

  await expect(cell.getByTestId("schedule-node")).toHaveCount(2);
});

test("create node: nodes render in arrival order within a cell", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  // Keyboard-move "Design review" from Alpha/7-22 into Beta/7-23, which already
  // contains "User interviews".
  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const targetCell = betaRow.locator('[role="gridcell"][data-date="2026-07-23"]');

  await alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]').focus();
  await page.keyboard.press("Space"); // grab
  await page.keyboard.press("ArrowDown"); // Alpha -> Beta
  await page.keyboard.press("ArrowRight"); // 7-22 -> 7-23
  await page.keyboard.press("Space"); // commit

  await expect(targetCell.getByTestId("schedule-node")).toHaveCount(2);
  // Arrival order: the node that was there first stays first, the mover appends.
  await expect(targetCell.getByTestId("schedule-node").first()).toContainText("User interviews");
  await expect(targetCell.getByTestId("schedule-node").last()).toContainText("Design review");
});

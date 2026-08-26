import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("003.5 delete node: hover delete icon -> red confirm -> node removed", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-22"]');
  const node = cell.getByTestId("schedule-node").filter({ hasText: "Design review" });

  await node.hover();
  const deleteButton = node.getByRole("button", { name: "删除 Design review" });
  await expect(deleteButton).toBeVisible();
  await deleteButton.click();

  // Inline red confirm state.
  const confirmButton = node.getByRole("button", { name: /确认删除/ });
  await expect(confirmButton).toBeVisible();
  await confirmButton.click();

  await expect(cell.getByTestId("schedule-node")).toHaveCount(0);
});

test("003.5 delete node: Escape cancels the confirm state and keeps the node", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const cell = betaRow.locator('[role="gridcell"][data-date="2026-07-23"]');
  const node = cell.getByTestId("schedule-node").filter({ hasText: "User interviews" });

  await node.hover();
  await node.getByRole("button", { name: "删除 User interviews" }).click();
  await expect(node.getByRole("button", { name: /确认删除/ })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(node.getByRole("button", { name: /确认删除/ })).toHaveCount(0);
  await expect(node).toBeVisible();
});

test("003.5 delete node: clicking elsewhere cancels the confirm state", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const gammaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Gamma" }) });
  const cell = gammaRow.locator('[role="gridcell"][data-date="2026-08-03"]');
  const node = cell.getByTestId("schedule-node").filter({ hasText: "Launch" });

  await node.hover();
  await node.getByRole("button", { name: "删除 Launch" }).click();
  await expect(node.getByRole("button", { name: /确认删除/ })).toBeVisible();

  // Click a different cell (outside the node).
  await gammaRow.locator('[role="gridcell"][data-date="2026-08-04"]').click();
  await expect(node.getByRole("button", { name: /确认删除/ })).toHaveCount(0);
  await expect(node).toBeVisible();
});

test("004.UAT chip hover: status glyph stays visible, delete icon is a right-edge overlay, accent outline only on select", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const gammaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Gamma" }) });
  const cell = gammaRow.locator('[role="gridcell"][data-date="2026-08-03"]');
  const node = cell.getByTestId("schedule-node").filter({ hasText: "Launch" });
  const status = node.locator(".node-status");
  await expect(status).toBeVisible();

  await node.hover();

  // The status glyph is NOT swapped out on hover.
  await expect(status).toBeVisible();
  const statusDisplay = await status.evaluate((el) => getComputedStyle(el).display);
  expect(statusDisplay).not.toBe("none");

  // The delete icon appears as an absolutely-positioned overlay at the right
  // edge, not inline (it must not change the chip's width).
  const deleteButton = node.getByRole("button", { name: "删除 Launch" });
  await expect(deleteButton).toBeVisible();
  const deletePosition = await deleteButton.evaluate(
    (el) => getComputedStyle(el).position,
  );
  expect(deletePosition).toBe("absolute");

  // R3 design change: the accent outline belongs to click-select and dragging
  // only — hover alone must NOT highlight the chip. (The pre-R3 revision of
  // this spec asserted a hover outline; that design was rejected.)
  const hoverOutline = await node.evaluate((el) => getComputedStyle(el).outlineStyle);
  expect(hoverOutline).toBe("none");

  // Click-select carries the accent outline instead.
  await node.click();
  await expect(node).toHaveClass(/node-selected/);
  const selectedOutline = await node.evaluate((el) => {
    const s = getComputedStyle(el);
    return { style: s.outlineStyle, width: s.outlineWidth };
  });
  expect(selectedOutline.style).toBe("solid");
  expect(parseFloat(selectedOutline.width)).toBeGreaterThan(0);

  // The two-step confirm keeps the status glyph visible too.
  await deleteButton.click();
  await expect(node.getByRole("button", { name: /确认删除/ })).toBeVisible();
  const confirmingDisplay = await status.evaluate(
    (el) => getComputedStyle(el).display,
  );
  expect(confirmingDisplay).not.toBe("none");
});

test("003.5 delete node: confirm state is a red block with a light-weight check", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const node = page.getByTestId("schedule-node").filter({ hasText: "Launch" });
  await node.hover();
  await node.getByRole("button", { name: "删除 Launch" }).click();

  const confirmButton = node.getByRole("button", { name: /确认删除/ });
  const styles = await confirmButton.evaluate((el) => {
    const s = getComputedStyle(el);
    return { background: s.backgroundColor, color: s.color, weight: s.fontWeight };
  });
  expect(styles.background).toBe("rgb(214, 69, 69)");
  expect(styles.color).toBe("rgb(255, 255, 255)");
  expect(Number(styles.weight)).toBeLessThanOrEqual(400);
});

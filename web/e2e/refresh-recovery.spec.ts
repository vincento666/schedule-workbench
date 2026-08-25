import { expect, test } from "@playwright/test";
import { dragTo, scrollMatrixColumnIntoView, seedFixtures } from "./fixtures";

test("003.7 refresh recovery: mutations survive reload; undo stack does not", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  // Create a project.
  await page.getByRole("button", { name: "新建项目" }).click();
  await page.getByRole("dialog", { name: "新建项目" }).getByLabel("标题").fill("Delta");
  await page.keyboard.press("Enter");
  const deltaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Delta" }) });
  await expect(deltaRow).toBeVisible();

  // Create a node in Delta.
  const deltaCell = deltaRow.locator('[role="gridcell"][data-date="2026-07-27"]');
  await deltaCell.dblclick();
  await page.getByRole("dialog", { name: "新建节点" }).getByLabel("标题").fill("Delta kickoff");
  await page.keyboard.press("Enter");
  await expect(deltaCell.getByTestId("schedule-node").filter({ hasText: "Delta kickoff" })).toBeVisible();

  // Move "Design review" to Beta / 7-24. The popover interactions above scrolled
  // the matrix horizontally; scroll back so the drag source is in the viewport.
  await page.evaluate(() => {
    const matrix = document.querySelector(".matrix");
    if (matrix) matrix.scrollLeft = 0;
  });
  const betaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) });
  const target = betaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await scrollMatrixColumnIntoView(page, "2026-07-22");
  const node = page.getByTestId("schedule-node").filter({ hasText: "Design review" });
  await expect(node).toBeVisible();
  const fromBox = await node.boundingBox();
  const toBox = await target.boundingBox();
  if (!fromBox || !toBox) throw new Error("missing box");
  await dragTo(page, fromBox, toBox);
  await expect(target.getByTestId("schedule-node").filter({ hasText: "Design review" })).toBeVisible();

  // Delete "Focus block".
  const focusBlock = page.getByTestId("schedule-node").filter({ hasText: "Focus block" });
  await focusBlock.hover();
  await focusBlock.getByRole("button", { name: "删除 Focus block" }).click();
  await focusBlock.getByRole("button", { name: /确认删除/ }).click();
  await expect(page.getByTestId("schedule-node").filter({ hasText: "Focus block" })).toHaveCount(0);

  // Reload: canonical state persists, in-memory undo history does not.
  await page.reload();

  await expect(page.getByRole("rowheader", { name: "Delta" })).toBeVisible();
  await expect(
    page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Delta" }) })
      .locator('[role="gridcell"][data-date="2026-07-27"]')
      .getByTestId("schedule-node").filter({ hasText: "Delta kickoff" }),
  ).toBeVisible();
  await expect(
    page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Beta" }) })
      .locator('[role="gridcell"][data-date="2026-07-24"]')
      .getByTestId("schedule-node").filter({ hasText: "Design review" }),
  ).toBeVisible();
  await expect(page.getByTestId("schedule-node").filter({ hasText: "Focus block" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "撤销" })).toBeDisabled();
});

import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("003.3 create project: toolbar popover creates a project row at the matrix bottom", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "新建项目" }).click();
  const popover = page.getByRole("dialog", { name: "新建项目" });
  await expect(popover).toBeVisible();
  await popover.getByLabel("标题").fill("Delta");
  await page.keyboard.press("Enter");

  // New row appears at the bottom of the matrix with a create hint in its first cell.
  const matrix = page.getByRole("grid", { name: "日程矩阵" });
  await expect(matrix.getByRole("rowheader", { name: "Delta" })).toBeVisible();
  await expect(matrix.getByRole("rowheader").last()).toHaveText("Delta");
  const deltaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Delta" }) });
  await expect(deltaRow.locator('[role="gridcell"]').first()).toContainText("+ 新建节点");
});

test("003.3 create project: first project from an empty workspace keeps a grid tab stop", async ({
  page,
}) => {
  await page.request.post("/api/clear-workspace");
  await page.goto("/prototype");

  await page.getByRole("button", { name: "新建项目" }).click();
  await page.getByRole("dialog", { name: "新建项目" }).getByLabel("标题").fill("Delta");
  await page.keyboard.press("Enter");

  const deltaRow = page.getByRole("row").filter({ has: page.getByRole("rowheader", { name: "Delta" }) });
  await expect(deltaRow).toBeVisible();

  // The grid must offer a tab stop even though it was empty at mount. The cap
  // stays generous so new toolbar/rail chrome (view tabs, inbox quick-add)
  // does not break the traversal. 013.1 added the 看板 tab — ONE more stop in
  // the same tablist — so the budget moves from 12 to 16. The CLAIM is
  // unchanged: the grid still offers a tab stop and Tab still reaches it.
  for (let i = 0; i < 16; i++) {
    await page.keyboard.press("Tab");
    const onCell = await page.evaluate(
      () => document.activeElement?.getAttribute("role") === "gridcell",
    );
    if (onCell) break;
  }
  await expect(deltaRow.locator('[role="gridcell"]').first()).toBeFocused();
});

test("003.3 create project: non-Latin (Chinese) titles create a project row", async ({
  page,
}) => {
  await page.request.post("/api/clear-workspace");
  await page.goto("/prototype");

  await page.getByRole("button", { name: "新建项目" }).click();
  await page.getByRole("dialog", { name: "新建项目" }).getByLabel("标题").fill("内容生产");
  await page.keyboard.press("Enter");

  await expect(page.getByRole("rowheader", { name: "内容生产" })).toBeVisible();
});

test("003.3 create project: invalid or duplicate title is rejected", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "新建项目" }).click();
  const popover = page.getByRole("dialog", { name: "新建项目" });
  const titleInput = popover.getByLabel("标题");

  // Empty title: stays in the popover with an error.
  await titleInput.fill("   ");
  await page.keyboard.press("Enter");
  await expect(popover).toBeVisible();
  await expect(popover.getByRole("alert")).toBeVisible();

  // Duplicate title: rejected.
  await titleInput.fill("Alpha");
  await page.keyboard.press("Enter");
  await expect(popover).toBeVisible();
  await expect(popover.getByRole("alert")).toContainText(/已存在名为/);

  // Escape cancels without creating.
  await page.keyboard.press("Escape");
  await expect(popover).not.toBeVisible();
  await expect(
    page.getByRole("grid", { name: "日程矩阵" }).getByRole("rowheader"),
  ).toHaveCount(3);
});

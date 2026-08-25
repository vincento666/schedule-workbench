import { expect, test } from "@playwright/test";
import { seedFixtures } from "./fixtures";

test("004.3 stages: add a stage from the toolbar manager", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "阶段" }).click();
  const dialog = page.getByRole("dialog", { name: "阶段管理" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("还没有阶段")).toBeVisible();

  await dialog.getByLabel("新阶段标题").fill("草稿");
  await dialog.getByRole("button", { name: "新增阶段" }).click();
  await expect(dialog.getByLabel("重命名阶段 草稿")).toHaveValue("草稿");

  // Persisted in canonical workspace data: survives a reload.
  await page.reload();
  await page.getByRole("button", { name: "阶段" }).click();
  await expect(
    page.getByRole("dialog", { name: "阶段管理" }).getByLabel("重命名阶段 草稿"),
  ).toHaveValue("草稿");
});

test("004.3 stages: rename inline and reorder with up/down buttons", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "阶段" }).click();
  const dialog = page.getByRole("dialog", { name: "阶段管理" });
  await dialog.getByLabel("新阶段标题").fill("草稿");
  await dialog.getByRole("button", { name: "新增阶段" }).click();
  await dialog.getByLabel("新阶段标题").fill("发布");
  await dialog.getByRole("button", { name: "新增阶段" }).click();

  // Inline rename: commit with Enter.
  const renameInput = dialog.getByLabel("重命名阶段 发布");
  await renameInput.fill("待发布");
  await renameInput.press("Enter");
  await expect(dialog.getByLabel("重命名阶段 待发布")).toHaveValue("待发布");

  // Move the second row above the first; the edge button becomes disabled.
  await dialog.getByRole("button", { name: "上移 待发布" }).click();
  const rows = dialog.locator(".stage-row");
  await expect(rows.nth(0).getByLabel(/重命名阶段/)).toHaveValue("待发布");
  await expect(rows.nth(1).getByLabel(/重命名阶段/)).toHaveValue("草稿");
  await expect(dialog.getByRole("button", { name: "上移 待发布" })).toBeDisabled();
  await expect(dialog.getByRole("button", { name: "下移 草稿" })).toBeDisabled();

  // Order persists in canonical data across a reload.
  await page.reload();
  await page.getByRole("button", { name: "阶段" }).click();
  const persistedRows = page.getByRole("dialog", { name: "阶段管理" }).locator(".stage-row");
  await expect(persistedRows.nth(0).getByLabel(/重命名阶段/)).toHaveValue("待发布");
  await expect(persistedRows.nth(1).getByLabel(/重命名阶段/)).toHaveValue("草稿");
});

test("004.3 stages: recolor from the 8-token palette", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "阶段" }).click();
  const dialog = page.getByRole("dialog", { name: "阶段管理" });
  await dialog.getByLabel("新阶段标题").fill("草稿");
  await dialog.getByRole("button", { name: "新增阶段" }).click();

  const row = dialog.locator(".stage-row").first();
  // The palette offers all 8 tokens; the current one is pressed.
  await expect(row.getByRole("button", { name: /草稿 颜色 / })).toHaveCount(8);
  await expect(row.getByRole("button", { name: "草稿 颜色 蓝" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await row.getByRole("button", { name: "草稿 颜色 红" }).click();
  await expect(row.locator(".stage-dot")).toHaveAttribute("style", /--stage-red/);
  await expect(row.getByRole("button", { name: "草稿 颜色 红" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  await page.reload();
  await page.getByRole("button", { name: "阶段" }).click();
  const persistedRow = page
    .getByRole("dialog", { name: "阶段管理" })
    .locator(".stage-row")
    .first();
  await expect(persistedRow.locator(".stage-dot")).toHaveAttribute("style", /--stage-red/);
});

test("004.3 stages: create popover stage select assigns stage color and label to the chip", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  // Create one stage (default blue) via the manager.
  await page.getByRole("button", { name: "阶段" }).click();
  const manager = page.getByRole("dialog", { name: "阶段管理" });
  await manager.getByLabel("新阶段标题").fill("草稿");
  await manager.getByRole("button", { name: "新增阶段" }).click();
  await expect(manager.getByLabel("重命名阶段 草稿")).toHaveValue("草稿");
  await page.keyboard.press("Escape");

  // Create a node with the stage selected.
  const alphaRow = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await cell.click();
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await popover.getByLabel("阶段").selectOption({ label: "草稿" });
  await popover.getByLabel("标题").fill("Staged node");
  await page.keyboard.press("Enter");

  const chip = cell.getByTestId("schedule-node").filter({ hasText: "Staged node" });
  await expect(chip).toBeVisible();
  await expect(chip).toHaveClass(/node-staged/);
  await expect(chip).toHaveAttribute("style", /--stage-chip-blue/);
  await expect(chip).toHaveAttribute("aria-label", /草稿/);
  await expect(chip.locator(".node-stage-label")).toHaveText("草稿");

  // The stage assignment is canonical: it survives a reload.
  await page.reload();
  const persistedCell = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) })
    .locator('[role="gridcell"][data-date="2026-07-24"]');
  const persistedChip = persistedCell
    .getByTestId("schedule-node")
    .filter({ hasText: "Staged node" });
  await expect(persistedChip).toHaveClass(/node-staged/);
  await expect(persistedChip).toHaveAttribute("aria-label", /草稿/);
});

test("004.3 stages: deleting a stage clears it from referencing chips", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "阶段" }).click();
  const manager = page.getByRole("dialog", { name: "阶段管理" });
  await manager.getByLabel("新阶段标题").fill("草稿");
  await manager.getByRole("button", { name: "新增阶段" }).click();
  await expect(manager.getByLabel("重命名阶段 草稿")).toHaveValue("草稿");
  await page.keyboard.press("Escape");

  const alphaCell = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) })
    .locator('[role="gridcell"][data-date="2026-07-24"]');
  await alphaCell.click();
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await popover.getByLabel("阶段").selectOption({ label: "草稿" });
  await popover.getByLabel("标题").fill("Staged node");
  await page.keyboard.press("Enter");
  const chip = alphaCell.getByTestId("schedule-node").filter({ hasText: "Staged node" });
  await expect(chip).toHaveClass(/node-staged/);

  // Delete the stage: the row disappears and the chip falls back to kind styling.
  await page.getByRole("button", { name: "阶段" }).click();
  const dialog = page.getByRole("dialog", { name: "阶段管理" });
  await dialog.getByRole("button", { name: "删除 草稿" }).click();
  await expect(dialog.getByLabel("重命名阶段 草稿")).toHaveCount(0);
  await expect(chip).not.toHaveClass(/node-staged/);
  await expect(chip.locator(".node-stage-label")).toHaveCount(0);
  await expect(chip).toHaveAttribute("aria-label", /任务/);

  // The cascade is canonical: it survives a reload.
  await page.reload();
  const persistedChip = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) })
    .locator('[role="gridcell"][data-date="2026-07-24"]')
    .getByTestId("schedule-node")
    .filter({ hasText: "Staged node" });
  await expect(persistedChip).not.toHaveClass(/node-staged/);
  await expect(persistedChip).toHaveAttribute("aria-label", /任务/);
});

test("004.3 stages: undo restores a deleted stage and its chip assignments", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "阶段" }).click();
  const manager = page.getByRole("dialog", { name: "阶段管理" });
  await manager.getByLabel("新阶段标题").fill("草稿");
  await manager.getByRole("button", { name: "新增阶段" }).click();
  await expect(manager.getByLabel("重命名阶段 草稿")).toHaveValue("草稿");
  await page.keyboard.press("Escape");

  const alphaCell = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) })
    .locator('[role="gridcell"][data-date="2026-07-24"]');
  await alphaCell.click();
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await popover.getByLabel("阶段").selectOption({ label: "草稿" });
  await popover.getByLabel("标题").fill("Staged node");
  await page.keyboard.press("Enter");
  const chip = alphaCell.getByTestId("schedule-node").filter({ hasText: "Staged node" });
  await expect(chip).toHaveClass(/node-staged/);

  await page.getByRole("button", { name: "阶段" }).click();
  const dialog = page.getByRole("dialog", { name: "阶段管理" });
  await dialog.getByRole("button", { name: "删除 草稿" }).click();
  await expect(chip).not.toHaveClass(/node-staged/);

  // Undo: the stage comes back AND the chip assignment is restored.
  // The undo notice appears only after the canonical restore has landed.
  await page.getByRole("button", { name: "撤销" }).click();
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  await expect(chip).toHaveClass(/node-staged/);
  await expect(chip).toHaveAttribute("aria-label", /草稿/);

  await page.getByRole("button", { name: "阶段" }).click();
  await expect(
    page.getByRole("dialog", { name: "阶段管理" }).getByLabel("重命名阶段 草稿"),
  ).toHaveValue("草稿");
  await page.keyboard.press("Escape");

  // The restore is canonical: stage and assignment survive a reload.
  await page.reload();
  const persistedChip = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) })
    .locator('[role="gridcell"][data-date="2026-07-24"]')
    .getByTestId("schedule-node")
    .filter({ hasText: "Staged node" });
  await expect(persistedChip).toHaveClass(/node-staged/);
  await expect(persistedChip).toHaveAttribute("aria-label", /草稿/);
  await page.getByRole("button", { name: "阶段" }).click();
  await expect(
    page.getByRole("dialog", { name: "阶段管理" }).getByLabel("重命名阶段 草稿"),
  ).toHaveValue("草稿");
});

test("004.3 stages: undo reverses add and rename", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "阶段" }).click();
  const dialog = page.getByRole("dialog", { name: "阶段管理" });
  await dialog.getByLabel("新阶段标题").fill("草稿");
  await dialog.getByRole("button", { name: "新增阶段" }).click();
  await expect(dialog.getByLabel("重命名阶段 草稿")).toHaveValue("草稿");

  // Undo add: the stage disappears again. Clicking the toolbar Undo button
  // closes the manager popover, so reopen it for the next assertions.
  await page.getByRole("button", { name: "撤销" }).click();
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  await page.getByRole("button", { name: "阶段" }).click();
  const dialog2 = page.getByRole("dialog", { name: "阶段管理" });
  await expect(dialog2.getByText("还没有阶段")).toBeVisible();

  // Add again, rename, then undo the rename.
  await dialog2.getByLabel("新阶段标题").fill("草稿");
  await dialog2.getByRole("button", { name: "新增阶段" }).click();
  const renameInput = dialog2.getByLabel("重命名阶段 草稿");
  await renameInput.fill("草稿箱");
  await renameInput.press("Enter");
  await expect(dialog2.getByLabel("重命名阶段 草稿箱")).toHaveValue("草稿箱");

  await page.getByRole("button", { name: "撤销" }).click();
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  await page.getByRole("button", { name: "阶段" }).click();
  await expect(
    page.getByRole("dialog", { name: "阶段管理" }).getByLabel("重命名阶段 草稿"),
  ).toHaveValue("草稿");

  // Both undos landed in canonical data.
  await page.reload();
  await page.getByRole("button", { name: "阶段" }).click();
  const persisted = page.getByRole("dialog", { name: "阶段管理" });
  await expect(persisted.getByLabel("重命名阶段 草稿")).toHaveValue("草稿");
  await expect(persisted.locator(".stage-row")).toHaveCount(1);
});

test("004.3 stages: without stages the create popover has no stage select and chips keep kind styling", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const alphaRow = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "Alpha" }) });
  const cell = alphaRow.locator('[role="gridcell"][data-date="2026-07-24"]');
  await cell.click();
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await expect(popover).toBeVisible();
  await expect(popover.getByLabel("阶段")).toHaveCount(0);
  await page.keyboard.press("Escape");

  // Existing chips render exactly as before: kind color, kind label, ○◐● glyph.
  const chip = alphaRow
    .locator('[role="gridcell"][data-date="2026-07-22"]')
    .getByTestId("schedule-node")
    .filter({ hasText: "Design review" });
  await expect(chip).toHaveClass(/node-milestone/);
  await expect(chip).not.toHaveClass(/node-staged/);
  await expect(chip.locator(".node-stage-label")).toHaveCount(0);
  await expect(chip).toHaveAttribute("aria-label", "Design review, 里程碑, 计划中");
});

test("004.10 stages: undo reverses a recolor", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "阶段" }).click();
  const dialog = page.getByRole("dialog", { name: "阶段管理" });
  await dialog.getByLabel("新阶段标题").fill("草稿");
  await dialog.getByRole("button", { name: "新增阶段" }).click();
  const row = dialog.locator(".stage-row").first();
  await expect(row.locator(".stage-dot")).toHaveAttribute("style", /--stage-blue/);

  await row.getByRole("button", { name: "草稿 颜色 红" }).click();
  await expect(row.locator(".stage-dot")).toHaveAttribute("style", /--stage-red/);

  // The toolbar Undo click closes the popover; reopen it for the assertions.
  await page.getByRole("button", { name: "撤销" }).click();
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  await page.getByRole("button", { name: "阶段" }).click();
  const reverted = page
    .getByRole("dialog", { name: "阶段管理" })
    .locator(".stage-row")
    .first();
  await expect(reverted.locator(".stage-dot")).toHaveAttribute("style", /--stage-blue/);
  await expect(reverted.getByRole("button", { name: "草稿 颜色 蓝" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // The revert is canonical: it survives a reload.
  await page.reload();
  await page.getByRole("button", { name: "阶段" }).click();
  await expect(
    page
      .getByRole("dialog", { name: "阶段管理" })
      .locator(".stage-row")
      .first()
      .locator(".stage-dot"),
  ).toHaveAttribute("style", /--stage-blue/);
});

test("004.10 stages: undo reverses a reorder", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  await page.getByRole("button", { name: "阶段" }).click();
  const dialog = page.getByRole("dialog", { name: "阶段管理" });
  await dialog.getByLabel("新阶段标题").fill("草稿");
  await dialog.getByRole("button", { name: "新增阶段" }).click();
  await dialog.getByLabel("新阶段标题").fill("发布");
  await dialog.getByRole("button", { name: "新增阶段" }).click();

  // Move the second row up, then undo: the original order returns.
  await dialog.getByRole("button", { name: "上移 发布" }).click();
  const rows = dialog.locator(".stage-row");
  await expect(rows.nth(0).getByLabel(/重命名阶段/)).toHaveValue("发布");
  await expect(rows.nth(1).getByLabel(/重命名阶段/)).toHaveValue("草稿");

  await page.getByRole("button", { name: "撤销" }).click();
  await expect(page.getByRole("status").filter({ hasText: "已撤销" })).toBeVisible();
  await page.getByRole("button", { name: "阶段" }).click();
  const reverted = page.getByRole("dialog", { name: "阶段管理" }).locator(".stage-row");
  await expect(reverted.nth(0).getByLabel(/重命名阶段/)).toHaveValue("草稿");
  await expect(reverted.nth(1).getByLabel(/重命名阶段/)).toHaveValue("发布");

  // The revert is canonical: it survives a reload.
  await page.reload();
  await page.getByRole("button", { name: "阶段" }).click();
  const persisted = page.getByRole("dialog", { name: "阶段管理" }).locator(".stage-row");
  await expect(persisted.nth(0).getByLabel(/重命名阶段/)).toHaveValue("草稿");
  await expect(persisted.nth(1).getByLabel(/重命名阶段/)).toHaveValue("发布");
});

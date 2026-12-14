import { expect, test } from "@playwright/test";
import { seedFixtures, setWorkspaceBoardFixture } from "./fixtures";

// English-residue sweeps target chrome-only regions. Fixture user data
// (project/node titles such as "Alpha") is not chrome and stays as entered.
const ENGLISH_RUN = /[A-Za-z]{2,}/;

test("004.9 localization: toolbar chrome is Chinese with no English residue", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const toolbar = page.locator("header.toolbar");
  await expect(toolbar.getByRole("tablist", { name: "视图切换" })).toBeVisible();
  await expect(toolbar.getByRole("tab", { name: "矩阵" })).toBeVisible();
  await expect(toolbar.getByRole("tab", { name: "日历" })).toBeVisible();
  await expect(toolbar.getByRole("button", { name: "撤销" })).toBeVisible();
  await expect(toolbar.getByRole("button", { name: "导入", exact: true })).toBeVisible();
  await expect(toolbar.getByRole("button", { name: "导出" })).toBeVisible();
  await expect(toolbar.getByRole("button", { name: "新建项目" })).toBeVisible();
  await expect(toolbar.getByRole("button", { name: "阶段" })).toBeVisible();
  await expect(toolbar.getByRole("button", { name: "切换主题" })).toBeVisible();
  expect(await toolbar.innerText()).not.toMatch(ENGLISH_RUN);
});

test("013.1 localization: the board's chrome is Chinese with no English residue", async ({
  page,
}) => {
  await seedFixtures(page);
  await setWorkspaceBoardFixture(page, {
    stages: [
      { id: "s-ready", title: "准备", colorToken: "blue" },
      { id: "s-doing", title: "进行", colorToken: "green" },
    ],
    members: [
      { id: "m-anna", name: "安", role: "admin" },
      { id: "m-bo", name: "博", role: "member" },
    ],
    items: [{ id: "n1", patch: { stageId: "s-doing", assigneeId: "m-anna" } }],
  });
  await page.goto("/prototype");
  const tab = page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "看板" });
  // The first statement is an assertion: a tree without the board fails here,
  // not at a locator timeout.
  await expect(tab).toBeVisible();
  await tab.click();
  const region = page.getByRole("region", { name: "看板视图" });
  await expect(region).toBeVisible();

  // The board's CHROME only — the field labels, the counts and the two fixed
  // titles. Fixture user data (item titles, member names, project names) is
  // not chrome and stays as entered, exactly as the sweeps above treat it.
  const chrome = region.locator(
    ".board-empty, .board-card-label, .board-column-count, .board-corner, " +
      ".board-column-title-unclassified, .board-lane-title-unassigned",
  );
  const texts = await chrome.allInnerTexts();
  expect(texts.length).toBeGreaterThan(0);
  expect(texts.join("\n")).not.toMatch(ENGLISH_RUN);

  // The fixed titles really are the Chinese ones.
  await expect(region.locator(".board-column-title-unclassified")).toHaveText("未归类");
  await expect(region.locator(".board-lane-title-unassigned")).toHaveText("未分配");
});

test("004.9 localization: matrix chrome, zh-CN date headers, chip aria names", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const grid = page.getByRole("grid", { name: "日程矩阵" });
  await expect(grid).toBeVisible();
  await expect(grid.locator(".matrix-corner")).toHaveAccessibleName("项目");

  // Column headers render zh-CN dates (7月20日), not M/D.
  const dayHeaders = grid.locator('[role="columnheader"][data-date]');
  expect(await dayHeaders.count()).toBeGreaterThan(0);
  await expect(dayHeaders.first()).toHaveText(/^\d{1,2}月\d{1,2}日$/);

  // Chip accessible names localize kind/status; schema enum values never surface.
  const chip = grid.getByTestId("schedule-node").filter({ hasText: "Design review" });
  await expect(chip).toHaveAttribute("aria-label", "Design review, 里程碑, 计划中");
  await expect(chip).not.toHaveAttribute("aria-label", /milestone|planned/);
});

test("004.9 localization: inspector chrome is Chinese", async ({ page }) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const inspector = page.getByRole("complementary", { name: "检查器" });
  await expect(inspector).toBeVisible();
  await expect(inspector.locator("h2")).toHaveText("检查器");
  await expect(inspector.locator(".inspector-empty")).toHaveText(
    "拖动节点以移动它；新位置会显示在这里。",
  );
  expect(await inspector.innerText()).not.toMatch(ENGLISH_RUN);

  await page.getByRole("button", { name: "折叠检查器" }).click();
  await page.getByRole("button", { name: "展开检查器" }).click();

  await page
    .getByTestId("schedule-node")
    .filter({ hasText: "Design review" })
    .first()
    .click();
  await expect(inspector.getByLabel("标题")).toHaveValue("Design review");
  // Schema enum values stay English as option values; display names are Chinese.
  await expect(inspector.getByLabel("类型")).toHaveValue("milestone");
  await expect(inspector.getByLabel("类型").locator("option:checked")).toHaveText("里程碑");
  await expect(inspector.getByLabel("状态").locator("option:checked")).toHaveText("计划中");
  await expect(inspector.locator("dt")).toHaveText("项目");
});

test("004.9 localization: empty state and create popovers are Chinese", async ({ page }) => {
  await page.request.post("/api/clear-workspace");
  await page.goto("/prototype");

  await expect(page.getByRole("grid", { name: "日程矩阵" })).toBeVisible();
  const overlay = page.locator(".empty-state-overlay");
  await expect(overlay.locator("h2")).toHaveText("还没有项目");
  expect(await overlay.innerText()).not.toMatch(ENGLISH_RUN);

  await page.getByRole("button", { name: "新建项目" }).click();
  const projectDialog = page.getByRole("dialog", { name: "新建项目" });
  await expect(projectDialog).toBeVisible();
  await expect(projectDialog.getByLabel("标题")).toHaveAttribute("placeholder", "项目名");
  await projectDialog.getByLabel("标题").fill("内容生产");
  await projectDialog.getByRole("button", { name: "创建" }).click();
  await expect(page.getByRole("rowheader", { name: "内容生产" })).toBeVisible();

  const row = page
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: "内容生产" }) });
  await expect(row.locator(".cell-create-hint")).toHaveText("+ 新建节点");

  const cell = row.locator('[role="gridcell"]').nth(3);
  const iso = (await cell.getAttribute("data-date"))!;
  const d = new Date(`${iso}T00:00:00Z`);
  const zhDate = `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;

  await cell.dblclick();
  const dialog = page.getByRole("dialog", { name: "新建节点" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".popover-context")).toContainText("内容生产");
  await expect(dialog.locator(".popover-context")).toContainText(zhDate);
  await expect(dialog.getByLabel("标题")).toHaveAttribute("placeholder", "新节点");
  await expect(dialog.getByRole("radiogroup", { name: "类型" })).toBeVisible();
  await dialog.getByRole("radio", { name: "里程碑" }).check();
  await expect(dialog.getByRole("radio", { name: "任务" })).toBeVisible();
  await expect(dialog.getByRole("radio", { name: "时间块" })).toBeVisible();
  expect(await dialog.innerText()).not.toMatch(ENGLISH_RUN);

  await dialog.getByLabel("标题").fill("发布日");
  await dialog.getByRole("button", { name: "创建" }).click();
  await expect(cell.getByTestId("schedule-node")).toHaveAttribute(
    "aria-label",
    "发布日, 里程碑, 计划中",
  );
});

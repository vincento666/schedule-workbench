import { expect, test, type Page } from "@playwright/test";
import { dragTo, seedFixtures } from "./fixtures";

/** Browser-local calendar day (never toISOString — that is UTC). */
function localISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function todayLocal(): string {
  return localISODate(new Date());
}

/** Monday of the current week (local). */
function weekDates(): string[] {
  const d = new Date();
  const day = d.getDay(); // 0 Sun … 6 Sat
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day + (day === 0 ? -6 : 1));
  return Array.from({ length: 7 }, (_, i) => {
    const cell = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return localISODate(cell);
  });
}

async function apiCreateNode(
  page: Page,
  input: {
    title: string;
    kind: string;
    plainDate: string;
    startsAt?: string;
    endsAt?: string;
  },
): Promise<void> {
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", ...input },
  });
  if (!res.ok()) {
    throw new Error(`create node failed: ${await res.text()}`);
  }
}

async function openWeekAgenda(page: Page) {
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }).click();
  const region = page.getByRole("region", { name: "周议程" });
  await expect(region).toBeVisible();
  return region;
}

const isMovePut = (r: import("@playwright/test").Response) =>
  r.url().includes("/api/items/") && r.request().method() === "PUT";

test("004.5 week: 7 day columns, 06:00–24:00 axis, all-day strip, today highlight, navigation", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  const today = todayLocal();
  // Date-level node on Monday of this week; a timed block must NOT appear in the strip.
  await apiCreateNode(page, { title: "日期级节点", kind: "task", plainDate: week[0]! });
  await apiCreateNode(page, {
    title: "定时块",
    kind: "time_block",
    plainDate: week[1]!,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);

  // 7 day column headers with 周X M/D labels.
  for (let i = 0; i < 7; i++) {
    const d = new Date(`${week[i]!}T00:00:00`);
    const label = `${["周日", "周一", "周二", "周三", "周四", "周五", "周六"][d.getDay()]} ${
      d.getMonth() + 1
    }/${d.getDate()}`;
    await expect(
      region.getByRole("columnheader", { name: label, exact: true }),
    ).toBeVisible();
  }

  // Time axis gutter labels.
  await expect(region.getByText("06:00", { exact: true })).toBeVisible();
  await expect(region.getByText("23:00", { exact: true })).toBeVisible();

  // All-day strip holds the date-level node, not the timed block.
  const strip = region.getByTestId("week-allday");
  await expect(strip.getByTestId("schedule-node").filter({ hasText: "日期级节点" })).toBeVisible();
  await expect(strip.getByTestId("schedule-node").filter({ hasText: "定时块" })).toHaveCount(0);

  // Today's column header is highlighted.
  const todayD = new Date(`${today}T00:00:00`);
  const todayLabel = `${
    ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][todayD.getDay()]
  } ${todayD.getMonth() + 1}/${todayD.getDate()}`;
  await expect(
    region.getByRole("columnheader", { name: todayLabel, exact: true }),
  ).toHaveClass(/week-day-today/);

  // Week navigation: next week changes headers, 今天 returns.
  const nextMonday = localISODate(
    (() => {
      const d = new Date(`${week[0]!}T00:00:00`);
      d.setDate(d.getDate() + 7);
      return d;
    })(),
  );
  await region.getByRole("button", { name: "下周" }).click();
  const nm = new Date(`${nextMonday}T00:00:00`);
  await expect(
    region.getByRole("columnheader", { name: `周一 ${nm.getMonth() + 1}/${nm.getDate()}`, exact: true }),
  ).toBeVisible();
  await region.getByRole("button", { name: "今天" }).click();
  await expect(
    region.getByRole("columnheader", { name: todayLabel, exact: true }),
  ).toBeVisible();
  await region.getByRole("button", { name: "上周" }).click();
  await expect(
    region.getByRole("columnheader", { name: todayLabel, exact: true }),
  ).toHaveCount(0);
});

test("004.5 week: a timed block renders with correct top/height and shows its time range", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "晨会",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:30",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const col = region.locator(`.week-day-col[data-date="${today}"]`);
  const block = col.getByTestId("week-block").filter({ hasText: "晨会" });
  await expect(block).toBeVisible();
  await expect(block).toContainText("09:00–10:30");

  // 1 px/min axis from 06:00: 09:00 → top 180px, 90 minutes → height 90px.
  const colBox = (await col.boundingBox())!;
  const blockBox = (await block.boundingBox())!;
  expect(Math.round(blockBox.y - colBox.y)).toBe(180);
  expect(Math.round(blockBox.height)).toBe(90);
});

test("004.5 week: overlapping blocks share the column width side by side", async ({ page }) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "重叠A",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "重叠B",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:30",
    endsAt: "10:30",
  });
  await apiCreateNode(page, {
    title: "独立块",
    kind: "time_block",
    plainDate: today,
    startsAt: "11:00",
    endsAt: "12:00",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const col = region.locator(`.week-day-col[data-date="${today}"]`);
  const colBox = (await col.boundingBox())!;
  const boxOf = async (title: string) =>
    (await col.getByTestId("week-block").filter({ hasText: title }).boundingBox())!;

  const a = await boxOf("重叠A");
  const b = await boxOf("重叠B");
  const solo = await boxOf("独立块");

  // Overlapping pair: equal half widths, disjoint x-ranges inside the column.
  expect(Math.round(a.width)).toBe(Math.round(b.width));
  expect(Math.abs(a.width - colBox.width / 2)).toBeLessThanOrEqual(2);
  const overlap = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  expect(overlap).toBeLessThanOrEqual(2);

  // Non-overlapping block keeps the full column width.
  expect(Math.abs(solo.width - colBox.width)).toBeLessThanOrEqual(2);
});

test("004.5 week: body drag moves a block across days/times with 30-minute snap (persisted, undoable)", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "移动块",
    kind: "time_block",
    plainDate: week[1]!,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const colOf = (d: string) => region.locator(`.week-day-col[data-date="${d}"]`);
  const block = () => region.getByTestId("week-block").filter({ hasText: "移动块" });

  const blockBox = (await block().boundingBox())!;
  const targetBox = (await colOf(week[3]!).boundingBox())!;
  // +65px vertically → 65 minutes → snaps to +60; drop two columns right.
  const persisted = page.waitForResponse(isMovePut);
  await page.mouse.move(blockBox.x + blockBox.width / 2, blockBox.y + 10);
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, blockBox.y + 10 + 65, { steps: 12 });
  await page.mouse.up();
  await persisted;

  await expect(block()).toContainText("10:00–11:00");
  const movedBox = (await block().boundingBox())!;
  const movedColBox = (await colOf(week[3]!).boundingBox())!;
  expect(Math.abs(movedBox.x - movedColBox.x)).toBeLessThanOrEqual(4);
  expect(Math.round(movedBox.y - movedColBox.y)).toBe(240);

  // Ctrl+Z restores the original day/time (dnd-kit suppresses post-drag clicks).
  const undoPersisted = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await undoPersisted;
  await expect(block()).toContainText("09:00–10:00");
  const restoredBox = (await block().boundingBox())!;
  const origColBox = (await colOf(week[1]!).boundingBox())!;
  expect(Math.abs(restoredBox.x - origColBox.x)).toBeLessThanOrEqual(4);

  // Move again; canonical state survives a reload.
  const repersisted = page.waitForResponse(isMovePut);
  const b2 = (await block().boundingBox())!;
  await page.mouse.move(b2.x + b2.width / 2, b2.y + 10);
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, b2.y + 10 + 60, { steps: 12 });
  await page.mouse.up();
  await repersisted;

  await page.reload();
  const region2 = await openWeekAgenda(page);
  const persistedBlock = region2
    .locator(`.week-day-col[data-date="${week[3]!}"]`)
    .getByTestId("week-block")
    .filter({ hasText: "移动块" });
  await expect(persistedBlock).toContainText("10:00–11:00");
});

test("004.5 week: holding Alt during a body drag snaps to 15 minutes", async ({ page }) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "细吸附块",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const block = () => region.getByTestId("week-block").filter({ hasText: "细吸附块" });

  // +52px with Alt held → 52 minutes → snaps to 45 (15-minute step).
  const persisted = page.waitForResponse(isMovePut);
  const box = (await block().boundingBox())!;
  await page.keyboard.down("Alt");
  await page.mouse.move(box.x + box.width / 2, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 10 + 52, { steps: 12 });
  await page.mouse.up();
  await page.keyboard.up("Alt");
  await persisted;

  await expect(block()).toContainText("09:45–10:45");
  const movedBox = (await block().boundingBox())!;
  const colBox = (await region.locator(`.week-day-col[data-date="${today}"]`).boundingBox())!;
  expect(Math.round(movedBox.y - colBox.y)).toBe(225);
});

test("004.5 week: bottom-edge drag resizes duration with snap and a 30-minute floor", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "调长块",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const block = () => region.getByTestId("week-block").filter({ hasText: "调长块" });
  const handle = () => block().getByTestId("week-block-resize");

  // Drag the bottom edge +35px → snaps to +30 minutes.
  let persisted = page.waitForResponse(isMovePut);
  let handleBox = (await handle().boundingBox())!;
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + 35, { steps: 8 });
  await page.mouse.up();
  await persisted;
  await expect(block()).toContainText("09:00–10:30");
  let blockBox = (await block().boundingBox())!;
  expect(Math.round(blockBox.height)).toBe(90);

  // Drag the edge up past the start: duration clamps to the 30-minute floor.
  persisted = page.waitForResponse(isMovePut);
  handleBox = (await handle().boundingBox())!;
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y - 80, { steps: 8 });
  await page.mouse.up();
  await persisted;
  await expect(block()).toContainText("09:00–09:30");

  // Resize persists canonically.
  await page.reload();
  const region2 = await openWeekAgenda(page);
  await expect(
    region2.getByTestId("week-block").filter({ hasText: "调长块" }),
  ).toContainText("09:00–09:30");
});

const isCreatePost = (r: import("@playwright/test").Response) =>
  r.url().includes("/api/items") && r.request().method() === "POST";

test("004.5 week: dragging on empty grid creates a time_block with the dragged range", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const col = region.locator(`.week-day-col[data-date="${today}"]`);
  const colBox = (await col.boundingBox())!;
  const x = colBox.x + colBox.width / 2;
  const y = colBox.y + (14 * 60 - 360); // 14:00 → 480px from axis start

  // Drag out a 90-minute range on the empty grid.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 90, { steps: 8 });
  await page.mouse.up();

  // Create popover: kind locked to time_block, range prefilled, project select.
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await expect(popover).toBeVisible();
  await expect(
    popover.getByRole("slider", { name: "开始时间" }),
  ).toHaveAttribute("aria-valuetext", "14:00");
  await expect(
    popover.getByRole("slider", { name: "结束时间" }),
  ).toHaveAttribute("aria-valuetext", "15:30");
  await expect(popover.getByLabel("项目")).toHaveValue("alpha");

  await popover.getByLabel("标题").fill("拖出的块");
  const persisted = page.waitForResponse(isCreatePost);
  await page.keyboard.press("Enter");
  await persisted;

  const block = () => col.getByTestId("week-block").filter({ hasText: "拖出的块" });
  await expect(block()).toContainText("14:00–15:30");

  // Undo create removes the block. Wait for the undo stack to commit (the
  // pushUndo render can lag the POST response by a frame).
  // The undo notice appears only after the canonical delete has landed.
  await page.keyboard.press("Control+z");
  await expect(page.getByRole("status").filter({ hasText: "已撤销创建" })).toBeVisible();
  await expect(block()).toHaveCount(0);

  // Create again; the block survives a reload.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + 90, { steps: 8 });
  await page.mouse.up();
  const popover2 = page.getByRole("dialog", { name: "新建节点" });
  await popover2.getByLabel("标题").fill("拖出的块");
  const repersisted = page.waitForResponse(isCreatePost);
  await page.keyboard.press("Enter");
  await repersisted;
  await expect(block()).toContainText("14:00–15:30");

  await page.reload();
  const region2 = await openWeekAgenda(page);
  await expect(
    region2
      .locator(`.week-day-col[data-date="${today}"]`)
      .getByTestId("week-block")
      .filter({ hasText: "拖出的块" }),
  ).toContainText("14:00–15:30");
});

test("004.5 week: single-clicking empty grid opens create with a default 60-minute range", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const col = region.locator(`.week-day-col[data-date="${today}"]`);
  const colBox = (await col.boundingBox())!;
  const x = colBox.x + colBox.width / 2;
  const y = colBox.y + (8 * 60 - 360); // 08:00 → 120px

  await page.mouse.click(x, y);

  const popover = page.getByRole("dialog", { name: "新建节点" });
  await expect(popover).toBeVisible();
  await expect(
    popover.getByRole("slider", { name: "开始时间" }),
  ).toHaveAttribute("aria-valuetext", "08:00");
  await expect(
    popover.getByRole("slider", { name: "结束时间" }),
  ).toHaveAttribute("aria-valuetext", "09:00");
});

test("004.10b week: clicking near 23:15 prefills a default block ending at 24:00", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const col = region.locator(`.week-day-col[data-date="${today}"]`);
  // The week body scrolls (1080px axis in a shorter viewport): scroll the
  // late-night region into view before reading coordinates.
  await page.evaluate(() => {
    const body = document.querySelector(".week-body");
    if (body) body.scrollTop = body.scrollHeight;
  });
  const colBox = (await col.boundingBox())!;
  const x = colBox.x + colBox.width / 2;
  const y = colBox.y + (23 * 60 + 15 - 360); // 23:15 → 1035px from axis start

  await page.mouse.click(x, y);

  // 24:00 is a valid endsAt (004.10b core change): the 60-minute default snaps
  // the start to 23:30 and ends exactly at the day boundary.
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await expect(popover).toBeVisible();
  await expect(
    popover.getByRole("slider", { name: "开始时间" }),
  ).toHaveAttribute("aria-valuetext", "23:30");
  await expect(
    popover.getByRole("slider", { name: "结束时间" }),
  ).toHaveAttribute("aria-valuetext", "24:00");

  // The 24:00-ending range submits without an API 400 and persists.
  await popover.getByLabel("标题").fill("深夜块");
  const persisted = page.waitForResponse(isCreatePost);
  await page.keyboard.press("Enter");
  await persisted;
  await expect(
    col.getByTestId("week-block").filter({ hasText: "深夜块" }),
  ).toContainText("23:30–24:00");

  await page.reload();
  const region2 = await openWeekAgenda(page);
  await expect(
    region2
      .locator(`.week-day-col[data-date="${today}"]`)
      .getByTestId("week-block")
      .filter({ hasText: "深夜块" }),
  ).toContainText("23:30–24:00");
});

test("004.10b week: resizing the bottom edge past the boundary clamps to 24:00", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "拖过午夜的块",
    kind: "time_block",
    plainDate: today,
    startsAt: "22:00",
    endsAt: "23:00",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const block = () => region.getByTestId("week-block").filter({ hasText: "拖过午夜的块" });
  await expect(block()).toContainText("22:00–23:00");
  // Scroll the week body so the 22:00–24:00 region is inside the viewport.
  await page.evaluate(() => {
    const body = document.querySelector(".week-body");
    if (body) body.scrollTop = body.scrollHeight;
  });

  // Drag the bottom edge 150px down (past the 24:00 boundary): the end clamps
  // to 24:00 itself (now a valid endsAt) and persists (no API 400 revert).
  const persisted = page.waitForResponse(isMovePut);
  const handleBox = (await block().getByTestId("week-block-resize").boundingBox())!;
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + 150, { steps: 8 });
  await page.mouse.up();
  await persisted;
  await expect(block()).toContainText("22:00–24:00");

  await page.reload();
  const region2 = await openWeekAgenda(page);
  await expect(
    region2.getByTestId("week-block").filter({ hasText: "拖过午夜的块" }),
  ).toContainText("22:00–24:00");
});

test("004.UAT week: clicking an empty all-day cell creates a date-level item on that date", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const cell = region.locator(`.week-allday-cell[data-date="${week[2]!}"]`);

  // Click the empty cell surface (no chip inside).
  const cellBox = (await cell.boundingBox())!;
  await page.mouse.click(cellBox.x + cellBox.width / 2, cellBox.y + cellBox.height / 2);

  // Same popover as month click-create: kind selectable (not locked), no
  // prefilled time range.
  const popover = page.getByRole("dialog", { name: "新建节点" });
  await expect(popover).toBeVisible();
  await expect(popover.getByRole("radiogroup", { name: "类型" })).toBeVisible();
  await expect(popover.getByLabel("开始时间")).toHaveCount(0);
  await expect(popover.getByLabel("项目")).toHaveValue("alpha");

  await popover.getByLabel("标题").fill("全天事项");
  const persisted = page.waitForResponse(isCreatePost);
  await page.keyboard.press("Enter");
  await persisted;

  // The item lands in that day's all-day strip, not on the time axis.
  await expect(
    cell.getByTestId("schedule-node").filter({ hasText: "全天事项" }),
  ).toBeVisible();
  await expect(
    region
      .locator(`.week-day-col[data-date="${week[2]!}"]`)
      .getByTestId("week-block")
      .filter({ hasText: "全天事项" }),
  ).toHaveCount(0);

  // Clicking an existing chip selects it instead of opening the create popover.
  await cell.getByTestId("schedule-node").filter({ hasText: "全天事项" }).click();
  await expect(page.getByRole("dialog", { name: "新建节点" })).toHaveCount(0);

  // Canonical: the item survives a reload in the same cell.
  await page.reload();
  const region2 = await openWeekAgenda(page);
  await expect(
    region2
      .locator(`.week-allday-cell[data-date="${week[2]!}"]`)
      .getByTestId("schedule-node")
      .filter({ hasText: "全天事项" }),
  ).toBeVisible();
});

test("004.UAT week: a resize drag stretches the block live and turns it translucent", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "反馈块",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const block = () => region.getByTestId("week-block").filter({ hasText: "反馈块" });
  await expect(block()).toContainText("09:00–10:00");
  await expect(block()).not.toHaveClass(/week-block-resizing/);
  const initialBox = (await block().boundingBox())!;
  expect(Math.round(initialBox.height)).toBe(60);
  // The rejected floating hint label from the first design is gone for good.
  await expect(page.getByTestId("week-resize-hint")).toHaveCount(0);

  // Drag the bottom edge +35px: while the pointer is down the block itself
  // stretches to the 30-minute-snapped live end (10:30 → 90px) and renders
  // translucent (the resize-drag treatment).
  const handleBox = (await block().getByTestId("week-block-resize").boundingBox())!;
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + handleBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(handleBox.x + handleBox.width / 2, handleBox.y + 35, { steps: 8 });
  await expect(block()).toHaveClass(/week-block-resizing/);
  const dragBox = (await block().boundingBox())!;
  expect(Math.round(dragBox.height)).toBe(90);
  const dragOpacity = await block().evaluate((el) =>
    parseFloat(getComputedStyle(el).opacity),
  );
  expect(dragOpacity).toBeLessThan(1);

  const persisted = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await persisted;
  await expect(block()).not.toHaveClass(/week-block-resizing/);
  const releasedOpacity = await block().evaluate((el) =>
    parseFloat(getComputedStyle(el).opacity),
  );
  expect(releasedOpacity).toBe(1);
  await expect(block()).toContainText("09:00–10:30");
  const finalBox = (await block().boundingBox())!;
  expect(Math.round(finalBox.height)).toBe(90);
});

test("004.UAT week: today's day column and all-day cell carry the today highlight", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  const today = todayLocal();
  const other = week.find((d) => d !== today)!;
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  await expect(region.locator(`.week-day-col[data-date="${today}"]`)).toHaveClass(
    /week-day-today/,
  );
  await expect(region.locator(`.week-allday-cell[data-date="${today}"]`)).toHaveClass(
    /week-day-today/,
  );
  await expect(region.locator(`.week-day-col[data-date="${other}"]`)).not.toHaveClass(
    /week-day-today/,
  );
  await expect(region.locator(`.week-allday-cell[data-date="${other}"]`)).not.toHaveClass(
    /week-day-today/,
  );
});

test("004.UAT week: dragging a block shows a snapped ghost preview at the landing position", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "预览块",
    kind: "time_block",
    plainDate: week[1]!,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const colOf = (d: string) => region.locator(`.week-day-col[data-date="${d}"]`);
  const block = () => region.getByTestId("week-block").filter({ hasText: "预览块" });

  const blockBox = (await block().boundingBox())!;
  const targetBox = (await colOf(week[3]!).boundingBox())!;
  // Grab 10px below the block's top edge; move +65px (65 min → snaps to +60).
  await page.mouse.move(blockBox.x + blockBox.width / 2, blockBox.y + 10);
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, blockBox.y + 10 + 65, { steps: 12 });

  // Mid-drag: a ghost preview sits in the target column at the snapped landing
  // slot (10:00 → 240px from axis start), block duration tall (60px).
  const preview = colOf(week[3]!).getByTestId("week-drop-preview");
  await expect(preview).toBeVisible();
  const previewBox = (await preview.boundingBox())!;
  expect(Math.round(previewBox.y - targetBox.y)).toBe(240);
  expect(Math.round(previewBox.height)).toBe(60);

  // On drop the ghost disappears and the real block lands at the preview slot.
  const persisted = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await persisted;
  await expect(page.getByTestId("week-drop-preview")).toHaveCount(0);
  await expect(block()).toContainText("10:00–11:00");
  const landedBox = (await block().boundingBox())!;
  const landedColBox = (await colOf(week[3]!).boundingBox())!;
  expect(Math.round(landedBox.y - landedColBox.y)).toBe(240);
});

test("004.UAT week: the drop preview matches the pointer-resolved slot at every step and at release", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "对齐块",
    kind: "time_block",
    plainDate: week[1]!,
    startsAt: "09:00",
    endsAt: "11:00",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const colOf = (d: string) => region.locator(`.week-day-col[data-date="${d}"]`);
  const block = () => region.getByTestId("week-block").filter({ hasText: "对齐块" });

  // Column rects are static during a drag; capture them up front so the test
  // can resolve the pointer's column the same way a release would.
  const cols = new Map<string, { left: number; right: number }>();
  for (const d of week) {
    const b = (await colOf(d).boundingBox())!;
    cols.set(d, { left: b.x, right: b.x + b.width });
  }
  const columnAt = (x: number) =>
    week.find((d) => {
      const c = cols.get(d)!;
      return x >= c.left && x <= c.right;
    }) ?? null;

  const blockBox = (await block().boundingBox())!;
  // Grab the wide block's RIGHT half, 10px below its top edge, so the pointer
  // crosses into the next column while the block's own body still straddles
  // the original one.
  const grabX = blockBox.x + blockBox.width * 0.8;
  const grabY = blockBox.y + 10;
  await page.mouse.move(grabX, grabY);
  await page.mouse.down();
  // Wake the drag: the first move past the 8px activation distance only fires
  // DragStart; the ghost appears from the first DragMove on. Both jiggle
  // points stay inside the original column and on the same snap tick.
  await page.mouse.move(grabX + 10, grabY);
  await page.mouse.move(grabX, grabY);

  const preview = page.getByTestId("week-drop-preview");
  const readGhost = async () => {
    if ((await preview.count()) === 0) return null;
    return preview.evaluate((el) => {
      const col = el.closest(".week-day-col") as HTMLElement;
      const rect = el.getBoundingClientRect();
      const colRect = col.getBoundingClientRect();
      return {
        date: col.dataset.date!,
        startMin: 360 + Math.round(rect.top - colRect.top),
        durationMin: Math.round(rect.height),
      };
    });
  };
  // 09:00 = 540min, PX_PER_MIN = 1, snap 30, clamped to the axis (duration 120).
  const expectedStartMin = (pointerY: number) => {
    const snapped = Math.round((540 + (pointerY - grabY)) / 30) * 30;
    return Math.max(360, Math.min(1440 - 120, snapped));
  };

  // Drag slowly toward the next column's center; at every sampled pointer
  // position the ghost must sit exactly where a release would resolve.
  const target = cols.get(week[2]!)!;
  const targetX = (target.left + target.right) / 2;
  const targetY = grabY + 30;
  const steps = 10;
  let lastGhost: { date: string; startMin: number; durationMin: number } | null = null;
  for (let i = 1; i <= steps; i++) {
    const x = grabX + ((targetX - grabX) * i) / steps;
    const y = grabY + ((targetY - grabY) * i) / steps;
    await page.mouse.move(x, y);
    const expectedCol = columnAt(x);
    if (expectedCol === null) {
      // Pointer in the gap between columns: no drop target, no ghost.
      await expect(preview).toHaveCount(0);
      lastGhost = null;
      continue;
    }
    const expected = {
      date: expectedCol,
      startMin: expectedStartMin(y),
      durationMin: 120,
    };
    await expect
      .poll(() => readGhost(), { message: `ghost at step ${i} (x=${Math.round(x)})` })
      .toEqual(expected);
    lastGhost = await readGhost();
  }

  const persisted = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await persisted;

  // The release lands exactly where the last ghost sat: same day, same slot.
  expect(lastGhost).not.toBeNull();
  const landedDate = await block().evaluate(
    (el) => (el.closest(".week-day-col") as HTMLElement).dataset.date,
  );
  expect(landedDate).toBe(lastGhost!.date);
  const mm = (min: number) =>
    `${String(Math.floor(min / 60)).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
  await expect(block()).toContainText(
    `${mm(lastGhost!.startMin)}–${mm(lastGhost!.startMin + lastGhost!.durationMin)}`,
  );
});

test("004.10b week: body-dragging a late block to the axis bottom lands on 23:00–24:00", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "到底的块",
    kind: "time_block",
    plainDate: today,
    startsAt: "22:30",
    endsAt: "23:30",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const block = () => region.getByTestId("week-block").filter({ hasText: "到底的块" });
  await expect(block()).toContainText("22:30–23:30");
  await page.evaluate(() => {
    const body = document.querySelector(".week-body");
    if (body) body.scrollTop = body.scrollHeight;
  });

  // Drag the block body +90px (past the last valid start): the start clamps to
  // AXIS_END_MIN - duration = 23:00, so the block ends at 24:00. Before 004.10b
  // this produced endsAt=24:00 → API 400 → silent revert.
  const persisted = page.waitForResponse(isMovePut);
  const box = (await block().boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 10 + 90, { steps: 12 });
  await page.mouse.up();
  const response = await persisted;
  expect(response.status()).toBe(200);
  await expect(block()).toContainText("23:00–24:00");

  await page.reload();
  const region2 = await openWeekAgenda(page);
  await expect(
    region2.getByTestId("week-block").filter({ hasText: "到底的块" }),
  ).toContainText("23:00–24:00");
});


test("004.UAT week: all-day chips are draggable to another day's strip and the move persists", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, { title: "全天拖拽", kind: "task", plainDate: week[1]! });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const cellOf = (d: string) => region.locator(`.week-allday-cell[data-date="${d}"]`);
  const chip = () => cellOf(week[1]!).getByTestId("schedule-node").filter({ hasText: "全天拖拽" });
  await expect(chip()).toBeVisible();

  const chipBox = (await chip().boundingBox())!;
  const targetBox = (await cellOf(week[3]!).boundingBox())!;
  await page.mouse.move(chipBox.x + chipBox.width / 2, chipBox.y + chipBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, {
    steps: 8,
  });
  const persisted = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await persisted;

  // The chip lands in the target day's strip and leaves the source day.
  await expect(
    cellOf(week[3]!).getByTestId("schedule-node").filter({ hasText: "全天拖拽" }),
  ).toBeVisible();
  await expect(cellOf(week[1]!).getByTestId("schedule-node")).toHaveCount(0);

  // Canonical: the date move survives a reload.
  await page.reload();
  const region2 = await openWeekAgenda(page);
  await expect(
    region2
      .locator(`.week-allday-cell[data-date="${week[3]!}"]`)
      .getByTestId("schedule-node")
      .filter({ hasText: "全天拖拽" }),
  ).toBeVisible();
});

test("004.UAT week: an all-day chip dragged into another day lands after the chips already there", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  // A then B on day X; C already on day Y.
  await apiCreateNode(page, { title: "甲", kind: "task", plainDate: week[1]! });
  await apiCreateNode(page, { title: "乙", kind: "task", plainDate: week[1]! });
  await apiCreateNode(page, { title: "丙", kind: "task", plainDate: week[3]! });

  // /api/state returns items sorted by item ID (readJsonDirectory sorts
  // filenames), so without arrival ordering the strip order is effectively the
  // ID draw. Make the repro deterministic: the dragged chip's ID must sort
  // BEFORE 丙's, so pre-fix it visibly jumps ahead. Recreation keeps 甲 the
  // newest by updatedAt, so the expected post-fix order is unchanged.
  const idOf = async (title: string): Promise<string> => {
    const res = await page.request.get("/api/state");
    const state = (await res.json()) as { items: Array<{ id: string; title: string }> };
    return state.items.find((item) => item.title === title)!.id;
  };
  for (let attempt = 0; attempt < 8; attempt++) {
    if ((await idOf("甲")) < (await idOf("丙"))) break;
    await page.request.delete(`/api/items/${await idOf("甲")}`);
    await apiCreateNode(page, { title: "甲", kind: "task", plainDate: week[1]! });
  }
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const cellOf = (d: string) => region.locator(`.week-allday-cell[data-date="${d}"]`);
  const titlesOf = (d: string) =>
    cellOf(d).locator('[data-testid="schedule-node"] .node-title').allTextContents();
  await expect(cellOf(week[1]!).getByTestId("schedule-node")).toHaveCount(2);
  await expect(cellOf(week[3]!).getByTestId("schedule-node")).toHaveCount(1);

  // Drag A from day X onto day Y's strip.
  const chipA = cellOf(week[1]!).getByTestId("schedule-node").filter({ hasText: "甲" });
  const chipBox = (await chipA.boundingBox())!;
  const targetBox = (await cellOf(week[3]!).boundingBox())!;
  await page.mouse.move(chipBox.x + chipBox.width / 2, chipBox.y + chipBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, {
    steps: 8,
  });
  const persisted = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await persisted;

  // Arrival order: C was there first, A arrives last. Source day keeps B.
  await expect(cellOf(week[3]!).getByTestId("schedule-node")).toHaveCount(2);
  expect(await titlesOf(week[3]!)).toEqual(["丙", "甲"]);
  expect(await titlesOf(week[1]!)).toEqual(["乙"]);

  // Canonical: the arrival order survives a reload (updatedAt is persisted).
  await page.reload();
  const region2 = await openWeekAgenda(page);
  expect(
    await region2
      .locator(`.week-allday-cell[data-date="${week[3]!}"]`)
      .locator('[data-testid="schedule-node"] .node-title')
      .allTextContents(),
  ).toEqual(["丙", "甲"]);
});

test("004.UAT week: dragging an all-day chip onto the time grid follows the 004.6 kind rules", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, { title: "全天任务", kind: "task", plainDate: week[1]! });
  // A dated time_block without times lives in the strip; the grid drop gives
  // it a snapped start plus the default 60-minute duration.
  await apiCreateNode(page, { title: "未定时段", kind: "time_block", plainDate: week[2]! });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const cellOf = (d: string) => region.locator(`.week-allday-cell[data-date="${d}"]`);
  const colOf = (d: string) => region.locator(`.week-day-col[data-date="${d}"]`);

  // Task chip → grid column: lands date-only in that day's strip (no block).
  const taskChip = cellOf(week[1]!).getByTestId("schedule-node").filter({ hasText: "全天任务" });
  const taskBox = (await taskChip.boundingBox())!;
  const taskColBox = (await colOf(week[3]!).boundingBox())!;
  await page.mouse.move(taskBox.x + taskBox.width / 2, taskBox.y + taskBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(taskColBox.x + taskColBox.width / 2, taskColBox.y + 240, { steps: 8 });
  const taskPersisted = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await taskPersisted;
  await expect(
    cellOf(week[3]!).getByTestId("schedule-node").filter({ hasText: "全天任务" }),
  ).toBeVisible();
  await expect(
    colOf(week[3]!).getByTestId("week-block").filter({ hasText: "全天任务" }),
  ).toHaveCount(0);

  // Untimed time_block chip → grid column at the 10:00 tick: becomes a timed
  // 10:00–11:00 block (same rule as the inbox → week-grid drop).
  const blockChip = cellOf(week[2]!).getByTestId("schedule-node").filter({ hasText: "未定时段" });
  const blockBox = (await blockChip.boundingBox())!;
  const blockColBox = (await colOf(week[4]!).boundingBox())!;
  await page.mouse.move(blockBox.x + blockBox.width / 2, blockBox.y + blockBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(blockColBox.x + blockColBox.width / 2, blockColBox.y + 240, { steps: 8 });
  const blockPersisted = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await blockPersisted;
  await expect(
    colOf(week[4]!).getByTestId("week-block").filter({ hasText: "未定时段" }),
  ).toContainText("10:00–11:00");
  await expect(
    cellOf(week[4]!).getByTestId("schedule-node").filter({ hasText: "未定时段" }),
  ).toHaveCount(0);
});


test("004.UAT week: hovering a day column shows a + fixed at the column's top-right corner", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const col = region.locator(`.week-day-col[data-date="${week[2]!}"]`);
  const plus = col.getByTestId("week-plus");
  await expect(plus).toHaveCount(0);

  // Hover low in the column: the "+" is a fixed corner affordance, it does NOT
  // follow the pointer to the hovered tick.
  const colBox = (await col.boundingBox())!;
  await page.mouse.move(colBox.x + colBox.width / 2, colBox.y + 400);
  await expect(plus).toBeVisible();
  await expect(plus).toHaveText("+");
  const firstBox = (await plus.boundingBox())!;
  expect(firstBox.y - colBox.y).toBeLessThanOrEqual(12);
  expect(colBox.x + colBox.width - (firstBox.x + firstBox.width)).toBeLessThanOrEqual(12);

  // Moving the pointer within the column leaves the "+" exactly where it was.
  await page.mouse.move(colBox.x + colBox.width / 2, colBox.y + 120);
  const secondBox = (await plus.boundingBox())!;
  expect(secondBox.y).toBe(firstBox.y);
  expect(secondBox.x).toBe(firstBox.x);

  // Leaving the column hides the affordance.
  await region.getByRole("button", { name: "今天" }).hover();
  await expect(col.getByTestId("week-plus")).toHaveCount(0);
});


test("004.UAT week: a dragged block keeps its exact size while moving", async ({ page }) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "尺寸块",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const block = () => region.getByTestId("week-block").filter({ hasText: "尺寸块" });
  await expect(block()).toBeVisible();
  const beforeBox = (await block().boundingBox())!;

  // Hold a body drag mid-way: the dragged representation must keep the
  // block's exact width and duration-encoded height (004.UAT R3 item 8).
  await page.mouse.move(beforeBox.x + beforeBox.width / 2, beforeBox.y + 10);
  await page.mouse.down();
  await page.mouse.move(beforeBox.x + beforeBox.width / 2, beforeBox.y + 10 + 65, { steps: 8 });

  const dragged = region.locator(".week-block-dragging");
  await expect(dragged).toBeVisible();
  const dragBox = (await dragged.boundingBox())!;
  expect(Math.abs(dragBox.width - beforeBox.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(dragBox.height - beforeBox.height)).toBeLessThanOrEqual(1);

  await page.mouse.up();
});

test("004.UAT week: the drag overlay matches an all-day chip's size", async ({ page }) => {
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, { title: "全天尺寸", kind: "task", plainDate: week[1]! });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const cellOf = (d: string) => region.locator(`.week-allday-cell[data-date="${d}"]`);
  const chip = cellOf(week[1]!).getByTestId("schedule-node").filter({ hasText: "全天尺寸" });
  await expect(chip).toBeVisible();
  const beforeBox = (await chip.boundingBox())!;
  const targetBox = (await cellOf(week[3]!).boundingBox())!;

  await page.mouse.move(beforeBox.x + beforeBox.width / 2, beforeBox.y + beforeBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + targetBox.height / 2, {
    steps: 6,
  });

  const overlay = page.locator(".node-dragging");
  await expect(overlay).toBeVisible();
  const overlayBox = (await overlay.boundingBox())!;
  expect(Math.abs(overlayBox.width - beforeBox.width)).toBeLessThanOrEqual(1);
  expect(Math.abs(overlayBox.height - beforeBox.height)).toBeLessThanOrEqual(1);

  await page.mouse.up();
});

test("006.4b week: hovering a narrow overlap lane expands the block over its neighbors without reflow", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "重叠甲",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "重叠乙查",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:30",
    endsAt: "10:30",
  });
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const blockA = region.getByTestId("week-block").filter({ hasText: "重叠甲" });
  const blockB = region.getByTestId("week-block").filter({ hasText: "重叠乙查" });
  await expect(blockA).toBeVisible();
  await expect(blockB).toBeVisible();
  const colBox = (await region.locator(`.week-day-col[data-date="${today}"]`).boundingBox())!;
  const beforeA = (await blockA.boundingBox())!;
  const beforeB = (await blockB.boundingBox())!;

  // Two lanes: each block gets a fraction of the column; the long title is clipped.
  expect(beforeB.width).toBeLessThan(colBox.width * 0.75);
  const clippedBefore = await blockB
    .locator(".node-title")
    .evaluate((el) => el.scrollWidth > el.clientWidth + 1);
  expect(clippedBefore).toBe(true);

  // Hover expands the block to the full column width (pure overlay).
  await blockB.hover();
  await expect
    .poll(async () => (await blockB.boundingBox())!.width)
    .toBeGreaterThan(colBox.width * 0.9);
  const zA = await blockA.evaluate((el) => Number(getComputedStyle(el).zIndex) || 0);
  const zB = await blockB.evaluate((el) => Number(getComputedStyle(el).zIndex) || 0);
  expect(zB).toBeGreaterThan(zA);
  // Title fully readable once expanded.
  const clippedAfter = await blockB
    .locator(".node-title")
    .evaluate((el) => el.scrollWidth > el.clientWidth + 1);
  expect(clippedAfter).toBe(false);
  // The neighbor's geometry is untouched (no reflow).
  const afterA = (await blockA.boundingBox())!;
  expect(Math.abs(afterA.x - beforeA.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(afterA.width - beforeA.width)).toBeLessThanOrEqual(1);

  // Unhover restores the lane geometry.
  await region.getByRole("button", { name: "今天" }).hover();
  await expect
    .poll(async () => (await blockB.boundingBox())!.width)
    .toBeLessThan(colBox.width * 0.75);

  // Keyboard focus expands the same way (hover parity for focus).
  await blockB.focus();
  await expect
    .poll(async () => (await blockB.boundingBox())!.width)
    .toBeGreaterThan(colBox.width * 0.9);
});

test("006.UAT R2 week: 3+ overlapping blocks split the column equally, times never wrap, hover expands", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  for (const [title, startsAt, endsAt] of [
    ["三重甲", "09:00", "11:00"],
    ["三重乙", "09:30", "10:30"],
    ["三重丙", "10:00", "12:00"],
  ] as const) {
    await apiCreateNode(page, {
      title,
      kind: "time_block",
      plainDate: today,
      startsAt,
      endsAt,
    });
  }
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const col = region.locator(`.week-day-col[data-date="${today}"]`);
  const colBox = (await col.boundingBox())!;
  const blockOf = (title: string) =>
    col.getByTestId("week-block").filter({ hasText: title });
  const boxOf = async (title: string) => (await blockOf(title).boundingBox())!;

  const boxA = await boxOf("三重甲");
  const boxB = await boxOf("三重乙");
  const boxC = await boxOf("三重丙");

  // R2 revert: equal side-by-side split — every lane is 1/3 of the column
  // (no min-width floor, no stagger, no clamp).
  for (const box of [boxA, boxB, boxC]) {
    expect(Math.abs(box.width - colBox.width / 3)).toBeLessThanOrEqual(2);
  }
  // Lanes sit left to right with disjoint x-ranges: no block covers another.
  expect(Math.abs(boxA.x - colBox.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(boxB.x - (colBox.x + colBox.width / 3))).toBeLessThanOrEqual(2);
  expect(Math.abs(boxC.x - (colBox.x + (colBox.width * 2) / 3))).toBeLessThanOrEqual(2);
  expect(Math.abs(boxC.x + boxC.width - (colBox.x + colBox.width))).toBeLessThanOrEqual(2);

  // The time line stays on one line (10px font ≈ 12px line; a wrap doubles it).
  for (const title of ["三重甲", "三重乙", "三重丙"]) {
    const timeHeight = await blockOf(title)
      .locator(".week-block-time")
      .evaluate((el) => el.getBoundingClientRect().height);
    expect(timeHeight).toBeLessThan(18);
  }

  // 006.4b hover expand still works unchanged: full column width overlay.
  await blockOf("三重丙").hover();
  await expect
    .poll(async () => (await blockOf("三重丙").boundingBox())!.width)
    .toBeGreaterThan(colBox.width * 0.9);
});

test("006.UAT R2 week: a block dragged into an occupied region stays visible and persisted", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  // Two overlapping blocks already occupy 09:00–11:00; a third sits apart.
  await apiCreateNode(page, {
    title: "占位甲",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:30",
  });
  await apiCreateNode(page, {
    title: "占位乙",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:30",
    endsAt: "11:00",
  });
  await apiCreateNode(page, {
    title: "拖入块",
    kind: "time_block",
    plainDate: today,
    startsAt: "12:00",
    endsAt: "13:00",
  });
  const idOf = async (title: string): Promise<string> => {
    const res = await page.request.get("/api/state");
    const state = (await res.json()) as { items: Array<{ id: string; title: string }> };
    return state.items.find((item) => item.title === title)!.id;
  };
  const draggedId = await idOf("拖入块");
  await page.goto("/prototype");

  const region = await openWeekAgenda(page);
  const col = region.locator(`.week-day-col[data-date="${today}"]`);
  const blockOf = (title: string) =>
    col.getByTestId("week-block").filter({ hasText: title });
  await expect(blockOf("拖入块")).toContainText("12:00–13:00");

  // Drag the block body up 155px into the occupied region: 12:00 − 155min
  // snaps to a 09:30 start, overlapping both existing blocks.
  const persisted = page.waitForResponse(isMovePut);
  const box = (await blockOf("拖入块").boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2, box.y + 10 - 155, { steps: 12 });
  await page.mouse.up();
  const response = await persisted;
  expect(response.status()).toBe(200);

  // (a) The dragged block is still rendered in the week column at the new slot.
  await expect(blockOf("拖入块")).toBeVisible();
  await expect(blockOf("拖入块")).toContainText("09:30–10:30");

  // (b) Canonical state still holds the item with the moved range — this
  // distinguishes render-hiding from real data loss.
  const res = await page.request.get("/api/state");
  const state = (await res.json()) as {
    items: Array<{
      id: string;
      title: string;
      plainDate?: string;
      startsAt?: string;
      endsAt?: string;
    }>;
  };
  const item = state.items.find((entry) => entry.id === draggedId);
  expect(item).toMatchObject({
    title: "拖入块",
    plainDate: today,
    startsAt: "09:30",
    endsAt: "10:30",
  });

  // A 4th block lands at 10:30–11:30 via the API, deepening the cluster to
  // three lanes. R1's clamped stagger collapsed lanes onto each other and the
  // lane-ascending z-index let a later lane fully cover an earlier one — the
  // UAT "disappearing block". Equal split keeps every block hit-testable.
  await apiCreateNode(page, {
    title: "占位丙",
    kind: "time_block",
    plainDate: today,
    startsAt: "10:30",
    endsAt: "11:30",
  });
  await page.reload();
  const region2 = await openWeekAgenda(page);
  const col2 = region2.locator(`.week-day-col[data-date="${today}"]`);
  const blockOf2 = (title: string) =>
    col2.getByTestId("week-block").filter({ hasText: title });
  // Park the pointer away from the grid so no hover-expand covers a neighbor.
  await region2.getByRole("button", { name: "今天" }).hover();
  const hitSelf = (title: string) =>
    blockOf2(title).evaluate((el) => {
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return hit !== null && (hit === el || el.contains(hit));
    });
  for (const title of ["占位甲", "占位乙", "占位丙", "拖入块"]) {
    await expect(blockOf2(title)).toBeVisible();
    await expect.poll(() => hitSelf(title)).toBe(true);
  }
  // The dragged block's slot survives the reload too.
  await expect(blockOf2("拖入块")).toContainText("09:30–10:30");
});

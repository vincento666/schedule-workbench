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
  await expect(popover.getByLabel("开始时间")).toHaveValue("14:00");
  await expect(popover.getByLabel("结束时间")).toHaveValue("15:30");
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
  await expect(popover.getByLabel("开始时间")).toHaveValue("08:00");
  await expect(popover.getByLabel("结束时间")).toHaveValue("09:00");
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
  await expect(popover.getByLabel("开始时间")).toHaveValue("23:30");
  await expect(popover.getByLabel("结束时间")).toHaveValue("24:00");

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

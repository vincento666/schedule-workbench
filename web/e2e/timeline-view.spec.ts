import { expect, test, type Page } from "@playwright/test";
import { dragTo, seedFixtures, skipIfNearLocalMidnight } from "./fixtures";

// 006.2 timeline view (week Gantt). Like week-agenda.spec.ts, all dates are
// computed from the real "today" (the harness pins TZ, not the clock) so the
// specs never depend on fixed seed dates.

/** Browser-local calendar day (never toISOString — that is UTC). */
function localISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function todayLocal(): string {
  return localISODate(new Date());
}

/** Monday–Sunday of the current week (local). */
function weekDates(): string[] {
  const d = new Date();
  const day = d.getDay(); // 0 Sun … 6 Sat
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day + (day === 0 ? -6 : 1));
  return Array.from({ length: 7 }, (_, i) => {
    const cell = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return localISODate(cell);
  });
}

function shiftIso(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return localISODate(d);
}

async function apiCreateNode(
  page: Page,
  input: {
    title: string;
    kind: string;
    plainDate?: string;
    startsAt?: string;
    endsAt?: string;
    endsDate?: string;
  },
): Promise<void> {
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", ...input },
  });
  if (!res.ok()) {
    throw new Error(`create node failed: ${await res.text()}`);
  }
}

async function openTimeline(page: Page) {
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await page
    .getByRole("tablist", { name: "日历模式" })
    .getByRole("tab", { name: "时间线", exact: true })
    .click();
  const region = page.getByRole("region", { name: "时间线视图" });
  await expect(region).toBeVisible();
  return region;
}

function bar(page: Page, title: string) {
  return page.getByTestId("timeline-bar").filter({ hasText: title });
}

/** The day cell of `date` inside the row that renders `title`'s bar. */
function dayCell(page: Page, title: string, date: string) {
  return page
    .getByTestId("timeline-row")
    .filter({ hasText: title })
    .locator(`.timeline-day-col[data-date="${date}"]`);
}

const isMovePut = (r: import("@playwright/test").Response) =>
  r.url().includes("/api/items/") && r.request().method() === "PUT";

/** The canonical record of the item titled `title` (007.2 span assertions). */
async function stateItem(
  page: Page,
  title: string,
): Promise<
  { plainDate?: string; endsDate?: string; startsAt?: string; endsAt?: string } | undefined
> {
  const state = (await (await page.request.get("/api/state")).json()) as {
    items: { title: string; plainDate?: string; endsDate?: string; startsAt?: string; endsAt?: string }[];
  };
  return state.items.find((item) => item.title === title);
}

test("006.2 timeline: 时间线 sub-toggle shows the view and persists across reload", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const modeTabs = page.getByRole("tablist", { name: "日历模式" });
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await expect(modeTabs.getByRole("tab", { name: "月" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(modeTabs.getByRole("tab", { name: "周" })).toBeVisible();

  await modeTabs.getByRole("tab", { name: "时间线", exact: true }).click();
  await expect(
    modeTabs.getByRole("tab", { name: "时间线", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  const region = page.getByRole("region", { name: "时间线视图" });
  await expect(region).toBeVisible();
  // The month grid is replaced.
  await expect(page.getByRole("grid", { name: "月日历" })).toHaveCount(0);
  expect(await page.evaluate(() => window.localStorage.getItem("sw.calendarMode"))).toBe(
    "timeline",
  );

  await page.reload();
  await expect(page.getByRole("region", { name: "时间线视图" })).toBeVisible();
  await expect(
    page
      .getByRole("tablist", { name: "日历模式" })
      .getByRole("tab", { name: "时间线", exact: true }),
  ).toHaveAttribute("aria-selected", "true");

  // 周 switches back to the week agenda.
  await page
    .getByRole("tablist", { name: "日历模式" })
    .getByRole("tab", { name: "周" })
    .click();
  await expect(page.getByRole("region", { name: "周议程" })).toBeVisible();
  await expect(page.getByRole("region", { name: "时间线视图" })).toHaveCount(0);
});

test("006.2 timeline: rows are the week's dated items sorted by date then startsAt; inbox excluded", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, { title: "周三晚块", kind: "time_block", plainDate: week[2]!, startsAt: "10:00", endsAt: "11:00" });
  await apiCreateNode(page, { title: "周一任务", kind: "task", plainDate: week[0]! });
  await apiCreateNode(page, { title: "收件箱事项", kind: "task" });
  await apiCreateNode(page, { title: "周三里程碑", kind: "milestone", plainDate: week[2]! });
  await apiCreateNode(page, { title: "周六任务", kind: "task", plainDate: week[5]! });
  await apiCreateNode(page, { title: "周三早块", kind: "time_block", plainDate: week[2]!, startsAt: "09:00", endsAt: "10:00" });
  await apiCreateNode(page, { title: "下周任务", kind: "task", plainDate: shiftIso(week[6]!, 1) });
  await page.goto("/prototype");

  const region = await openTimeline(page);
  expect(await region.locator('[data-testid="timeline-bar"] .node-title').allTextContents()).toEqual([
    "周一任务",
    "周三里程碑",
    "周三早块",
    "周三晚块",
    "周六任务",
  ]);
  // Undated inbox items never appear; neither do items outside the week.
  await expect(bar(page, "收件箱事项")).toHaveCount(0);
  await expect(bar(page, "下周任务")).toHaveCount(0);
});

test("006.2 timeline: a timed block bar is positioned and sized proportionally inside its day cell", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  // 006.UAT R4: proportionality is pinned ABOVE the 56px readable min-width
  // floor — an 06:00–24:00 block is 18/24 of the cell at any e2e viewport.
  await apiCreateNode(page, {
    title: "日间块",
    kind: "time_block",
    plainDate: today,
    startsAt: "06:00",
    endsAt: "24:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const cell = dayCell(page, "日间块", today);
  const cellBox = (await cell.boundingBox())!;
  const barBox = (await bar(page, "日间块").boundingBox())!;
  // 06:00–24:00 of the full 00:00–24:00 day: left 6/24, width 18/24.
  expect((barBox.x - cellBox.x) / cellBox.width).toBeCloseTo(6 / 24, 1);
  expect(barBox.width / cellBox.width).toBeCloseTo(18 / 24, 1);
  // Genuinely above the floor: no min-width/clamp distortion in this pin.
  expect(barBox.width).toBeGreaterThan(56);
});

test("006.UAT R4 timeline: a short timed bar keeps a readable min width and stays inside its day cell", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "凌晨短块",
    kind: "time_block",
    plainDate: today,
    startsAt: "04:00",
    endsAt: "04:30",
  });
  await apiCreateNode(page, {
    title: "深夜短块",
    kind: "time_block",
    plainDate: today,
    startsAt: "22:30",
    endsAt: "23:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);

  // 凌晨短块: 30 min ≈ 1/48 of the cell — the 56px floor kicks in, and the
  // bar starts early enough that the proportional left (4/24) is preserved
  // (the overflow clamp only bites past (cell − 56px) ≈ 1/3 of the cell).
  const morningCell = (await dayCell(page, "凌晨短块", today).boundingBox())!;
  const morningBar = (await bar(page, "凌晨短块").boundingBox())!;
  expect(Math.abs(morningBar.width - 56)).toBeLessThanOrEqual(1); // exactly the floor
  expect((morningBar.x - morningCell.x) / morningCell.width).toBeCloseTo(4 / 24, 1);
  expect(morningBar.x + morningBar.width).toBeLessThanOrEqual(
    morningCell.x + morningCell.width + 1,
  );

  // 深夜短块: proportional left (22.5/24) + floored width would spill past the
  // cell — the overflow guard clamps left so the bar ends flush inside.
  const lateCell = (await dayCell(page, "深夜短块", today).boundingBox())!;
  const lateBar = (await bar(page, "深夜短块").boundingBox())!;
  expect(lateBar.width).toBeGreaterThanOrEqual(55);
  expect(lateBar.x).toBeGreaterThanOrEqual(lateCell.x - 1);
  expect(lateBar.x + lateBar.width).toBeLessThanOrEqual(lateCell.x + lateCell.width + 1);
  expect((lateBar.x - lateCell.x) / lateCell.width).toBeLessThan(22.5 / 24);
});

test("006.UAT R4 timeline: the row label shows HH:mm for timed blocks, M/D for date-level items", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "定时行",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:30",
    endsAt: "10:00",
  });
  await apiCreateNode(page, { title: "日期行", kind: "task", plainDate: today });
  await page.goto("/prototype");
  await openTimeline(page);

  const rowLabelOf = (title: string) =>
    page
      .getByTestId("timeline-row")
      .filter({ hasText: title })
      .locator(".timeline-row-label");
  await expect(rowLabelOf("定时行")).toHaveText("09:30");
  const d = new Date(`${today}T00:00:00`);
  await expect(rowLabelOf("日期行")).toHaveText(`${d.getMonth() + 1}/${d.getDate()}`);
});

test("006.2 timeline: date-level items span the full day cell", async ({ page }) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, { title: "全天任务", kind: "task", plainDate: today });
  await page.goto("/prototype");
  await openTimeline(page);

  const cell = dayCell(page, "全天任务", today);
  const cellBox = (await cell.boundingBox())!;
  const barBox = (await bar(page, "全天任务").boundingBox())!;
  expect(Math.abs(barBox.x - cellBox.x)).toBeLessThan(2);
  expect(Math.abs(barBox.width - cellBox.width)).toBeLessThan(2);
});

test("006.2 timeline: prev/next week navigation changes the visible items; today column highlighted", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  const today = todayLocal();
  await apiCreateNode(page, { title: "本周任务", kind: "task", plainDate: today });
  await apiCreateNode(page, { title: "下周任务", kind: "task", plainDate: shiftIso(week[0]!, 7) });
  await page.goto("/prototype");
  const region = await openTimeline(page);

  // Today highlight: header and day cells carry the shared week-day-today class.
  const todayD = new Date(`${today}T00:00:00`);
  const todayLabel = `${
    ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][todayD.getDay()]
  } ${todayD.getMonth() + 1}/${todayD.getDate()}`;
  await expect(
    region.getByRole("columnheader", { name: todayLabel, exact: true }),
  ).toHaveClass(/week-day-today/);
  await expect(dayCell(page, "本周任务", today)).toHaveClass(/week-day-today/);

  await expect(bar(page, "本周任务")).toBeVisible();
  await expect(bar(page, "下周任务")).toHaveCount(0);

  await region.getByRole("button", { name: "下周" }).click();
  await expect(bar(page, "下周任务")).toBeVisible();
  await expect(bar(page, "本周任务")).toHaveCount(0);
  await expect(
    region.getByRole("columnheader", { name: todayLabel, exact: true }),
  ).toHaveCount(0);

  await region.getByRole("button", { name: "今天" }).click();
  await expect(bar(page, "本周任务")).toBeVisible();

  await region.getByRole("button", { name: "上周" }).click();
  await expect(bar(page, "本周任务")).toHaveCount(0);
  await expect(bar(page, "下周任务")).toHaveCount(0);
  await expect(region.getByText("本周没有已排期的事项")).toBeVisible();
});

test("006.2 timeline: dragging a bar to another day moves it (persisted, undoable)", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  const from = week[1]!;
  const to = week[3]!;
  await apiCreateNode(page, { title: "拖拽节点", kind: "task", plainDate: from });
  await page.goto("/prototype");
  await openTimeline(page);

  const moved = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await bar(page, "拖拽节点").boundingBox())!,
    (await dayCell(page, "拖拽节点", to).boundingBox())!,
  );
  await expect(dayCell(page, "拖拽节点", to).getByTestId("timeline-bar")).toBeVisible();
  await expect(dayCell(page, "拖拽节点", from).getByTestId("timeline-bar")).toHaveCount(0);
  await moved;

  // Ctrl+Z restores the original day (keyboard, not the toolbar button:
  // dnd-kit suppresses document clicks briefly after a drag ends).
  const undoPersisted = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await expect(dayCell(page, "拖拽节点", from).getByTestId("timeline-bar")).toBeVisible();
  await undoPersisted;

  // Drag again; the move is canonical and survives a reload.
  const dragPersisted = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await bar(page, "拖拽节点").boundingBox())!,
    (await dayCell(page, "拖拽节点", to).boundingBox())!,
  );
  await expect(dayCell(page, "拖拽节点", to).getByTestId("timeline-bar")).toBeVisible();
  await dragPersisted;
  await page.reload();
  await openTimeline(page);
  await expect(dayCell(page, "拖拽节点", to).getByTestId("timeline-bar")).toBeVisible();

  // The date move is canonical too.
  const state = (await (await page.request.get("/api/state")).json()) as {
    items: { title: string; plainDate?: string }[];
  };
  expect(state.items.find((item) => item.title === "拖拽节点")?.plainDate).toBe(to);
});

test("006.2 timeline: dragging a timed bar to another day keeps its time range", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  const from = week[0]!;
  const to = week[2]!;
  await apiCreateNode(page, {
    title: "定时拖拽",
    kind: "time_block",
    plainDate: from,
    startsAt: "14:00",
    endsAt: "15:30",
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const moved = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await bar(page, "定时拖拽").boundingBox())!,
    (await dayCell(page, "定时拖拽", to).boundingBox())!,
  );
  await expect(dayCell(page, "定时拖拽", to).getByTestId("timeline-bar")).toBeVisible();
  await moved;

  const state = (await (await page.request.get("/api/state")).json()) as {
    items: { title: string; plainDate?: string; startsAt?: string; endsAt?: string }[];
  };
  const item = state.items.find((entry) => entry.title === "定时拖拽");
  expect(item?.plainDate).toBe(to);
  expect(item?.startsAt).toBe("14:00");
  expect(item?.endsAt).toBe("15:30");
});

test("006.2 timeline: clicking a bar selects it; the inspector shows the item", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, { title: "检查目标", kind: "task", plainDate: today });
  await page.goto("/prototype");
  await openTimeline(page);

  await bar(page, "检查目标").click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  await expect(inspector.getByLabel("标题")).toHaveValue("检查目标");
});

// ── 007.2 multi-day spans ────────────────────────────────────────────────

test("007.2 timeline: an untimed Wed–Fri span renders ONE bar covering exactly 3 day cells", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "周三至周五",
    kind: "task",
    plainDate: week[2]!,
    endsDate: week[4]!,
  });
  await page.goto("/prototype");
  await openTimeline(page);

  await expect(bar(page, "周三至周五")).toHaveCount(1);
  const barBox = (await bar(page, "周三至周五").boundingBox())!;
  const wedCell = (await dayCell(page, "周三至周五", week[2]!).boundingBox())!;
  const friCell = (await dayCell(page, "周三至周五", week[4]!).boundingBox())!;
  // The single bar starts at the Wednesday cell's left edge and ends at the
  // Friday cell's right edge (gaps between covered cells included).
  expect(Math.abs(barBox.x - wedCell.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(barBox.x + barBox.width - (friCell.x + friCell.width))).toBeLessThanOrEqual(2);
  // True start/end inside the week: no squared continuation edges.
  await expect(bar(page, "周三至周五")).not.toHaveClass(/timeline-bar-cont-/);
});

test("007.2 timeline: a timed span clips the first day from startsAt and the last to endsAt", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "定时跨度",
    kind: "task",
    plainDate: week[2]!,
    endsDate: week[4]!,
    startsAt: "12:00",
    endsAt: "18:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const barBox = (await bar(page, "定时跨度").boundingBox())!;
  const wedCell = (await dayCell(page, "定时跨度", week[2]!).boundingBox())!;
  const friCell = (await dayCell(page, "定时跨度", week[4]!).boundingBox())!;
  // First day clipped from 12:00 (mid-cell); last day clipped to 18:00 (3/4).
  expect(Math.abs(barBox.x - (wedCell.x + wedCell.width / 2))).toBeLessThanOrEqual(3);
  expect(
    Math.abs(barBox.x + barBox.width - (friCell.x + (friCell.width * 3) / 4)),
  ).toBeLessThanOrEqual(3);
});

test("007.2 timeline: a span partially outside the week shows only the visible portion (squared continuation ends)", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "上周开始",
    kind: "task",
    plainDate: shiftIso(week[0]!, -2),
    endsDate: week[2]!,
  });
  await apiCreateNode(page, {
    title: "下周结束",
    kind: "task",
    plainDate: week[5]!,
    endsDate: shiftIso(week[6]!, 2),
  });
  await page.goto("/prototype");
  await openTimeline(page);

  // Starts before Monday: visible from the Monday cell edge, left end squared.
  const beforeBar = (await bar(page, "上周开始").boundingBox())!;
  const monCell = (await dayCell(page, "上周开始", week[0]!).boundingBox())!;
  const wedCell = (await dayCell(page, "上周开始", week[2]!).boundingBox())!;
  expect(Math.abs(beforeBar.x - monCell.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(beforeBar.x + beforeBar.width - (wedCell.x + wedCell.width))).toBeLessThanOrEqual(2);
  await expect(bar(page, "上周开始")).toHaveClass(/timeline-bar-cont-before/);

  // Ends after Sunday: visible through the Sunday cell edge, right end squared.
  const afterBar = (await bar(page, "下周结束").boundingBox())!;
  const satCell = (await dayCell(page, "下周结束", week[5]!).boundingBox())!;
  const sunCell = (await dayCell(page, "下周结束", week[6]!).boundingBox())!;
  expect(Math.abs(afterBar.x - satCell.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(afterBar.x + afterBar.width - (sunCell.x + sunCell.width))).toBeLessThanOrEqual(2);
  await expect(bar(page, "下周结束")).toHaveClass(/timeline-bar-cont-after/);
});

test("007.2 timeline: dragging a spanning bar shifts the whole span preserving length (undoable)", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "跨度拖拽",
    kind: "task",
    plainDate: week[2]!,
    endsDate: week[4]!,
  });
  await page.goto("/prototype");
  await openTimeline(page);

  // Drag the bar body so the pointer lands on Friday: the whole Wed–Fri span
  // shifts +2 days to Fri–Sun.
  const moved = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await bar(page, "跨度拖拽").boundingBox())!,
    (await dayCell(page, "跨度拖拽", week[4]!).boundingBox())!,
  );
  await moved;
  let item = await stateItem(page, "跨度拖拽");
  expect(item?.plainDate).toBe(week[4]);
  expect(item?.endsDate).toBe(week[6]);

  // Ctrl+Z restores both dates.
  const undoPersisted = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await undoPersisted;
  item = await stateItem(page, "跨度拖拽");
  expect(item?.plainDate).toBe(week[2]);
  expect(item?.endsDate).toBe(week[4]);

  // The move is canonical: drag again and reload.
  const dragPersisted = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await bar(page, "跨度拖拽").boundingBox())!,
    (await dayCell(page, "跨度拖拽", week[4]!).boundingBox())!,
  );
  await dragPersisted;
  await page.reload();
  await openTimeline(page);
  await expect(bar(page, "跨度拖拽")).toBeVisible();
  item = await stateItem(page, "跨度拖拽");
  expect(item?.plainDate).toBe(week[4]);
  expect(item?.endsDate).toBe(week[6]);
});

test("007.2 timeline: right-edge resize extends a span; shrink to one day clears endsDate (undoable)", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "右缘调整",
    kind: "task",
    plainDate: week[2]!,
    endsDate: week[4]!,
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const handle = bar(page, "右缘调整").getByTestId("timeline-resize-right");
  await expect(handle).toBeVisible();

  // Extend Fri → Sat.
  const extended = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await handle.boundingBox())!,
    (await dayCell(page, "右缘调整", week[5]!).boundingBox())!,
  );
  await extended;
  let item = await stateItem(page, "右缘调整");
  expect(item?.plainDate).toBe(week[2]);
  expect(item?.endsDate).toBe(week[5]);

  // Undo restores Friday.
  const undoPersisted = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await undoPersisted;
  item = await stateItem(page, "右缘调整");
  expect(item?.endsDate).toBe(week[4]);

  // Shrink back to the start day: endsDate clears (single-day again).
  const cleared = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await bar(page, "右缘调整").getByTestId("timeline-resize-right").boundingBox())!,
    (await dayCell(page, "右缘调整", week[2]!).boundingBox())!,
  );
  await cleared;
  item = await stateItem(page, "右缘调整");
  expect(item?.plainDate).toBe(week[2]);
  expect(item?.endsDate).toBeUndefined();
});

test("007.2 timeline: left-edge resize moves the span start (undoable)", async ({ page }) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "左缘调整",
    kind: "task",
    plainDate: week[2]!,
    endsDate: week[4]!,
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const handle = bar(page, "左缘调整").getByTestId("timeline-resize-left");
  await expect(handle).toBeVisible();

  // Move the start Wednesday → Tuesday; the Friday end stays.
  const resized = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await handle.boundingBox())!,
    (await dayCell(page, "左缘调整", week[1]!).boundingBox())!,
  );
  await resized;
  let item = await stateItem(page, "左缘调整");
  expect(item?.plainDate).toBe(week[1]);
  expect(item?.endsDate).toBe(week[4]);

  const undoPersisted = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await undoPersisted;
  item = await stateItem(page, "左缘调整");
  expect(item?.plainDate).toBe(week[2]);
  expect(item?.endsDate).toBe(week[4]);
});

test("007.2 timeline: right-edge resize on a single-day date-level item creates a span", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, { title: "单日扩展", kind: "task", plainDate: week[1]! });
  await page.goto("/prototype");
  await openTimeline(page);

  const handle = bar(page, "单日扩展").getByTestId("timeline-resize-right");
  await expect(handle).toBeVisible();
  const created = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await handle.boundingBox())!,
    (await dayCell(page, "单日扩展", week[3]!).boundingBox())!,
  );
  await created;
  const item = await stateItem(page, "单日扩展");
  expect(item?.plainDate).toBe(week[1]);
  expect(item?.endsDate).toBe(week[3]);
  await expect(bar(page, "单日扩展")).toHaveCount(1);
});

test("007.2 timeline: a time_block bar has no timeline resize handles", async ({ page }) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "块无手柄",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);

  await expect(bar(page, "块无手柄").getByTestId("timeline-resize-left")).toHaveCount(0);
  await expect(bar(page, "块无手柄").getByTestId("timeline-resize-right")).toHaveCount(0);
});

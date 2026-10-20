import { expect, test, type Page } from "@playwright/test";
import { seedFixtures, skipIfNearLocalMidnight } from "./fixtures";

// 008.2: the workspace's `weekStart` is a first-class field
// (`packages/core/src/domain/workspace.ts`) and every view that shows a week
// must agree on which day the week starts. The month grid and the week
// agenda already honoured it; the timeline was the last view that did not —
// `weekDates()` hardcoded `mondayOfWeek(anchor)` and took no week-start
// argument at all.
//
// This spec pins the agreement. It sets the workspace's week start through
// the public import seam (export → mutate → import) — there is deliberately
// no settings UI, so the field is only reachable through a workspace file.
//
// It also carries the sunday counterparts of the 007.2 span-geometry pins
// that live in `timeline-view.spec.ts` under monday: the same three geometry
// cases (untimed multi-cell coverage, the timed first/last-day clip, the
// visible-window clamp with squared continuation ends) and the 56px
// readability floor, measured on the sunday week.

/** Browser-local calendar day (never toISOString — that is UTC). */
function localISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

/** The seven local days of the current week, starting on the given week start. */
function weekDates(weekStart: "monday" | "sunday"): string[] {
  const d = new Date();
  const day = d.getDay(); // 0 Sun … 6 Sat
  const offset = weekStart === "monday" ? (day === 0 ? -6 : 1 - day) : -day;
  const first = new Date(d.getFullYear(), d.getMonth(), d.getDate() + offset);
  return Array.from({ length: 7 }, (_, i) =>
    localISODate(new Date(first.getFullYear(), first.getMonth(), first.getDate() + i)),
  );
}

function shiftIso(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return localISODate(d);
}

/** The "周日 10/18" label shape both week-shaped views use for a column header. */
function headerLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00`);
  const names = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  return `${names[d.getDay()]} ${d.getMonth() + 1}/${d.getDate()}`;
}

/**
 * Set the workspace's week start through the public import seam. Export the
 * workspace, flip the field, import it back — the same path a user has when
 * they bring a workspace file in from elsewhere.
 */
async function setWeekStart(page: Page, weekStart: "monday" | "sunday"): Promise<void> {
  const exported = (await (await page.request.get("/api/export")).json()) as {
    workspace: { weekStart?: string };
    projects: unknown[];
    items: unknown[];
  };
  exported.workspace.weekStart = weekStart;
  const response = await page.request.post("/api/import", { data: exported });
  if (!response.ok()) {
    throw new Error(`import failed: ${await response.text()}`);
  }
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

/** Switch the calendar area to one of its three sub-views (月 / 周 / 时间线). */
async function openCalendarMode(page: Page, mode: "月" | "周" | "时间线") {
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await page
    .getByRole("tablist", { name: "日历模式" })
    .getByRole("tab", { name: mode, exact: true })
    .click();
}

async function openTimeline(page: Page) {
  await openCalendarMode(page, "时间线");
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

/**
 * How many day columns sit to the LEFT of a bar's start edge.
 *
 * This is the week-anchor-sensitive measurement. A bar's left edge landing
 * "on Wednesday" is the same whether the week starts on Monday or Sunday —
 * only the number of columns BEFORE it differs (3 in a sunday week, 2 in a
 * monday week). Asserting the column count is what makes these geometry pins
 * prove the timeline used the sunday week, instead of merely proving a span
 * was drawn.
 */
async function columnsBefore(page: Page, title: string, barLeft: number): Promise<number> {
  const cells = await page
    .getByTestId("timeline-row")
    .filter({ hasText: title })
    .locator(".timeline-day-col")
    .all();
  const boxes = await Promise.all(cells.map((cell) => cell.boundingBox()));
  return boxes.filter((box) => box && box.x + box.width <= barLeft + 1).length;
}

test("008.2 sunday workspace: the month grid, the week agenda and the timeline all start on Sunday", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  await setWeekStart(page, "sunday");
  await page.goto("/prototype");

  const sunday = weekDates("sunday");

  // Month grid: the first cell of the grid is the Sunday on or before the 1st.
  await openCalendarMode(page, "月");
  const month = page.getByRole("region", { name: "月日历" });
  await expect(month).toBeVisible();
  const firstCellDate = await month
    .locator("[role='gridcell'][data-date]")
    .first()
    .getAttribute("data-date");
  expect(firstCellDate).not.toBeNull();
  expect(new Date(`${firstCellDate}T00:00:00Z`).getUTCDay()).toBe(0);

  // Week agenda: the first column is Sunday, the last is Saturday.
  await openCalendarMode(page, "周");
  const week = page.getByRole("region", { name: "周议程" });
  await expect(week).toBeVisible();
  const weekHeaders = week.locator("[role='columnheader']");
  await expect(weekHeaders.first()).toHaveText(headerLabel(sunday[0]!));
  await expect(weekHeaders.last()).toHaveText(headerLabel(sunday[6]!));

  // Timeline: same week, same first day. This is the view that used to
  // ignore `weekStart` and start on Monday.
  const timeline = await openTimeline(page);
  const timelineHeaders = timeline.locator("[role='columnheader']");
  await expect(timelineHeaders.first()).toHaveText(headerLabel(sunday[0]!));
  await expect(timelineHeaders.last()).toHaveText(headerLabel(sunday[6]!));
});

test("008.2 monday workspace: the timeline still starts on Monday (the default path is unchanged)", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  await setWeekStart(page, "monday");
  await page.goto("/prototype");

  const monday = weekDates("monday");
  const timeline = await openTimeline(page);
  const headers = timeline.locator("[role='columnheader']");
  await expect(headers.first()).toHaveText(headerLabel(monday[0]!));
  await expect(headers.last()).toHaveText(headerLabel(monday[6]!));
});

test("008.2 sunday workspace: the 007.2 span geometry holds on the sunday week (3 cells, timed clip, visible window, 56px floor)", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  await setWeekStart(page, "sunday");
  await page.goto("/prototype");

  const sunday = weekDates("sunday");
  // Sunday-start week: [0] Sun, [3] Wed, [5] Fri, [6] Sat.
  await apiCreateNode(page, {
    title: "周三至周五",
    kind: "task",
    plainDate: sunday[3]!,
    endsDate: sunday[5]!,
  });
  await apiCreateNode(page, {
    title: "定时跨度",
    kind: "task",
    plainDate: sunday[3]!,
    endsDate: sunday[5]!,
    startsAt: "12:00",
    endsAt: "18:00",
  });
  await apiCreateNode(page, {
    title: "上周开始",
    kind: "task",
    plainDate: shiftIso(sunday[0]!, -2),
    endsDate: sunday[3]!,
  });
  await apiCreateNode(page, {
    title: "下周结束",
    kind: "task",
    plainDate: sunday[5]!,
    endsDate: shiftIso(sunday[6]!, 2),
  });
  await apiCreateNode(page, {
    title: "凌晨短块",
    kind: "time_block",
    plainDate: sunday[3]!,
    startsAt: "04:00",
    endsAt: "04:30",
  });
  await apiCreateNode(page, {
    title: "深夜短块",
    kind: "time_block",
    plainDate: sunday[3]!,
    startsAt: "22:30",
    endsAt: "23:00",
  });

  await page.reload();
  const timeline = await openTimeline(page);

  // (1) An untimed Wed–Fri span renders ONE bar covering exactly 3 day cells.
  await expect(bar(page, "周三至周五")).toHaveCount(1);
  await expect(dayCell(page, "周三至周五", sunday[3]!)).toHaveCount(1);
  await expect(dayCell(page, "周三至周五", sunday[5]!)).toHaveCount(1);
  const spanBox = (await bar(page, "周三至周五").boundingBox())!;
  const wedCell = (await dayCell(page, "周三至周五", sunday[3]!).boundingBox())!;
  const friCell = (await dayCell(page, "周三至周五", sunday[5]!).boundingBox())!;
  expect(Math.abs(spanBox.x - wedCell.x)).toBeLessThanOrEqual(2);
  expect(
    Math.abs(spanBox.x + spanBox.width - (friCell.x + friCell.width)),
  ).toBeLessThanOrEqual(2);
  await expect(bar(page, "周三至周五")).not.toHaveClass(/timeline-bar-cont-/);
  // The bar starts on the FOURTH column of the week — three columns (Sun,
  // Mon, Tue) precede it. In a monday week the same Wednesday would be the
  // third column, so this is what proves the week itself is sunday-started.
  expect(await columnsBefore(page, "周三至周五", spanBox.x)).toBe(3);

  // (2) A timed span clips the first day from startsAt and the last to endsAt.
  const timedBox = (await bar(page, "定时跨度").boundingBox())!;
  expect(Math.abs(timedBox.x - (wedCell.x + wedCell.width / 2))).toBeLessThanOrEqual(3);
  expect(
    Math.abs(timedBox.x + timedBox.width - (friCell.x + (friCell.width * 3) / 4)),
  ).toBeLessThanOrEqual(3);
  // Same column anchor for the timed bar: three columns precede its start.
  expect(await columnsBefore(page, "定时跨度", timedBox.x)).toBe(3);

  // (3) A span partially outside the week shows only the visible portion, with
  //     squared continuation ends on the clipped side. The cells are asserted
  //     to EXIST first: a missing cell must fail on the count, not on a null
  //     bounding box.
  await expect(dayCell(page, "上周开始", sunday[0]!)).toHaveCount(1);
  await expect(dayCell(page, "下周结束", sunday[6]!)).toHaveCount(1);
  const beforeBox = (await bar(page, "上周开始").boundingBox())!;
  const sunCell = (await dayCell(page, "上周开始", sunday[0]!).boundingBox())!;
  const beforeWedCell = (await dayCell(page, "上周开始", sunday[3]!).boundingBox())!;
  expect(Math.abs(beforeBox.x - sunCell.x)).toBeLessThanOrEqual(2);
  expect(
    Math.abs(beforeBox.x + beforeBox.width - (beforeWedCell.x + beforeWedCell.width)),
  ).toBeLessThanOrEqual(2);
  await expect(bar(page, "上周开始")).toHaveClass(/timeline-bar-cont-before/);
  // Clamped to the FIRST column of the week — nothing precedes it.
  expect(await columnsBefore(page, "上周开始", beforeBox.x)).toBe(0);

  const afterBox = (await bar(page, "下周结束").boundingBox())!;
  const friStartCell = (await dayCell(page, "下周结束", sunday[5]!).boundingBox())!;
  const satCell = (await dayCell(page, "下周结束", sunday[6]!).boundingBox())!;
  expect(Math.abs(afterBox.x - friStartCell.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(afterBox.x + afterBox.width - (satCell.x + satCell.width))).toBeLessThanOrEqual(
    2,
  );
  await expect(bar(page, "下周结束")).toHaveClass(/timeline-bar-cont-after/);
  // Starts on the sixth column (Friday): five columns precede it.
  expect(await columnsBefore(page, "下周结束", afterBox.x)).toBe(5);

  // (4) The 56px readability floor is unchanged on the sunday week: a 30-minute
  //     block is floored to 56px, its proportional left (4/24) is preserved,
  //     and it does not spill past its day cell.
  const morningCell = (await dayCell(page, "凌晨短块", sunday[3]!).boundingBox())!;
  const morningBar = (await bar(page, "凌晨短块").boundingBox())!;
  expect(Math.abs(morningBar.width - 56)).toBeLessThanOrEqual(1); // exactly the floor
  expect((morningBar.x - morningCell.x) / morningCell.width).toBeCloseTo(4 / 24, 1);
  expect(morningBar.x + morningBar.width).toBeLessThanOrEqual(
    morningCell.x + morningCell.width + 1,
  );

  // The late block keeps its proportional left and stays inside the cell.
  const lateCell = (await dayCell(page, "深夜短块", sunday[3]!).boundingBox())!;
  const lateBar = (await bar(page, "深夜短块").boundingBox())!;
  expect(lateBar.width).toBeGreaterThanOrEqual(55);
  expect(lateBar.x).toBeGreaterThanOrEqual(lateCell.x - 1);
  expect(lateBar.x + lateBar.width).toBeLessThanOrEqual(lateCell.x + lateCell.width + 1);
});

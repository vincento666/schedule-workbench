import { expect, test, type Locator, type Page } from "@playwright/test";
import { seedFixtures, skipIfNearLocalMidnight } from "./fixtures";

// 008.4: month-boundary render-edge e2e pins.
//
// 007.3 pinned spanning chips "in every covered day's cell" but deliberately used
// fixed days *inside* the real current month — its own comment says it is
// "immune to month-boundary layouts". So the seam where a month grid's trailing
// and leading out-of-month rows meet the neighbouring month was covered only by
// the `coversDate` unit test. A regression that dropped continuation chips from
// out-of-month cells, or stopped them reappearing after month navigation, would
// not have been caught by any e2e test.
//
// These pins close that seam. They must be seen red before they count: the
// Builder proves it by mutating `coversDate` and re-running.
//
// Every date below is read back out of the rendered grid. The first draft of
// this file derived them arithmetically ("the day after the last day of this
// month"), which is a future failure: `buildCells` only emits whole weeks, so a
// month whose grid happens to end exactly on its last day has no trailing
// out-of-month cell at all. See the comment on `findBoundaryMonth`.

const ISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

async function apiCreateNode(
  page: Page,
  input: { title: string; kind: string; plainDate?: string; endsDate?: string },
): Promise<string> {
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", ...input },
  });
  if (!res.ok()) {
    throw new Error(`create node failed: ${await res.text()}`);
  }
  return ((await res.json()) as { item: { id: string } }).item.id;
}

async function openMonthCalendar(page: Page) {
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  const region = page.getByRole("region", { name: "月日历" });
  await expect(region).toBeVisible();
  return region;
}

/** The span's chip inside one specific day cell of the visible month grid. */
const chipIn = (region: Locator, iso: string, title: string) =>
  region
    .locator(`[role="gridcell"][data-date="${iso}"]`)
    .getByTestId("schedule-node")
    .filter({ hasText: title });

/** The `{year, month1}` currently rendered in the month grid title. */
async function renderedMonth(page: Page): Promise<{ year: number; month1: number }> {
  const text = (await page.locator(".month-title").textContent())?.trim() ?? "";
  const match = /^(\d{4})年(\d{1,2})月$/.exec(text);
  if (!match) {
    throw new Error(`unexpected month title: ${JSON.stringify(text)}`);
  }
  return { year: Number(match[1]), month1: Number(match[2]) };
}

/** Every day cell date in the currently rendered month grid, ascending. */
async function renderedCellDates(page: Page): Promise<string[]> {
  const dates = await page
    .getByRole("region", { name: "月日历" })
    .locator("[role='gridcell'][data-date]")
    .evaluateAll((els) => els.map((el) => el.getAttribute("data-date") ?? ""));
  return dates.filter(Boolean).sort();
}

/** First/last entry of a non-empty list, with a loud failure instead of `undefined`. */
const firstOf = (dates: string[], what: string): string => {
  const value = dates[0];
  if (value === undefined) throw new Error(`expected ${what} to be non-empty`);
  return value;
};

const lastOf = (dates: string[], what: string): string => {
  const value = dates[dates.length - 1];
  if (value === undefined) throw new Error(`expected ${what} to be non-empty`);
  return value;
};

async function clickMonthNav(page: Page, label: "上个月" | "下个月"): Promise<void> {
  const before = await renderedMonth(page);
  await page.getByRole("button", { name: label }).click();
  await expect
    .poll(() => renderedMonth(page), { message: `month grid should move on ${label}` })
    .not.toEqual(before);
}

/**
 * Step the month grid to a specific month by clicking as many times as the
 * distance requires. Needed because the matrix range and the month grid are
 * anchored differently in this harness: the matrix follows the pinned
 * `SCHEDULE_WORKBENCH_TODAY` (2026-07-22) while the month grid follows the real
 * clock. Computing the step count beats counting a fixed number of clicks, and
 * beats "click 上个月 at most N times", which silently throws once the real
 * clock is more than N months past the pinned fixtures.
 */
async function gotoMonth(page: Page, year: number, month1: number): Promise<void> {
  const from = await renderedMonth(page);
  const stepsBack = (from.year - year) * 12 + (from.month1 - month1);
  for (let i = 0; i < Math.abs(stepsBack); i += 1) {
    await clickMonthNav(page, stepsBack > 0 ? "上个月" : "下个月");
  }
  await expect.poll(() => renderedMonth(page)).toEqual({ year, month1 });
}

interface BoundaryMonth {
  anchor: { year: number; month1: number };
  /** Last day of the anchor month: always rendered, and covered by the span. */
  startIso: string;
  /** First trailing out-of-month cell of the anchor grid. */
  spillIso: string;
  /** Last cell of the anchor grid — a next-month date both grids render. */
  farIso: string;
  /** A cell of the next month's grid strictly after `farIso`. */
  afterIso: string;
}

/**
 * Find a month that has BOTH edges this unit needs: its own grid must spill
 * into the next month (so a continuation chip renders in an out-of-month cell),
 * and the next month's grid must lead with this month's tail (so the same chip
 * renders in a leading out-of-month cell after navigation).
 *
 * Neither is guaranteed for an arbitrary month. `buildCells` pads to whole
 * weeks: January 2027 is `lead=4, 5 weeks` (35 cells), so it ends on 2027-01-31
 * with no spill, and February 2027 is `lead=0, 4 weeks`, so its successor has no
 * leading row either. A pin that hard-codes "the 1st of next month" therefore
 * passes today and turns the whole gate red in January 2027 — verified red by
 * freezing the page clock, which is how this scan earned its keep.
 *
 * Cells are contiguous, so within a grid that *does* spill, the day before the
 * first trailing cell is exactly the month's last day, and the day after the
 * anchor grid ends is present in the next month's grid. Both facts are what let
 * the returned dates stay inside cells that exist.
 */
async function findBoundaryMonth(page: Page): Promise<BoundaryMonth> {
  for (let attempt = 0; attempt < 18; attempt += 1) {
    const anchor = await renderedMonth(page);
    const cells = await renderedCellDates(page);
    const endOfMonth = ISO(new Date(anchor.year, anchor.month1, 0));
    const trailing = cells.filter((date) => date > endOfMonth);

    if (trailing.length > 0) {
      await clickMonthNav(page, "下个月");
      const nextCells = await renderedCellDates(page);
      const nextMonthStart = ISO(new Date(anchor.year, anchor.month1 + 1, 1));
      if (nextCells.some((date) => date < nextMonthStart)) {
        const boundary: BoundaryMonth = {
          anchor,
          startIso: endOfMonth,
          spillIso: firstOf(trailing, "trailing out-of-month cells"),
          farIso: lastOf(cells, "anchor grid cells"),
          afterIso: lastOf(nextCells, "next month grid cells"),
        };
        await clickMonthNav(page, "上个月");
        return boundary;
      }
      await clickMonthNav(page, "上个月");
    }
    await clickMonthNav(page, "下个月");
  }
  throw new Error("no month with both a trailing and a leading out-of-month row within 18 months");
}

test("008.4 month boundary: a span crossing into the next month renders in the trailing out-of-month row and again after navigation", async ({
  page,
}) => {
  // The month grid renders whole weeks, so its last row spills into the next
  // month. That spilled cell is the render edge this unit pins.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  await page.goto("/prototype");
  await openMonthCalendar(page);

  const { anchor, startIso, spillIso, farIso, afterIso } = await findBoundaryMonth(page);
  expect(spillIso).not.toBe(startIso);
  expect(afterIso).not.toBe(farIso);

  await apiCreateNode(page, {
    title: "跨月跨度",
    kind: "task",
    plainDate: startIso,
    endsDate: farIso,
  });
  await page.goto("/prototype");
  const region = await openMonthCalendar(page);
  await gotoMonth(page, anchor.year, anchor.month1);

  // Start day renders in the current month.
  await expect(chipIn(region, startIso, "跨月跨度")).toHaveCount(1);
  // The spilling out-of-month cell in the current grid renders the continuation
  // chip. Before this pin nothing asserted on an out-of-month cell at all.
  await expect(chipIn(region, spillIso, "跨月跨度")).toHaveCount(1);

  // Navigate to the next month: the same span is still there, and now also
  // renders in the leading out-of-month row at its start day.
  await clickMonthNav(page, "下个月");
  const next = page.getByRole("region", { name: "月日历" });
  await expect(chipIn(next, spillIso, "跨月跨度")).toHaveCount(1);
  await expect(chipIn(next, farIso, "跨月跨度")).toHaveCount(1);
  // Leading out-of-month cell: the last day of the previous month belongs to
  // the span and must still render once we are looking at the next month.
  await expect(chipIn(next, startIso, "跨月跨度")).toHaveCount(1);
  // A cell past the span end — a real one, taken from the grid just rendered —
  // carries nothing. Asserting on a date that might not exist would pass
  // vacuously.
  await expect(chipIn(next, afterIso, "跨月跨度")).toHaveCount(0);
});

test("008.4 matrix render edge: a span shows on its START day only — never on continuation days", async ({
  page,
}) => {
  // The deliberate matrix/month contrast. Contract pin Q4: "matrix unchanged
  // (first day only)", while month and week repeat a span on every covered day.
  // `nodesFor` matches `n.date === date`; nothing in e2e proved the matrix does
  // NOT repeat, so a future "consistency" refactor swapping it to `coversDate`
  // would silently change documented behavior with no test failing.
  await seedFixtures(page);
  await apiCreateNode(page, {
    title: "矩阵首日",
    kind: "task",
    plainDate: "2026-07-22",
    endsDate: "2026-07-24",
  });
  await page.goto("/prototype");

  const matrix = page.getByRole("grid", { name: "日程矩阵" });
  await expect(matrix).toBeVisible();

  const inMatrix = (iso: string) =>
    matrix
      .locator(`[role="gridcell"][data-date="${iso}"]`)
      .getByTestId("schedule-node")
      .filter({ hasText: "矩阵首日" });

  // Start day renders.
  await expect(inMatrix("2026-07-22")).toHaveCount(1);
  // Continuation days must NOT render in the matrix.
  await expect(inMatrix("2026-07-23")).toHaveCount(0);
  await expect(inMatrix("2026-07-24")).toHaveCount(0);

  // The same span DOES repeat in the month view — proving the two surfaces
  // differ deliberately rather than the month view also being start-day-only.
  const region = await openMonthCalendar(page);
  await gotoMonth(page, 2026, 7);
  for (const iso of ["2026-07-22", "2026-07-23", "2026-07-24"]) {
    await expect(chipIn(region, iso, "矩阵首日")).toHaveCount(1);
  }
});

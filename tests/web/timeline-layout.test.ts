import { expect, test } from "vitest";

import type { FixtureNode } from "../../web/app/fixtures.js";
import {
  barFraction,
  coversDate,
  diffIsoDays,
  isOverdueBefore,
  isSpanning,
  mondayOfWeek,
  rowLabel,
  shiftedSpanEnd,
  spanGeometry,
  timelineRows,
  weekDates,
} from "../../web/app/lib/timeline-layout.js";

function node(overrides: Partial<FixtureNode> & { id: string }): FixtureNode {
  return {
    projectId: "alpha",
    title: overrides.id,
    kind: "task",
    status: "planned",
    date: "2026-07-22",
    ...overrides,
  };
}

const ids = (rows: FixtureNode[]) => rows.map((row) => row.id);

test("mondayOfWeek: any day of the week resolves to that week's Monday", () => {
  // 2026-07-20 is a Monday; 2026-07-26 the Sunday of the same week.
  expect(mondayOfWeek("2026-07-20")).toBe("2026-07-20");
  expect(mondayOfWeek("2026-07-22")).toBe("2026-07-20");
  expect(mondayOfWeek("2026-07-26")).toBe("2026-07-20");
  // Sunday belongs to the week that STARTED the previous Monday.
  expect(mondayOfWeek("2026-07-19")).toBe("2026-07-13");
  // Month and year boundaries stay correct.
  expect(mondayOfWeek("2026-08-01")).toBe("2026-07-27");
  expect(mondayOfWeek("2026-01-01")).toBe("2025-12-29");
});

test("weekDates: Monday–Sunday columns for the week containing the anchor", () => {
  expect(weekDates("2026-07-22")).toEqual([
    "2026-07-20",
    "2026-07-21",
    "2026-07-22",
    "2026-07-23",
    "2026-07-24",
    "2026-07-25",
    "2026-07-26",
  ]);
  // An anchor that is already Monday returns the same week.
  expect(weekDates("2026-07-20")[0]).toBe("2026-07-20");
});

// 008.2: the workspace's `weekStart` is a first-class field, and the timeline
// was the last view that ignored it. The week a column set belongs to is
// decided by the workspace, not by the view.
test("weekDates: a sunday week starts on Sunday and ends on Saturday", () => {
  // 2026-07-22 is a Wednesday. The sunday-start week around it is
  // 2026-07-19 (Sun) … 2026-07-25 (Sat).
  expect(weekDates("2026-07-22", "sunday")).toEqual([
    "2026-07-19",
    "2026-07-20",
    "2026-07-21",
    "2026-07-22",
    "2026-07-23",
    "2026-07-24",
    "2026-07-25",
  ]);
  // An anchor that is already a Sunday starts its own week.
  expect(weekDates("2026-07-19", "sunday")[0]).toBe("2026-07-19");
  // The monday default is unchanged — existing callers keep their columns.
  expect(weekDates("2026-07-22")[0]).toBe("2026-07-20");
});

test("timelineRows: only dated items inside the week, sorted by date then startsAt", () => {
  const week = weekDates("2026-07-22"); // 2026-07-20 … 2026-07-26
  const rows = [
    node({ id: "inbox", date: "" }),
    node({ id: "outside-after", date: "2026-07-27" }),
    node({ id: "outside-before", date: "2026-07-19" }),
    node({ id: "wed-timed-b", date: "2026-07-22", startsAt: "10:00", endsAt: "11:00", kind: "time_block" }),
    node({ id: "sat", date: "2026-07-25" }),
    node({ id: "wed-timed-a", date: "2026-07-22", startsAt: "09:00", endsAt: "10:00", kind: "time_block" }),
    node({ id: "wed-date-level", date: "2026-07-22", kind: "milestone" }),
    node({ id: "mon", date: "2026-07-20" }),
  ];

  expect(ids(timelineRows(rows, week))).toEqual([
    "mon",
    "wed-date-level",
    "wed-timed-a",
    "wed-timed-b",
    "sat",
  ]);
});

test("timelineRows: same date and same startsAt tie-break by id (input-order independent)", () => {
  const week = weekDates("2026-07-22");
  const a = node({ id: "a-same", date: "2026-07-22" });
  const b = node({ id: "b-same", date: "2026-07-22" });
  expect(ids(timelineRows([b, a], week))).toEqual(["a-same", "b-same"]);
  expect(ids(timelineRows([a, b], week))).toEqual(["a-same", "b-same"]);
});

test("barFraction: a timed block occupies its proportional share of the day cell", () => {
  // 09:00–11:00 of a 00:00–24:00 day: left 9/24, width 2/24.
  const bar = barFraction(
    node({ id: "t", kind: "time_block", startsAt: "09:00", endsAt: "11:00" }),
  );
  expect(bar.leftPct).toBeCloseTo(37.5, 5);
  expect(bar.widthPct).toBeCloseTo(100 / 12, 5);
});

test("barFraction: the full 00:00–24:00 range is proportional (no 06:00 clamping)", () => {
  // A block may start before 06:00; the axis is the full day.
  const early = barFraction(
    node({ id: "t", kind: "time_block", startsAt: "04:30", endsAt: "06:30" }),
  );
  expect(early.leftPct).toBeCloseTo((4.5 / 24) * 100, 5);
  expect(early.widthPct).toBeCloseTo((2 / 24) * 100, 5);

  const midnight = barFraction(
    node({ id: "t", kind: "time_block", startsAt: "00:00", endsAt: "01:00" }),
  );
  expect(midnight.leftPct).toBe(0);
  expect(midnight.widthPct).toBeCloseTo(100 / 24, 5);
});

test("barFraction: endsAt 24:00 lands flush on the right edge", () => {
  const bar = barFraction(
    node({ id: "t", kind: "time_block", startsAt: "22:00", endsAt: "24:00" }),
  );
  expect(bar.leftPct).toBeCloseTo((22 / 24) * 100, 5);
  expect(bar.widthPct).toBeCloseTo((2 / 24) * 100, 5);
  expect(bar.leftPct + bar.widthPct).toBeCloseTo(100, 5);

  const fullDay = barFraction(
    node({ id: "t", kind: "time_block", startsAt: "00:00", endsAt: "24:00" }),
  );
  expect(fullDay.leftPct).toBe(0);
  expect(fullDay.widthPct).toBe(100);
});

test("barFraction: date-level items span the full day cell", () => {
  for (const kind of ["milestone", "task"] as const) {
    expect(barFraction(node({ id: "d", kind }))).toEqual({ leftPct: 0, widthPct: 100 });
  }
  // A time_block WITHOUT a full time range is date-level too (same rule as
  // the week agenda's all-day strip).
  expect(barFraction(node({ id: "d", kind: "time_block" }))).toEqual({
    leftPct: 0,
    widthPct: 100,
  });
  expect(
    barFraction(node({ id: "d", kind: "time_block", startsAt: "09:00" })),
  ).toEqual({ leftPct: 0, widthPct: 100 });
  // A non-time_block kind carrying a stray time range stays date-level.
  expect(
    barFraction(node({ id: "d", kind: "task", startsAt: "09:00", endsAt: "10:00" })),
  ).toEqual({ leftPct: 0, widthPct: 100 });
});

test("rowLabel: timed blocks show the start time; date-level items the M/D date", () => {
  // 006.UAT R4: the day column already carries the date, so a timed row
  // labels itself with HH:mm instead of duplicating M/D.
  expect(
    rowLabel(node({ id: "t", kind: "time_block", startsAt: "09:30", endsAt: "10:00" })),
  ).toBe("09:30");
  expect(rowLabel(node({ id: "d", kind: "task" }))).toBe("7/22");
  expect(rowLabel(node({ id: "d", kind: "milestone" }))).toBe("7/22");
  // A time_block without a full range is date-level (the barFraction rule).
  expect(rowLabel(node({ id: "d", kind: "time_block" }))).toBe("7/22");
  expect(rowLabel(node({ id: "d", kind: "time_block", startsAt: "09:00" }))).toBe("7/22");
});

// ── 007.2 multi-day spans ────────────────────────────────────────────────

test("isSpanning: only an endsDate strictly after date makes a span", () => {
  expect(isSpanning(node({ id: "s", endsDate: "2026-07-24" }))).toBe(true);
  expect(isSpanning(node({ id: "d" }))).toBe(false);
  // endsDate == date is a legal single-day value (007.1 schema note), not a span.
  expect(isSpanning(node({ id: "d", endsDate: "2026-07-22" }))).toBe(false);
  expect(isSpanning(node({ id: "d", date: "", endsDate: "2026-07-24" }))).toBe(false);
});

test("timelineRows: a span intersecting the week is included even when its start is outside", () => {
  const week = weekDates("2026-07-22"); // 2026-07-20 … 2026-07-26
  const rows = timelineRows(
    [
      node({ id: "starts-before", date: "2026-07-19", endsDate: "2026-07-22" }),
      node({ id: "ends-after", date: "2026-07-24", endsDate: "2026-07-28" }),
      node({ id: "covers-week", date: "2026-07-18", endsDate: "2026-07-30" }),
      node({ id: "fully-before", date: "2026-07-14", endsDate: "2026-07-16" }),
      node({ id: "fully-after", date: "2026-07-28", endsDate: "2026-07-30" }),
      node({ id: "plain", date: "2026-07-21" }),
    ],
    week,
  );
  // Sort key stays the start date (starts-before < plain < ends-after).
  expect(ids(rows)).toEqual(["covers-week", "starts-before", "plain", "ends-after"]);
});

test("spanGeometry: an untimed Wed–Fri span covers exactly three full day columns", () => {
  const week = weekDates("2026-07-22");
  const geo = spanGeometry(
    node({ id: "s", date: "2026-07-22", endsDate: "2026-07-24" }),
    week,
  );
  expect(geo).toEqual({
    startDay: 2,
    endDay: 5,
    continuesBefore: false,
    continuesAfter: false,
  });
});

test("spanGeometry: a timed span clips the first day from startsAt and the last to endsAt", () => {
  const week = weekDates("2026-07-22");
  const geo = spanGeometry(
    node({
      id: "s",
      date: "2026-07-22",
      endsDate: "2026-07-24",
      startsAt: "12:00",
      endsAt: "18:00",
    }),
    week,
  );
  expect(geo).not.toBeNull();
  expect(geo!.startDay).toBeCloseTo(2.5, 5); // 周三从正午起
  expect(geo!.endDay).toBeCloseTo(4.75, 5); // 周五到 18:00
  expect(geo!.continuesBefore).toBe(false);
  expect(geo!.continuesAfter).toBe(false);
});

test("spanGeometry: spans partially outside the week clamp to the visible window", () => {
  const week = weekDates("2026-07-22");
  // Starts the Sunday before, ends Wednesday: visible Mon 00:00 → Wed 24:00.
  const before = spanGeometry(
    node({ id: "b", date: "2026-07-19", endsDate: "2026-07-22" }),
    week,
  );
  expect(before).toEqual({
    startDay: 0,
    endDay: 3,
    continuesBefore: true,
    continuesAfter: false,
  });
  // A timed start clips nothing when the true first day is not visible.
  const beforeTimed = spanGeometry(
    node({
      id: "b",
      date: "2026-07-19",
      endsDate: "2026-07-22",
      startsAt: "12:00",
      endsAt: "18:00",
    }),
    week,
  );
  expect(beforeTimed!.startDay).toBe(0);
  expect(beforeTimed!.endDay).toBeCloseTo(2.75, 5); // 周三仍按 endsAt 截断

  // Friday → next Tuesday: visible Fri 00:00 → Sun 24:00.
  const after = spanGeometry(
    node({ id: "a", date: "2026-07-24", endsDate: "2026-07-28" }),
    week,
  );
  expect(after).toEqual({
    startDay: 4,
    endDay: 7,
    continuesBefore: false,
    continuesAfter: true,
  });

  // Covering more than the whole week: the full track, both ends squared.
  const whole = spanGeometry(
    node({ id: "w", date: "2026-07-18", endsDate: "2026-07-30" }),
    week,
  );
  expect(whole).toEqual({
    startDay: 0,
    endDay: 7,
    continuesBefore: true,
    continuesAfter: true,
  });
});

test("spanGeometry: non-spans and non-intersecting spans return null", () => {
  const week = weekDates("2026-07-22");
  expect(spanGeometry(node({ id: "d", date: "2026-07-22" }), week)).toBeNull();
  // endsDate == date is single-day (not a span).
  expect(
    spanGeometry(node({ id: "d", date: "2026-07-22", endsDate: "2026-07-22" }), week),
  ).toBeNull();
  expect(
    spanGeometry(node({ id: "x", date: "2026-07-14", endsDate: "2026-07-16" }), week),
  ).toBeNull();
  expect(
    spanGeometry(node({ id: "x", date: "2026-07-28", endsDate: "2026-07-30" }), week),
  ).toBeNull();
});

// ── 008.2 sunday counterparts of the 007.2 span-geometry pins ─────────────
//
// The 007.2 pins above are expressed on the monday week (2026-07-20 …
// 2026-07-26). The same rules must hold on the sunday week (2026-07-19 …
// 2026-07-25): the geometry is measured in day coordinates over the visible
// week, so the same span lands on different column indices — and the visible
// window, the clips and the squared continuation ends must follow.

const SUNDAY_WEEK = ["2026-07-19", "2026-07-20", "2026-07-21", "2026-07-22", "2026-07-23", "2026-07-24", "2026-07-25"];

test("spanGeometry on a sunday week: an untimed Wed–Fri span covers three day columns", () => {
  const week = weekDates("2026-07-22", "sunday");
  expect(week).toEqual(SUNDAY_WEEK);
  // 2026-07-22 is a Wednesday — the THIRD column of the sunday week, not the
  // second. The span covers Wed, Thu, Fri → [3, 6).
  expect(
    spanGeometry(
      node({ id: "s", date: "2026-07-22", endsDate: "2026-07-24" }),
      week,
    ),
  ).toEqual({
    startDay: 3,
    endDay: 6,
    continuesBefore: false,
    continuesAfter: false,
  });
});

test("spanGeometry on a sunday week: a timed span clips the first day from startsAt and the last to endsAt", () => {
  const week = weekDates("2026-07-22", "sunday");
  const geo = spanGeometry(
    node({
      id: "s",
      date: "2026-07-22",
      endsDate: "2026-07-24",
      startsAt: "12:00",
      endsAt: "18:00",
    }),
    week,
  );
  expect(geo).not.toBeNull();
  expect(geo!.startDay).toBeCloseTo(3.5, 5); // 周三从正午起
  expect(geo!.endDay).toBeCloseTo(5.75, 5); // 周五到 18:00
  expect(geo!.continuesBefore).toBe(false);
  expect(geo!.continuesAfter).toBe(false);
});

test("spanGeometry on a sunday week: spans partially outside the week clamp to the visible window", () => {
  const week = weekDates("2026-07-22", "sunday");
  // Starts the Saturday before the sunday week, ends Wednesday: visible
  // Sun 00:00 → Wed 24:00.
  const before = spanGeometry(
    node({ id: "b", date: "2026-07-18", endsDate: "2026-07-22" }),
    week,
  );
  expect(before).toEqual({
    startDay: 0,
    endDay: 4,
    continuesBefore: true,
    continuesAfter: false,
  });
  // A timed start clips nothing when the true first day is not visible.
  const beforeTimed = spanGeometry(
    node({
      id: "b",
      date: "2026-07-18",
      endsDate: "2026-07-22",
      startsAt: "12:00",
      endsAt: "18:00",
    }),
    week,
  );
  expect(beforeTimed!.startDay).toBe(0);
  expect(beforeTimed!.endDay).toBeCloseTo(3.75, 5); // 周三仍按 endsAt 截断

  // Friday → next Monday: visible Fri 00:00 → Sat 24:00 (the sunday week's
  // last day is Saturday).
  const after = spanGeometry(
    node({ id: "a", date: "2026-07-24", endsDate: "2026-07-27" }),
    week,
  );
  expect(after).toEqual({
    startDay: 5,
    endDay: 7,
    continuesBefore: false,
    continuesAfter: true,
  });

  // Covering more than the whole week: the full track, both ends squared.
  const whole = spanGeometry(
    node({ id: "w", date: "2026-07-17", endsDate: "2026-07-26" }),
    week,
  );
  expect(whole).toEqual({
    startDay: 0,
    endDay: 7,
    continuesBefore: true,
    continuesAfter: true,
  });
});

test("spanGeometry on a sunday week: non-spans and non-intersecting spans return null", () => {
  const week = weekDates("2026-07-22", "sunday");
  expect(spanGeometry(node({ id: "d", date: "2026-07-22" }), week)).toBeNull();
  // endsDate == date is single-day (not a span).
  expect(
    spanGeometry(node({ id: "d", date: "2026-07-22", endsDate: "2026-07-22" }), week),
  ).toBeNull();
  // Before the sunday week: the Saturday before is the last day of the
  // previous week, so a span ending there does not intersect.
  expect(
    spanGeometry(node({ id: "x", date: "2026-07-15", endsDate: "2026-07-17" }), week),
  ).toBeNull();
  // After the sunday week: the next Sunday opens the next week.
  expect(
    spanGeometry(node({ id: "x", date: "2026-07-26", endsDate: "2026-07-28" }), week),
  ).toBeNull();
});

test("diffIsoDays: whole-day difference between two ISO dates (UTC day math)", () => {
  expect(diffIsoDays("2026-07-22", "2026-07-22")).toBe(0);
  expect(diffIsoDays("2026-07-22", "2026-07-24")).toBe(2);
  expect(diffIsoDays("2026-07-24", "2026-07-22")).toBe(-2);
  // Month boundary.
  expect(diffIsoDays("2026-07-31", "2026-08-02")).toBe(2);
});

test("rowLabel: a spanning item labels by its start (timed → HH:mm, date-level → M/D)", () => {
  expect(
    rowLabel(
      node({
        id: "s",
        date: "2026-07-22",
        endsDate: "2026-07-24",
        startsAt: "09:30",
        endsAt: "18:00",
      }),
    ),
  ).toBe("09:30");
  expect(rowLabel(node({ id: "s", date: "2026-07-22", endsDate: "2026-07-24" }))).toBe(
    "7/22",
  );
});

test("coversDate: 007.3 month/week repetition — a day inside the span is covered", () => {
  const span = node({ id: "s", date: "2026-07-22", endsDate: "2026-07-24" });
  // First, middle, and last covered day.
  expect(coversDate(span, "2026-07-22")).toBe(true);
  expect(coversDate(span, "2026-07-23")).toBe(true);
  expect(coversDate(span, "2026-07-24")).toBe(true);
  // Adjacent uncovered days.
  expect(coversDate(span, "2026-07-21")).toBe(false);
  expect(coversDate(span, "2026-07-25")).toBe(false);
});

test("coversDate: single-day items cover only their date; undated items cover nothing", () => {
  const single = node({ id: "d", date: "2026-07-22" });
  expect(coversDate(single, "2026-07-22")).toBe(true);
  expect(coversDate(single, "2026-07-23")).toBe(false);
  // endsDate == date is a legal single-day value and stays single-day.
  const sameDay = node({ id: "e", date: "2026-07-22", endsDate: "2026-07-22" });
  expect(coversDate(sameDay, "2026-07-22")).toBe(true);
  expect(coversDate(sameDay, "2026-07-23")).toBe(false);
  // Inbox items never land in a day cell.
  expect(coversDate(node({ id: "i", date: "" }), "2026-07-22")).toBe(false);
});

// ── 007.4 rollover overdue rule ──────────────────────────────────────────

test("isOverdueBefore: single-day items are overdue only when their date is before today", () => {
  const today = "2026-07-22";
  expect(isOverdueBefore(node({ id: "y", date: "2026-07-21" }), today)).toBe(true);
  expect(isOverdueBefore(node({ id: "t", date: "2026-07-22" }), today)).toBe(false);
  expect(isOverdueBefore(node({ id: "f", date: "2026-07-23" }), today)).toBe(false);
});

test("isOverdueBefore: a span is overdue by its end (endsDate ?? date), not its start", () => {
  const today = "2026-07-22";
  // Span ended yesterday → overdue even though it started earlier.
  expect(
    isOverdueBefore(node({ id: "s", date: "2026-07-20", endsDate: "2026-07-21" }), today),
  ).toBe(true);
  // A span whose end is still today or future is NOT overdue.
  expect(
    isOverdueBefore(node({ id: "s", date: "2026-07-20", endsDate: "2026-07-22" }), today),
  ).toBe(false);
  expect(
    isOverdueBefore(node({ id: "s", date: "2026-07-20", endsDate: "2026-07-30" }), today),
  ).toBe(false);
  // endsDate == date is a legal single-day value and behaves like one.
  expect(
    isOverdueBefore(node({ id: "s", date: "2026-07-21", endsDate: "2026-07-21" }), today),
  ).toBe(true);
});

// ── 007-review R3a: shared whole-span shift rule ─────────────────────────

test("shiftedSpanEnd: a span's end shifts by the same delta as the start (length preserved)", () => {
  const span = node({ id: "s", date: "2026-07-22", endsDate: "2026-07-24" });
  expect(shiftedSpanEnd(span, "2026-07-25")).toBe("2026-07-27");
  // Backward shifts and month boundaries use the same UTC day math.
  expect(shiftedSpanEnd(span, "2026-07-20")).toBe("2026-07-22");
  expect(
    shiftedSpanEnd(node({ id: "m", date: "2026-07-30", endsDate: "2026-08-01" }), "2026-08-02"),
  ).toBe("2026-08-04");
});

test("shiftedSpanEnd: single-day and undated items have no span end to shift", () => {
  expect(shiftedSpanEnd(node({ id: "d", date: "2026-07-22" }), "2026-07-25")).toBeUndefined();
  expect(shiftedSpanEnd(node({ id: "i", date: "" }), "2026-07-25")).toBeUndefined();
  // The normalized guard is truthiness, NOT isSpanning: endsDate == date is a
  // legal single-day end and must ride along — leaving it behind on a forward
  // move would 400 (endsDate < plainDate).
  expect(
    shiftedSpanEnd(node({ id: "e", date: "2026-07-22", endsDate: "2026-07-22" }), "2026-07-25"),
  ).toBe("2026-07-25");
});

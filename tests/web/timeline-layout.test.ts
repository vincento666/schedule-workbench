import { expect, test } from "vitest";

import type { FixtureNode } from "../../web/app/fixtures.js";
import {
  axisBar,
  axisInterval,
  barTimeRange,
  coversDate,
  diffIsoDays,
  isOverdueBefore,
  isSpanning,
  minuteInDay,
  minutesToClock,
  shiftedSpanEnd,
  snapToTier,
  timelineAxis,
  timelineDragResult,
  timelineResizeResult,
  timelineRows,
} from "../../web/app/lib/timeline-layout.js";
// 009.1: the week rule moved to `week-start.ts` together with the pins that
// cover it (they now live in tests/web/week-start.test.ts, unchanged). The
// span-geometry pins below still need the week's seven days.
import { weekDates } from "../../web/app/lib/week-start.js";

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

// 011.1 REPLACED the `barFraction` pins (the percent of ONE DAY CELL) and
// the `rowLabel` pins (the 006.UAT R4 "HH:mm / M/D" row label): the timeline
// has ONE axis now, so a bar's extent comes from `axisBar` and the row label
// carries the item's TITLE. The replacements live at the bottom of this file
// ("011.1 axis: …" / "011.1 barTimeRange: …") and serve 011's acceptance 1
// (a bar's width is its duration's share of the week) and acceptance 4 (the
// vertical axis carries no time).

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

// 011.1 REPLACED the `spanGeometry` pins (fractional DAY coordinates over
// the week): the span's visible extent is now read off the wall-clock AXIS,
// with the same clipping semantics. The replacements live at the bottom of
// this file ("011.1 axis: a 23:30 → 00:30 span crosses exactly one day
// boundary" / "… a span starting before the visible week clips to 0 and
// keeps its continuation marker").

test("diffIsoDays: whole-day difference between two ISO dates (UTC day math)", () => {
  expect(diffIsoDays("2026-07-22", "2026-07-22")).toBe(0);
  expect(diffIsoDays("2026-07-22", "2026-07-24")).toBe(2);
  expect(diffIsoDays("2026-07-24", "2026-07-22")).toBe(-2);
  // Month boundary.
  expect(diffIsoDays("2026-07-31", "2026-08-02")).toBe(2);
});

// 011.1 REPLACED the spanning `rowLabel` pin with the same replacement as
// the other row-label pins above (the row label is the item's title).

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

// ── 011.1 the wall-clock axis ─────────────────────────────────────────────
//
// 011.1 replaces the timeline's three old coordinate systems — the percent of
// ONE DAY CELL (`barFraction`), the fractional-day span coordinates
// (`spanGeometry`) and the gutter-aware CSS offsets (`trackOffsetCss` /
// `trackWidthCss`) — with ONE axis: the visible week as a continuous
// wall-clock line whose seven days are equal, adjacent segments.
//
// The pins below serve 011's acceptance 1 ("a bar's width equals its
// duration's share of the week — a 60-minute bar is 1/168 of the axis
// width", whatever day it sits on) and acceptance 2 (the tier is the grid
// AND the zoom, with a constant 8 CSS pixel grid step at every tier).

test("011.1 axis: a 60-minute bar is exactly 1/168 of the week, on any day", () => {
  const week = weekDates("2026-07-22"); // 2026-07-20 … 2026-07-26
  const axis = timelineAxis(week, "30min");
  // The domain: 00:00 on the week's first day → 24:00 on the seventh.
  expect(axis.totalMinutes).toBe(10080);
  expect(axis.week).toEqual(week);
  // The same duration on three different days: the same share of the axis.
  for (const date of [week[0]!, week[3]!, week[6]!]) {
    const bar = axisBar(
      node({ id: "t", kind: "time_block", date, startsAt: "10:00", endsAt: "11:00" }),
      axis,
    )!;
    expect(bar).not.toBeNull();
    expect(bar.widthPx / axis.widthPx).toBeCloseTo(1 / 168, 8);
  }
  // The bar's LEFT is the start instant on the axis — the day moves it, the
  // duration never does.
  const monday = axisBar(
    node({ id: "t", kind: "time_block", date: week[0]!, startsAt: "10:00", endsAt: "11:00" }),
    axis,
  )!;
  const thursday = axisBar(
    node({ id: "t", kind: "time_block", date: week[3]!, startsAt: "10:00", endsAt: "11:00" }),
    axis,
  )!;
  expect(thursday.leftPx - monday.leftPx).toBeCloseTo(3 * axis.dayWidthPx, 6);
});

test("011.1 axis: the tier ladder keeps the grid step at a constant 8 CSS pixels", () => {
  const week = weekDates("2026-07-22");
  // 1h → 8px per hour → the week is 1344px; 30min → 16px/hour → 2688px;
  // 15min → 32px/hour → 5376px.
  expect(timelineAxis(week, "1h").widthPx).toBe(1344);
  expect(timelineAxis(week, "30min").widthPx).toBe(2688);
  expect(timelineAxis(week, "15min").widthPx).toBe(5376);
  // One day is a seventh of the week at every tier.
  for (const tier of ["1h", "30min", "15min"] as const) {
    const axis = timelineAxis(week, tier);
    expect(axis.dayWidthPx).toBeCloseTo(axis.widthPx / 7, 6);
  }
});

test("011.1 axis: a 23:30 → 00:30 span crosses exactly one day boundary", () => {
  const week = weekDates("2026-07-22");
  const axis = timelineAxis(week, "30min");
  const span = node({
    id: "s",
    kind: "task",
    date: week[2]!, // Wednesday
    endsDate: week[3]!, // Thursday
    startsAt: "23:30",
    endsAt: "00:30",
  });
  const interval = axisInterval(span, axis)!;
  expect(interval.startMinutes).toBe(2 * 1440 + 23 * 60 + 30);
  expect(interval.endMinutes).toBe(3 * 1440 + 30);
  // Exactly one day boundary lies between the two instants.
  expect(Math.floor(interval.endMinutes / 1440)).toBe(
    Math.floor(interval.startMinutes / 1440) + 1,
  );
  // And the bar is 60 minutes wide — the span does not jump a day.
  const bar = axisBar(span, axis)!;
  expect(bar.widthPx).toBeCloseTo(axis.pxPerMinute * 60, 6);
  expect(bar.continuesBefore).toBe(false);
  expect(bar.continuesAfter).toBe(false);
});

test("011.1 axis: a date-level item occupies exactly one day segment", () => {
  const week = weekDates("2026-07-22");
  const axis = timelineAxis(week, "30min");
  for (const kind of ["milestone", "task"] as const) {
    const bar = axisBar(node({ id: "d", kind, date: week[3]! }), axis)!;
    expect(bar.leftPx).toBeCloseTo(3 * axis.dayWidthPx, 6);
    expect(bar.widthPx).toBeCloseTo(axis.dayWidthPx, 6);
  }
  // A time_block without a full range is date-level too (the 007.2 rule).
  const halfTimed = axisBar(
    node({ id: "d", kind: "time_block", date: week[3]!, startsAt: "09:00" }),
    axis,
  )!;
  expect(halfTimed.widthPx).toBeCloseTo(axis.dayWidthPx, 6);
});

test("011.1 axis: a span starting before the visible week clips to 0 and keeps its continuation marker", () => {
  const week = weekDates("2026-07-22");
  const axis = timelineAxis(week, "30min");
  const bar = axisBar(
    node({ id: "s", date: "2026-07-18", endsDate: week[2]! }),
    axis,
  )!;
  expect(bar.leftPx).toBe(0);
  expect(bar.continuesBefore).toBe(true);
  expect(bar.continuesAfter).toBe(false);
  // The visible part runs to the Wednesday segment's right edge.
  expect(bar.widthPx).toBeCloseTo(3 * axis.dayWidthPx, 6);

  // A span that also runs past the week's end is clipped on both sides.
  const whole = axisBar(
    node({ id: "w", date: "2026-07-18", endsDate: "2026-07-30" }),
    axis,
  )!;
  expect(whole.leftPx).toBe(0);
  expect(whole.widthPx).toBeCloseTo(axis.widthPx, 6);
  expect(whole.continuesBefore).toBe(true);
  expect(whole.continuesAfter).toBe(true);
});

test("011.1 axis: the same span lands on a different day segment on a sunday week", () => {
  const week = weekDates("2026-07-22", "sunday"); // 2026-07-19 … 2026-07-25
  const axis = timelineAxis(week, "30min");
  // 2026-07-22 is a Wednesday — the FOURTH segment of the sunday week
  // (Sun 07-19 … Sat 07-25), the same column the 007.2 spanGeometry pin
  // pinned as startDay 3.
  const bar = axisBar(node({ id: "s", date: "2026-07-22" }), axis)!;
  expect(bar.leftPx).toBeCloseTo(3 * axis.dayWidthPx, 6);
  expect(bar.widthPx).toBeCloseTo(axis.dayWidthPx, 6);
});

test("011.1 barTimeRange: a timed bar carries its HH:mm–HH:mm range; a date-level item is a full day", () => {
  expect(
    barTimeRange(node({ id: "t", kind: "time_block", startsAt: "09:30", endsAt: "10:00" })),
  ).toBe("09:30–10:00");
  expect(barTimeRange(node({ id: "d", kind: "task" }))).toBe("00:00–24:00");
  // A span keeps its own range — the first day's start, the last day's end.
  expect(
    barTimeRange(
      node({ id: "s", kind: "task", date: "2026-07-22", endsDate: "2026-07-24", startsAt: "12:00", endsAt: "18:00" }),
    ),
  ).toBe("12:00–18:00");
});

test("011.1 axis: an endsAt of 24:00 lands flush on the day's right edge", () => {
  // The successor to the deleted "barFraction: endsAt 24:00 lands flush on the
  // right edge" pin — the Reviewer's F-2 (011.1 trust audit): that pin was
  // dropped together with the API it tested, and "24:00" is a LEGAL `endsAt`
  // (`packages/core/src/wall-clock.ts:12-15`), so the edge must be pinned on
  // the new API rather than left uncovered.
  const week = weekDates("2026-07-22");
  const axis = timelineAxis(week, "30min");
  const lastDay = week[6]!;

  // 22:00 → 24:00 on the week's LAST day: the bar's right edge is the axis's
  // right edge, and its width is its two hours' share of the week.
  const evening = axisBar(
    node({ id: "t", kind: "time_block", date: lastDay, startsAt: "22:00", endsAt: "24:00" }),
    axis,
  )!;
  expect(evening.leftPx + evening.widthPx).toBeCloseTo(axis.widthPx, 6);
  expect(evening.widthPx / axis.widthPx).toBeCloseTo(2 / 168, 8);
  // The day's end is inside the week — the bar does not continue past it.
  expect(evening.continuesAfter).toBe(false);

  // A full-day timed bar (00:00 → 24:00) occupies exactly that day's segment.
  const fullDay = axisBar(
    node({ id: "t", kind: "time_block", date: lastDay, startsAt: "00:00", endsAt: "24:00" }),
    axis,
  )!;
  expect(fullDay.leftPx).toBeCloseTo(6 * axis.dayWidthPx, 6);
  expect(fullDay.widthPx).toBeCloseTo(axis.dayWidthPx, 6);
});

// ── 011.2 the wall-clock drag and the tick-granular resize ──────────────
//
// 011.2 turns the timeline's interaction from DAY-granular to wall-clock:
// the drop target resolves to an INSTANT (a date and a minute on the axis),
// a timed item's start follows the pointer with its duration preserved, and
// an edge resize moves that edge along the wall clock, snapped to the tier.
//
// The pins below serve 011's acceptance 5 (the wall-clock drag), acceptance 6
// (the tick-granular resize) and acceptance 7 (a span still shifts as a
// whole). The pure logic lives in `web/app/lib/timeline-layout.ts` — the axis
// API module 011.1 built — so the interaction is unit-testable without a
// browser.

test("011.2 instant: the pointer's position in a day segment is its minute of the day", () => {
  // One day segment of the 30min tier's axis is 384 CSS pixels wide.
  expect(minuteInDay(0, 0, 384)).toBe(0);
  expect(minuteInDay(192, 0, 384)).toBe(720);
  expect(minuteInDay(384, 0, 384)).toBe(1440);
  // Outside the segment the minute is clamped to the day.
  expect(minuteInDay(-40, 0, 384)).toBe(0);
  expect(minuteInDay(500, 0, 384)).toBe(1440);
  // A segment with no width resolves to the day's start (no division by zero).
  expect(minuteInDay(10, 0, 0)).toBe(0);
});

test("011.2 snap: the tier IS the grid — a minute snaps to the tier's interval", () => {
  // 09:30 on the axis: the 1h tier's grid is the hour, the finer tiers the
  // half hour and the quarter hour (the human's post-acceptance ruling).
  expect(snapToTier(570, "1h")).toBe(600);
  expect(snapToTier(570, "30min")).toBe(570);
  expect(snapToTier(570, "15min")).toBe(570);
  // 09:20: only the 15min tier keeps a quarter-hour grid.
  expect(snapToTier(560, "1h")).toBe(540);
  expect(snapToTier(560, "30min")).toBe(570);
  expect(snapToTier(560, "15min")).toBe(555);
});

test("011.2 clock: minutes map to HH:mm, and the day's end is 24:00", () => {
  expect(minutesToClock(0)).toBe("00:00");
  expect(minutesToClock(90)).toBe("01:30");
  expect(minutesToClock(1440)).toBe("24:00");
});

test("011.2 drag: a timed item's start follows the pointer and the duration rides along", () => {
  const block = node({
    id: "b",
    kind: "time_block",
    date: "2026-07-22",
    startsAt: "09:00",
    endsAt: "10:30",
  });
  const moved = timelineDragResult(block, { date: "2026-07-22", minutes: 11 * 60 }, "30min")!;
  expect(moved.date).toBe("2026-07-22");
  expect(moved.startsAt).toBe("11:00");
  // The 90-minute duration is preserved — the end moves by the same delta.
  expect(moved.endsAt).toBe("12:30");
  // The start snaps to the tier's interval: 11:07 is 11:00 on the 30min tier.
  const snapped = timelineDragResult(block, { date: "2026-07-22", minutes: 11 * 60 + 7 }, "30min")!;
  expect(snapped.startsAt).toBe("11:00");
  expect(snapped.endsAt).toBe("12:30");
  // A different day is a different day — the instant carries its date.
  const otherDay = timelineDragResult(block, { date: "2026-07-23", minutes: 11 * 60 }, "30min")!;
  expect(otherDay.date).toBe("2026-07-23");
  expect(otherDay.startsAt).toBe("11:00");
});

test("011.2 drag: a timed item stays inside its own day", () => {
  const block = node({
    id: "b",
    kind: "time_block",
    date: "2026-07-22",
    startsAt: "23:00",
    endsAt: "23:30",
  });
  // 23:45 snaps past the day's last grid step — the block's own day holds it
  // at 23:30, so the block ends exactly at the day's end.
  const moved = timelineDragResult(block, { date: "2026-07-22", minutes: 23 * 60 + 45 }, "30min")!;
  expect(moved.startsAt).toBe("23:30");
  expect(moved.endsAt).toBe("24:00");
});

test("011.2 drag: a date-level item and a span keep the day-granularity move", () => {
  const task = node({ id: "d", date: "2026-07-22" });
  expect(timelineDragResult(task, { date: "2026-07-23", minutes: 600 }, "30min")).toBeNull();
  // A span shifts as a whole: both endpoints move by the same day delta, so
  // its length in days AND its time of day are preserved. It is not a
  // wall-clock drag.
  const span = node({
    id: "s",
    kind: "task",
    date: "2026-07-22",
    endsDate: "2026-07-24",
    startsAt: "12:00",
    endsAt: "18:00",
  });
  expect(timelineDragResult(span, { date: "2026-07-23", minutes: 600 }, "30min")).toBeNull();
});

test("011.2 resize: an edge drag moves that edge along the wall clock, snapped to the tier", () => {
  const block = node({
    id: "b",
    kind: "time_block",
    date: "2026-07-22",
    startsAt: "09:00",
    endsAt: "10:00",
  });
  // The right edge at 11:10 snaps to 11:00 on the 30min tier.
  const right = timelineResizeResult(block, "right", { date: "2026-07-22", minutes: 11 * 60 + 10 }, "30min")!;
  expect(right.date).toBe("2026-07-22");
  expect(right.startsAt).toBe("09:00");
  expect(right.endsAt).toBe("11:00");
  // The same drop on the 15min tier lands on 11:15.
  const quarter = timelineResizeResult(block, "right", { date: "2026-07-22", minutes: 11 * 60 + 10 }, "15min")!;
  expect(quarter.endsAt).toBe("11:15");
  // The left edge moves the start; the end stays where it was.
  const left = timelineResizeResult(block, "left", { date: "2026-07-22", minutes: 8 * 60 + 40 }, "30min")!;
  expect(left.startsAt).toBe("08:30");
  expect(left.endsAt).toBe("10:00");
});

test("011.2 resize: the minimum duration is one tier interval", () => {
  const block = node({
    id: "b",
    kind: "time_block",
    date: "2026-07-22",
    startsAt: "09:00",
    endsAt: "10:00",
  });
  // The right edge dragged onto the start: the block keeps one 30-minute tick.
  const right = timelineResizeResult(block, "right", { date: "2026-07-22", minutes: 9 * 60 }, "30min")!;
  expect(right.endsAt).toBe("09:30");
  expect(right.startsAt).toBe("09:00");
  // On the 1h tier the tick is an hour: a half-hour block may not be
  // shortened below it.
  const half = node({
    id: "h",
    kind: "time_block",
    date: "2026-07-22",
    startsAt: "09:00",
    endsAt: "09:30",
  });
  const hourly = timelineResizeResult(half, "right", { date: "2026-07-22", minutes: 9 * 60 + 10 }, "1h")!;
  expect(hourly.startsAt).toBe("09:00");
  expect(hourly.endsAt).toBe("10:00");
  // The left edge may not pass the end either.
  const left = timelineResizeResult(block, "left", { date: "2026-07-22", minutes: 23 * 60 }, "30min")!;
  expect(left.startsAt).toBe("09:30");
  expect(left.endsAt).toBe("10:00");
});

test("011.2 resize: a same-day timed block stays inside its own day", () => {
  const block = node({
    id: "b",
    kind: "time_block",
    date: "2026-07-22",
    startsAt: "09:00",
    endsAt: "10:00",
  });
  // The right edge dragged into the NEXT day clamps at the day's end — a
  // `time_block` may not carry `endsDate`.
  const right = timelineResizeResult(block, "right", { date: "2026-07-23", minutes: 9 * 60 }, "30min")!;
  expect(right.date).toBe("2026-07-22");
  expect(right.endsAt).toBe("24:00");
  expect(right.startsAt).toBe("09:00");
  // The left edge dragged into the PREVIOUS day clamps at the day's start.
  const left = timelineResizeResult(block, "left", { date: "2026-07-21", minutes: 9 * 60 }, "30min")!;
  expect(left.date).toBe("2026-07-22");
  expect(left.startsAt).toBe("00:00");
  expect(left.endsAt).toBe("10:00");
});

test("011.2 resize: a timed span's start stays on its first day and its end on its last day", () => {
  const span = node({
    id: "s",
    kind: "task",
    date: "2026-07-22", // Wednesday
    endsDate: "2026-07-24", // Friday
    startsAt: "12:00",
    endsAt: "18:00",
  });
  // The end instant moves along the wall clock: its day becomes the span's
  // LAST day and its time the end time (the model's own anchoring —
  // `startsAt` is the first-day start, `endsAt` the last-day end).
  const right = timelineResizeResult(span, "right", { date: "2026-07-23", minutes: 9 * 60 }, "30min")!;
  expect(right.date).toBe("2026-07-22");
  expect(right.startsAt).toBe("12:00");
  expect(right.endsDate).toBe("2026-07-23");
  expect(right.endsAt).toBe("09:00");
  // The start instant moves too: its day becomes the span's FIRST day.
  const left = timelineResizeResult(span, "left", { date: "2026-07-21", minutes: 9 * 60 }, "30min")!;
  expect(left.date).toBe("2026-07-21");
  expect(left.startsAt).toBe("09:00");
  expect(left.endsDate).toBe("2026-07-24");
  expect(left.endsAt).toBe("18:00");
  // The start may not reach the end's day: the model needs plainDate <
  // endsDate for a timed span.
  const crossing = timelineResizeResult(span, "left", { date: "2026-07-24", minutes: 9 * 60 }, "30min")!;
  expect(crossing.date).toBe("2026-07-23");
  expect(crossing.endsDate).toBe("2026-07-24");
});

test("011.2 resize: a date-level item keeps its day-granularity resize", () => {
  const task = node({ id: "d", date: "2026-07-22" });
  // The right edge creates a span…
  const extended = timelineResizeResult(task, "right", { date: "2026-07-24", minutes: 0 }, "30min")!;
  expect(extended.date).toBe("2026-07-22");
  expect(extended.endsDate).toBe("2026-07-24");
  // …and shrinking back to the start day clears the span end.
  const span = node({ id: "s", date: "2026-07-22", endsDate: "2026-07-24" });
  const shrunk = timelineResizeResult(span, "right", { date: "2026-07-22", minutes: 0 }, "30min")!;
  expect(shrunk.date).toBe("2026-07-22");
  expect(shrunk.endsDate).toBeUndefined();
  // The left edge moves the start and keeps the end.
  const left = timelineResizeResult(span, "left", { date: "2026-07-23", minutes: 0 }, "30min")!;
  expect(left.date).toBe("2026-07-23");
  expect(left.endsDate).toBe("2026-07-24");
});

import { expect, test } from "vitest";

import type { FixtureNode } from "../../web/app/fixtures.js";
import {
  barFraction,
  mondayOfWeek,
  rowLabel,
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

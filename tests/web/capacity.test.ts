import { expect, test } from "vitest";
import { DEFAULT_DAILY_CAPACITY_MINUTES as coreDefault } from "@schedule-workbench/core";

import {
  DEFAULT_DAILY_CAPACITY_MINUTES,
  overCapacityByDate,
  scheduledMinutesByDate,
} from "../../web/app/lib/capacity.js";
import type { FixtureNode } from "../../web/app/fixtures.js";

function node(patch: Partial<FixtureNode>): FixtureNode {
  return {
    id: "n1",
    projectId: "alpha",
    title: "n1",
    kind: "task",
    status: "planned",
    date: "2026-07-22",
    ...patch,
  };
}

test("default capacity is 480 minutes", () => {
  expect(DEFAULT_DAILY_CAPACITY_MINUTES).toBe(480);
});

// 006.4a: the web mirror cannot runtime-import core (dual-import constraint),
// so the 480 default lives in two places — pin them equal so they cannot
// drift silently (005.7-repair time-to-minutes pattern).
test("web fallback matches the core service-layer default", () => {
  expect(DEFAULT_DAILY_CAPACITY_MINUTES).toBe(coreDefault);
});

test("scheduledMinutesByDate sums timed time_blocks per date", () => {
  const nodes = [
    node({ id: "a", kind: "time_block", startsAt: "09:00", endsAt: "10:00" }),
    node({ id: "b", kind: "time_block", startsAt: "10:30", endsAt: "11:00" }),
    node({
      id: "c",
      kind: "time_block",
      date: "2026-07-23",
      startsAt: "14:00",
      endsAt: "16:00",
    }),
  ];
  const sums = scheduledMinutesByDate(nodes);
  expect(sums.get("2026-07-22")).toBe(90);
  expect(sums.get("2026-07-23")).toBe(120);
});

test("date-level items never count (task/milestone, untimed time_block, inbox)", () => {
  const nodes = [
    node({ id: "a", kind: "task" }),
    node({ id: "b", kind: "milestone" }),
    // time_block without a time range is date-level.
    node({ id: "c", kind: "time_block" }),
    // Undated inbox block.
    node({ id: "d", kind: "time_block", date: "", startsAt: "09:00", endsAt: "10:00" }),
  ];
  expect(scheduledMinutesByDate(nodes).size).toBe(0);
});

test("a block ending at 24:00 counts its full length (day boundary is a valid endsAt)", () => {
  // Pins the timeToMinutes mirror's "24:00" → 1440 handling (kept in sync
  // with the canonical one in week-agenda-layout.ts).
  const nodes = [
    node({ id: "a", kind: "time_block", startsAt: "22:00", endsAt: "24:00" }),
  ];
  expect(scheduledMinutesByDate(nodes).get("2026-07-22")).toBe(120);
});

test("blocks with a non-positive range contribute nothing", () => {
  const nodes = [
    node({ id: "a", kind: "time_block", startsAt: "10:00", endsAt: "09:00" }),
  ];
  expect(scheduledMinutesByDate(nodes).size).toBe(0);
});

test("overCapacityByDate warns only when the sum strictly exceeds capacity", () => {
  const nodes = [
    node({ id: "a", kind: "time_block", startsAt: "09:00", endsAt: "10:00" }),
    node({
      id: "b",
      kind: "time_block",
      date: "2026-07-23",
      startsAt: "09:00",
      endsAt: "10:00",
    }),
  ];
  // Exactly at threshold: no warning.
  expect(overCapacityByDate(nodes, 60).size).toBe(0);
  // One minute past: that date warns.
  const over = overCapacityByDate(nodes, 59);
  expect(over.size).toBe(2);
  expect(over.get("2026-07-22")).toBe(60);
});

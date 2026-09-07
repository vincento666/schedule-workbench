import { expect, test } from "vitest";

import { layoutBlocks } from "../../web/app/components/week-agenda-layout.js";
import type { FixtureNode } from "../../web/app/fixtures.js";

function block(id: string, startsAt: string, endsAt: string): FixtureNode {
  return {
    id,
    projectId: "alpha",
    title: id,
    kind: "time_block",
    status: "planned",
    date: "2026-07-22",
    startsAt,
    endsAt,
  };
}

test("equal startsAt: the earlier-ending block takes the left column regardless of input order", () => {
  const long = block("long", "09:00", "11:00");
  const short = block("short", "09:00", "09:30");

  for (const input of [
    [long, short],
    [short, long],
  ]) {
    const layout = layoutBlocks(input);
    expect(layout.get("short")).toEqual({ leftPct: 0, widthPct: 50, lane: 0 });
    expect(layout.get("long")).toEqual({ leftPct: 50, widthPct: 50, lane: 1 });
  }
});

test("identical ranges: the lexicographically smaller node id takes the left column", () => {
  const b = block("b-node", "09:00", "10:00");
  const a = block("a-node", "09:00", "10:00");

  for (const input of [
    [a, b],
    [b, a],
  ]) {
    const layout = layoutBlocks(input);
    expect(layout.get("a-node")).toEqual({ leftPct: 0, widthPct: 50, lane: 0 });
    expect(layout.get("b-node")).toEqual({ leftPct: 50, widthPct: 50, lane: 1 });
  }
});

test("start time still dominates the ordering", () => {
  const later = block("later", "09:30", "09:45");
  const earlier = block("earlier", "09:00", "12:00");

  for (const input of [
    [earlier, later],
    [later, earlier],
  ]) {
    const layout = layoutBlocks(input);
    expect(layout.get("earlier")).toEqual({ leftPct: 0, widthPct: 50, lane: 0 });
    expect(layout.get("later")).toEqual({ leftPct: 50, widthPct: 50, lane: 1 });
  }
});

test("sticky lanes: moving a later-starting block earlier into a tie keeps both blocks' lanes", () => {
  // The exact 004.UAT R4 user repro: aaa starts earlier → lane 0; 上班 starts
  // later → lane 1. Dragging 上班 to 08:00–11:00 makes it sort FIRST (equal
  // start, earlier end), which used to swap the visible lanes.
  const aaa = block("aaa", "08:00", "11:30");
  const work = block("work", "08:30", "11:30");
  const before = layoutBlocks([aaa, work]);
  expect(before.get("aaa")).toEqual({ leftPct: 0, widthPct: 50, lane: 0 });
  expect(before.get("work")).toEqual({ leftPct: 50, widthPct: 50, lane: 1 });

  const moved = block("work", "08:00", "11:00");
  const after = layoutBlocks([aaa, moved], before);
  expect(after.get("aaa")).toEqual({ leftPct: 0, widthPct: 50, lane: 0 });
  expect(after.get("work")).toEqual({ leftPct: 50, widthPct: 50, lane: 1 });
});

test("sticky lanes: a genuine conflict still forces reassignment", () => {
  // Two separate clusters → each block owns lane 0 at full width.
  const x = block("x", "08:00", "09:00");
  const y = block("y", "09:30", "10:30");
  const before = layoutBlocks([x, y]);
  expect(before.get("x")).toEqual({ leftPct: 0, widthPct: 100, lane: 0 });
  expect(before.get("y")).toEqual({ leftPct: 0, widthPct: 100, lane: 0 });

  // Y dragged earlier into X's range: one cluster now. Y's previous lane 0 is
  // occupied at 08:30 (X runs to 09:00), so keeping it would double-book the
  // lane — Y must be reassigned to lane 1.
  const yMoved = block("y", "08:30", "09:30");
  const after = layoutBlocks([x, yMoved], before);
  expect(after.get("x")).toEqual({ leftPct: 0, widthPct: 50, lane: 0 });
  expect(after.get("y")).toEqual({ leftPct: 50, widthPct: 50, lane: 1 });
});

test("006.UAT R1 min lane width: a 3-block cluster floors every lane at 48% with clamped stagger", () => {
  // ≥3 lanes at 100/cols% were unreadably narrow; the new contract keeps each
  // block ≥ MIN_LANE_PCT (48) wide, staggering leftPct by lane and clamping so
  // the right edge never passes 100.
  const a = block("a", "09:00", "11:00");
  const b = block("b", "09:30", "10:30");
  const c = block("c", "10:00", "12:00");

  const layout = layoutBlocks([a, b, c]);
  expect(layout.get("a")).toEqual({ leftPct: 0, widthPct: 48, lane: 0 });
  expect(layout.get("b")).toEqual({ leftPct: (1 / 3) * 100, widthPct: 48, lane: 1 });
  // Lane 2's stagger (66.7%) clamps so its right edge lands exactly on 100.
  expect(layout.get("c")).toEqual({ leftPct: 52, widthPct: 48, lane: 2 });
});

test("006.UAT R1 min lane width: a 5-block cluster keeps the 48% floor, right edges ≤ 100", () => {
  const blocks = [
    block("a", "09:00", "12:00"),
    block("b", "09:30", "12:00"),
    block("c", "10:00", "12:00"),
    block("d", "10:30", "12:00"),
    block("e", "11:00", "12:00"),
  ];

  const layout = layoutBlocks(blocks);
  let prevLeft = -1;
  for (const [index, b] of blocks.entries()) {
    const entry = layout.get(b.id)!;
    expect(entry.widthPct).toBe(48);
    expect(entry.lane).toBe(index);
    // Clamped stagger: no right edge escapes the column, later lanes never
    // start left of an earlier one.
    expect(entry.leftPct + entry.widthPct).toBeLessThanOrEqual(100);
    expect(entry.leftPct).toBeGreaterThanOrEqual(prevLeft);
    prevLeft = entry.leftPct;
  }
});

test("006.UAT R1 sticky lanes: a sticky keep still wins with the min-width floor active", () => {
  // Same shape as the 004.UAT R4 repro but in a 3-lane (48% floor) cluster:
  // ccc sorted to lane 2; dragging it to the earliest start must not move it.
  const aaa = block("aaa", "08:00", "11:30");
  const work = block("work", "08:30", "11:30");
  const ccc = block("ccc", "09:00", "10:00");
  const before = layoutBlocks([aaa, work, ccc]);
  expect(before.get("ccc")).toEqual({ leftPct: 52, widthPct: 48, lane: 2 });

  const moved = block("ccc", "08:00", "10:00");
  const after = layoutBlocks([aaa, work, moved], before);
  expect(after.get("aaa")).toEqual({ leftPct: 0, widthPct: 48, lane: 0 });
  expect(after.get("work")).toEqual({ leftPct: (1 / 3) * 100, widthPct: 48, lane: 1 });
  expect(after.get("ccc")).toEqual({ leftPct: 52, widthPct: 48, lane: 2 });
});

test("006.UAT R1 compaction: empty lanes are removed BEFORE the min-width percentage math", () => {
  // p/q/r share a start → lanes 0/1/2 by end time. When p leaves the cluster,
  // q and r keep lanes 1 and 2, leaving lane 0 empty; compaction runs first,
  // so the pair splits 50/50 instead of taking the 3-lane 48% floor.
  const p = block("p", "08:00", "08:30");
  const q = block("q", "08:00", "09:30");
  const r = block("r", "08:00", "10:00");
  const before = layoutBlocks([p, q, r]);

  const pMoved = block("p", "12:00", "13:00");
  const after = layoutBlocks([pMoved, q, r], before);
  expect(after.get("q")).toEqual({ leftPct: 0, widthPct: 50, lane: 0 });
  expect(after.get("r")).toEqual({ leftPct: 50, widthPct: 50, lane: 1 });
  expect(after.get("p")).toEqual({ leftPct: 0, widthPct: 100, lane: 0 });
});

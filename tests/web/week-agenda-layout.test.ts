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
    expect(layout.get("short")).toEqual({ leftPct: 0, widthPct: 50 });
    expect(layout.get("long")).toEqual({ leftPct: 50, widthPct: 50 });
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
    expect(layout.get("a-node")).toEqual({ leftPct: 0, widthPct: 50 });
    expect(layout.get("b-node")).toEqual({ leftPct: 50, widthPct: 50 });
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
    expect(layout.get("earlier")).toEqual({ leftPct: 0, widthPct: 50 });
    expect(layout.get("later")).toEqual({ leftPct: 50, widthPct: 50 });
  }
});

test("sticky lanes: moving a later-starting block earlier into a tie keeps both blocks' lanes", () => {
  // The exact 004.UAT R4 user repro: aaa starts earlier → lane 0; 上班 starts
  // later → lane 1. Dragging 上班 to 08:00–11:00 makes it sort FIRST (equal
  // start, earlier end), which used to swap the visible lanes.
  const aaa = block("aaa", "08:00", "11:30");
  const work = block("work", "08:30", "11:30");
  const before = layoutBlocks([aaa, work]);
  expect(before.get("aaa")).toEqual({ leftPct: 0, widthPct: 50 });
  expect(before.get("work")).toEqual({ leftPct: 50, widthPct: 50 });

  const moved = block("work", "08:00", "11:00");
  const after = layoutBlocks([aaa, moved], before);
  expect(after.get("aaa")).toEqual({ leftPct: 0, widthPct: 50 });
  expect(after.get("work")).toEqual({ leftPct: 50, widthPct: 50 });
});

test("sticky lanes: a genuine conflict still forces reassignment", () => {
  // Two separate clusters → each block owns lane 0 at full width.
  const x = block("x", "08:00", "09:00");
  const y = block("y", "09:30", "10:30");
  const before = layoutBlocks([x, y]);
  expect(before.get("x")).toEqual({ leftPct: 0, widthPct: 100 });
  expect(before.get("y")).toEqual({ leftPct: 0, widthPct: 100 });

  // Y dragged earlier into X's range: one cluster now. Y's previous lane 0 is
  // occupied at 08:30 (X runs to 09:00), so keeping it would double-book the
  // lane — Y must be reassigned to lane 1.
  const yMoved = block("y", "08:30", "09:30");
  const after = layoutBlocks([x, yMoved], before);
  expect(after.get("x")).toEqual({ leftPct: 0, widthPct: 50 });
  expect(after.get("y")).toEqual({ leftPct: 50, widthPct: 50 });
});

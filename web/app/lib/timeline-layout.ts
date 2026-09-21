import type { FixtureNode } from "../fixtures.js";

/**
 * 006.2 timeline view (week Gantt): pure layout logic. The component keeps
 * only UI state (the week anchor); week-of computation, row selection/sort,
 * and bar fraction math live here so they stay unit-testable
 * (tests/web/timeline-layout.test.ts).
 *
 * This module is imported by the root vitest suite (NodeNext resolution) and
 * by the Next app (bundler resolution): like table-view.ts/capacity.ts it must
 * stay free of runtime relative imports (type-only is fine).
 */

export const DAY_MINUTES = 24 * 60;

/** Local calendar day of a Date, YYYY-MM-DD (never toISOString — that is UTC). */
export function localISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

/** Shift an ISO day by whole days (plain dates — the day math stays UTC). */
export function shiftIsoDay(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Monday (ISO) of the week containing `iso` (YYYY-MM-DD). UTC day math. */
export function mondayOfWeek(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  const day = d.getUTCDay(); // 0 Sun … 6 Sat
  return shiftIsoDay(iso, -(day === 0 ? 6 : day - 1));
}

/** The seven ISO dates Monday–Sunday of the week containing the anchor. */
export function weekDates(anchorIso: string): string[] {
  const monday = mondayOfWeek(anchorIso);
  return Array.from({ length: 7 }, (_, i) => shiftIsoDay(monday, i));
}

/**
 * The week's rows: dated items whose plainDate falls inside `week`, sorted by
 * date → startsAt (date-level first within a day), ties by id so the output
 * never depends on input order. Undated (inbox) items are excluded.
 */
export function timelineRows(nodes: FixtureNode[], week: string[]): FixtureNode[] {
  const inWeek = new Set(week);
  return nodes
    .filter((node) => node.date && inWeek.has(node.date))
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      const aStart = a.startsAt ?? "";
      const bStart = b.startsAt ?? "";
      if (aStart !== bStart) return aStart < bStart ? -1 : 1;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });
}

export interface BarFraction {
  leftPct: number;
  widthPct: number;
}

/** 行标签(006.UAT R4):定时块显示开始时间 HH:mm(日期已由所在日列表达),日期级事项保留 M/D。 */
export function rowLabel(node: FixtureNode): string {
  if (isTimed(node)) return node.startsAt!;
  const d = new Date(`${node.date}T00:00:00Z`);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
}

/** Wall-clock HH:mm → minutes since 00:00 ("24:00" → 1440, a valid endsAt). */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

/** A bar is timed only for a time_block with a full range (week-agenda rule). */
function isTimed(node: FixtureNode): boolean {
  return node.kind === "time_block" && Boolean(node.startsAt && node.endsAt);
}

/**
 * Bar geometry inside its day cell. A timed block occupies the proportional
 * share of the full 00:00–24:00 day (a block may start before 06:00 — no
 * axis clamping); date-level items span the whole cell.
 */
export function barFraction(node: FixtureNode): BarFraction {
  if (!isTimed(node)) return { leftPct: 0, widthPct: 100 };
  const start = timeToMinutes(node.startsAt!);
  const end = timeToMinutes(node.endsAt!);
  return {
    leftPct: (start / DAY_MINUTES) * 100,
    widthPct: (Math.max(0, end - start) / DAY_MINUTES) * 100,
  };
}

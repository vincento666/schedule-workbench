import type { FixtureNode } from "../fixtures.js";

/**
 * Pure day math and span rules shared by the calendar surfaces: the 006.2
 * timeline layout (rows, bar geometry), the 007.3 covered-day repetition
 * (month/week), the 007.4 span-aware overdue rule (rollover), and the
 * whole-span shift rule used by every drag/move seam. The components keep
 * only UI state so this logic stays unit-testable
 * (tests/web/timeline-layout.test.ts).
 *
 * 009.1: the WEEK rule (which day a week starts, and the matrix's 28-day
 * window) moved to `week-start.ts`, so the `"monday" | "sunday"` type has one
 * source instead of four and the API route can compute the matrix range
 * without duplicating the day math.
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

/** Whole-day difference from `from` to `to` (UTC day math, like shiftIsoDay). */
export function diffIsoDays(from: string, to: string): number {
  const a = new Date(`${from}T00:00:00Z`).getTime();
  const b = new Date(`${to}T00:00:00Z`).getTime();
  return Math.round((b - a) / 86_400_000);
}

/** 007.2: a node spans multiple days only when endsDate is strictly after date. */
export function isSpanning(node: FixtureNode): boolean {
  return Boolean(node.date && node.endsDate && node.endsDate > node.date);
}

/**
 * 007-review R3a: the ONE whole-span shift rule. Moving a span's start to
 * `targetDate` shifts endsDate by the same day delta so the length is
 * preserved; items with no end (single-day without endsDate, undated) return
 * undefined — the caller leaves/clears the end itself. The guard is "an end
 * is carried" (truthiness), NOT isSpanning: endsDate == date is a legal
 * single-day end, and leaving it behind on a forward move would 400
 * (endsDate < plainDate). This normalizes the call sites that previously
 * mixed truthiness with a strict `endsDate > date`.
 */
export function shiftedSpanEnd(node: FixtureNode, targetDate: string): string | undefined {
  if (!node.date || !node.endsDate) return undefined;
  return shiftIsoDay(node.endsDate, diffIsoDays(node.date, targetDate));
}

/**
 * 007.3 覆盖日判定(月/周视图的逐日重复渲染):单日在当日、跨天在段内每一天
 * 均为 true;无日期(收件箱)事项不覆盖任何天。
 */
export function coversDate(node: FixtureNode, iso: string): boolean {
  return Boolean(node.date) && node.date <= iso && iso <= (node.endsDate ?? node.date);
}

/**
 * 007.4 过期判定(滚动对话框):以段的结束日为准 —— (endsDate ?? date) < today
 * 才过期;结束日仍是今天或未来的跨天段不算过期。单日行为不变。
 */
export function isOverdueBefore(
  span: { date: string; endsDate?: string | undefined },
  today: string,
): boolean {
  return (span.endsDate ?? span.date) < today;
}

/**
 * The week's rows: dated items whose span (date … endsDate ?? date) intersects
 * `week`, sorted by date → startsAt (date-level first within a day), ties by
 * id so the output never depends on input order. Undated (inbox) items are
 * excluded. (007.2: a span starting before Monday still renders its visible
 * portion, so intersection — not containment — decides inclusion.)
 */
export function timelineRows(nodes: FixtureNode[], week: string[]): FixtureNode[] {
  const first = week[0]!;
  const last = week[6]!;
  return nodes
    .filter((node) => node.date && node.date <= last && (node.endsDate ?? node.date) >= first)
    .sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      const aStart = a.startsAt ?? "";
      const bStart = b.startsAt ?? "";
      if (aStart !== bStart) return aStart < bStart ? -1 : 1;
      return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
    });
}

// ── 011.1 the wall-clock axis ─────────────────────────────────────────────
//
// 011.1 replaces the timeline's three old coordinate systems — the percent of
// ONE DAY CELL (`barFraction`), the fractional-day span coordinates
// (`spanGeometry`) and the gutter-aware CSS offsets (`trackOffsetCss` /
// `trackWidthCss`) — with ONE axis and ONE placement rule.
//
// The axis is the visible week as a continuous wall-clock line: 00:00 on the
// week's first day → 24:00 on the seventh (10080 minutes). The seven days are
// its equal, adjacent segments (the 4px gutter is gone), so a bar's width is
// exactly its duration's share of the week — a 60-minute bar is 1/168 of the
// axis, whatever day it sits on.

/**
 * 011.1: the axis tiers. The tier is the drag/resize snapping grid AND the
 * zoom, with one invariant: the grid step is a CONSTANT 8 CSS pixels at every
 * tier, so the scale doubles per tier — 1h → 8px/hour → a 1344px week,
 * 30min → 16px/hour → 2688px, 15min → 32px/hour → 5376px.
 */
export type TimelineTier = "1h" | "30min" | "15min";

/** The tiers, coarsest first. */
export const TIMELINE_TIERS: readonly TimelineTier[] = ["1h", "30min", "15min"];

/** The default tier (the human's decision, 2026-10-22). */
export const TIMELINE_DEFAULT_TIER: TimelineTier = "30min";

/** The grid step in CSS pixels — the same at every tier. */
export const TIMELINE_GRID_STEP_PX = 8;

/** The tier's length in minutes. */
export function tierMinutes(tier: TimelineTier): number {
  return tier === "1h" ? 60 : tier === "30min" ? 30 : 15;
}

/** CSS pixels per hour at the tier: 8 × (60 / tierMinutes) → 8 / 16 / 32. */
export function tierPxPerHour(tier: TimelineTier): number {
  return (TIMELINE_GRID_STEP_PX * 60) / tierMinutes(tier);
}

/**
 * 011.1: the axis over the visible week. Its width IS the week at the
 * current tier; the seven day segments are a seventh of it each.
 */
export interface TimelineAxis {
  /** The visible week's seven ISO dates, in axis order. */
  readonly week: readonly string[];
  /** The axis domain in minutes (7 × 1440 = 10080). */
  readonly totalMinutes: number;
  /** CSS pixels per minute at the tier. */
  readonly pxPerMinute: number;
  /** The axis's full width in CSS pixels (the whole week). */
  readonly widthPx: number;
  /** One day segment's width in CSS pixels (a seventh of the axis). */
  readonly dayWidthPx: number;
}

/** 011.1: build the axis for a visible week at a tier. */
export function timelineAxis(week: readonly string[], tier: TimelineTier): TimelineAxis {
  const pxPerMinute = tierPxPerHour(tier) / 60;
  const totalMinutes = 7 * DAY_MINUTES;
  return {
    week,
    totalMinutes,
    pxPerMinute,
    widthPx: totalMinutes * pxPerMinute,
    dayWidthPx: DAY_MINUTES * pxPerMinute,
  };
}

/** The item's wall-clock instants on the axis, in minutes from its origin. */
export interface AxisInterval {
  readonly startMinutes: number;
  readonly endMinutes: number;
}

/** A bar's extent on the axis, in CSS pixels from the axis's left edge. */
export interface AxisBar {
  /** The bar's left edge — its start instant on the axis. */
  readonly leftPx: number;
  /** The bar's width — its duration's share of the axis. */
  readonly widthPx: number;
  /** The bar's true start is before the visible week (a squared left end). */
  readonly continuesBefore: boolean;
  /** The bar's true end is after the visible week (a squared right end). */
  readonly continuesAfter: boolean;
}

/** The day index of `date` on the axis (0 = the first day; outside = < 0 / > 6). */
export function axisDayIndex(date: string, axis: TimelineAxis): number {
  return diffIsoDays(axis.week[0]!, date);
}

/**
 * 011.1: a bar carries a time range when it has BOTH ends. The model lets a
 * `time_block` carry times on a single day and a task/milestone carry them on
 * a span, so this ONE rule covers both — the old code had two (the kind-based
 * `isTimed` for single-day bars, the presence-based rule for spans).
 */
function carriesTimeRange(node: FixtureNode): boolean {
  return Boolean(node.startsAt && node.endsAt);
}

/**
 * 011.1: the item's instants on the axis. A date-level item is a full-day
 * band (00:00 → 24:00 of its date); a timed item starts at its `startsAt` and
 * ends at its `endsAt` ("24:00" is the day's end — a legal `endsAt`).
 */
export function axisInterval(node: FixtureNode, axis: TimelineAxis): AxisInterval | null {
  if (!node.date) return null;
  const timed = carriesTimeRange(node);
  const startMinutes =
    axisDayIndex(node.date, axis) * DAY_MINUTES + (timed ? timeToMinutes(node.startsAt!) : 0);
  const endDate = node.endsDate ?? node.date;
  const endMinutes =
    axisDayIndex(endDate, axis) * DAY_MINUTES + (timed ? timeToMinutes(node.endsAt!) : DAY_MINUTES);
  return { startMinutes, endMinutes };
}

/**
 * 011.1: ONE placement rule for every bar — single-day timed, date-level and
 * spanning alike. A bar's extent is [start instant, end instant) mapped
 * linearly onto the axis, so its width is exactly its duration's share of the
 * week, and it is clipped to the visible week.
 */
export function axisBar(node: FixtureNode, axis: TimelineAxis): AxisBar | null {
  const interval = axisInterval(node, axis);
  if (!interval) return null;
  const left = Math.max(0, Math.min(interval.startMinutes, axis.totalMinutes));
  const right = Math.max(0, Math.min(interval.endMinutes, axis.totalMinutes));
  return {
    leftPx: left * axis.pxPerMinute,
    widthPx: (right - left) * axis.pxPerMinute,
    continuesBefore: interval.startMinutes < 0,
    continuesAfter: interval.endMinutes > axis.totalMinutes,
  };
}

/**
 * 011.1: the bar's time range, for its accessible name and its tooltip. A
 * date-level item has no times of its own — it occupies the whole day, so
 * its range is the full band it spans.
 */
export function barTimeRange(node: FixtureNode): string {
  if (!carriesTimeRange(node)) return "00:00–24:00";
  return `${node.startsAt}–${node.endsAt}`;
}

/** Wall-clock HH:mm → minutes since 00:00 ("24:00" → 1440, a valid endsAt). */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

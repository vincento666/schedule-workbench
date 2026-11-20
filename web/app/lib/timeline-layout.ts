import type { FixtureNode } from "../fixtures.js";
import { decodeTimelineRank } from "@schedule-workbench/core/timeline-rank";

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
 *
 * 011.4: the order is USER-CONTROLLED once the user has rearranged the week.
 * A rank (the item's optional `timelineRank`) orders the rows of the week it
 * was made in; the items that carry no rank for THIS week keep the derived
 * order among themselves and follow the ranked ones. A week nobody rearranged
 * keeps exactly today's behavior — the derived order, byte for byte.
 */
export function timelineRows(nodes: FixtureNode[], week: string[]): FixtureNode[] {
  const first = week[0]!;
  const last = week[6]!;
  return nodes
    .filter((node) => node.date && node.date <= last && (node.endsDate ?? node.date) >= first)
    .sort((a, b) => compareTimelineRows(a, b, first));
}

/**
 * 011.4: the derived order — `date → startsAt → id`. It is the order of a
 * week nobody rearranged, and the order the UN-RANKED items of a rearranged
 * week keep among themselves.
 */
function derivedTimelineOrder(a: FixtureNode, b: FixtureNode): number {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1;
  const aStart = a.startsAt ?? "";
  const bStart = b.startsAt ?? "";
  if (aStart !== bStart) return aStart < bStart ? -1 : 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * 011.4: the row's position inside `week`, or null when the item carries no
 * rank FOR THAT WEEK. A rank names the week it was made in: an item that
 * changed week by another route keeps its stored rank but is UN-RANKED in its
 * new week — a rank is never silently carried into a week it does not
 * describe.
 */
export function timelineRankOf(node: FixtureNode, week: string): number | null {
  const rank = decodeTimelineRank(node.timelineRank);
  if (!rank || rank.week !== week) return null;
  return rank.position;
}

/**
 * 011.4: the row comparison — the rank first (the ranked rows keep the
 * user's order), the derived order for everything else.
 */
function compareTimelineRows(a: FixtureNode, b: FixtureNode, week: string): number {
  const aRank = timelineRankOf(a, week);
  const bRank = timelineRankOf(b, week);
  if (aRank !== null && bRank !== null) return aRank - bRank;
  if (aRank !== null) return -1;
  if (bRank !== null) return 1;
  return derivedTimelineOrder(a, b);
}

/**
 * 011.4: the vertical displacement (CSS pixels) that makes a drag's VERTICAL
 * component active — the row the block would land in.
 *
 * 8 px is the Contract Gate's decision (2026-10-26), and it is the one number
 * the app already uses: dnd-kit activates a drag only on a movement strictly
 * greater than 8 px, and the timeline's grid step `TIMELINE_GRID_STEP_PX` is 8
 * at every tier. A displacement of EXACTLY 8 px therefore does NOT reorder;
 * more than 8 px does.
 */
export const TIMELINE_REORDER_THRESHOLD_PX = 8;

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

// ── 011.2 the wall-clock drag and the tick-granular resize ──────────────
//
// 011.1 gave the timeline ONE wall-clock axis. 011.2 lets the user EDIT on
// that axis: the drop target resolves to an INSTANT (a date and a minute),
// a timed item's start follows the pointer with its duration preserved, and
// an edge resize moves that edge along the wall clock, snapped to the tier.
//
// The rules that make this safe are the MODEL's own (packages/core/src/
// domain/item.ts):
//   - a `time_block` may not carry `endsDate`, and a same-day range requires
//     `endsAt` after `startsAt` → a same-day timed item stays inside its day;
//   - a timed multi-day span anchors `startsAt` to its FIRST day and
//     `endsAt` to its LAST day (the model's own comment) → a timed span's
//     start stays on its first day and its end on its last day.
//
// A DATE-LEVEL item keeps the day-granularity drag and resize (007.2): it
// gains no time of day, and a span shifts as a whole — both endpoints move by
// the same wall-clock delta, so its length in days AND its time of day are
// preserved.

/**
 * 011.2: a wall-clock instant on the axis — the date it falls on and the
 * minute since that date's 00:00.
 */
export interface TimelineInstant {
  readonly date: string;
  readonly minutes: number;
}

/**
 * 011.2: where an item sits on the axis after a drag or a resize — its
 * COMPLETE new placement (the date, the span end and the time range), so the
 * same value can drive the preview, the commit and the undo.
 */
export interface TimelinePlacement {
  readonly date: string;
  readonly endsDate?: string | undefined;
  readonly startsAt?: string | undefined;
  readonly endsAt?: string | undefined;
}

/**
 * 011.2: the minute of the day a pointer resolves to inside ONE day segment
 * of the axis. The seven days are equal, adjacent segments, so the pointer's
 * position in a segment is its position in that day.
 */
export function minuteInDay(pointerX: number, dayLeftPx: number, dayWidthPx: number): number {
  if (dayWidthPx <= 0) return 0;
  const ratio = (pointerX - dayLeftPx) / dayWidthPx;
  return Math.max(0, Math.min(DAY_MINUTES, Math.round(ratio * DAY_MINUTES)));
}

/**
 * 011.2: the tier IS the grid. A minute count snaps to the tier's own
 * interval: at the 1h tier to a whole hour, at the 30min tier to a half hour,
 * at the 15min tier to a quarter hour (the human's post-acceptance ruling,
 * 2026-10-23). The two readings coincide by construction — the tier's
 * interval is exactly the constant 8 CSS pixel grid step at that tier.
 */
export function snapToTier(minutes: number, tier: TimelineTier): number {
  const step = tierMinutes(tier);
  return Math.round(minutes / step) * step;
}

/** 011.2: minutes → HH:mm. 1440 is the day's end ("24:00"), a legal endsAt. */
export function minutesToClock(minutes: number): string {
  const clamped = Math.max(0, Math.min(DAY_MINUTES, Math.round(minutes)));
  return `${String(Math.floor(clamped / 60)).padStart(2, "0")}:${String(clamped % 60).padStart(2, "0")}`;
}

/** 011.2: an item that carries a wall-clock time range. */
export function isTimedItem(node: FixtureNode): boolean {
  return Boolean(node.startsAt && node.endsAt);
}

/** The item's time range in minutes, or null when it carries no times. */
function timeRangeMinutes(node: FixtureNode): { start: number; end: number } | null {
  if (!node.startsAt || !node.endsAt) return null;
  return { start: timeToMinutes(node.startsAt), end: timeToMinutes(node.endsAt) };
}

/** True when the placement says exactly what the item already says. */
function samePlacement(node: FixtureNode, next: TimelinePlacement): boolean {
  return (
    next.date === node.date &&
    (next.endsDate ?? undefined) === node.endsDate &&
    (next.startsAt ?? undefined) === node.startsAt &&
    (next.endsAt ?? undefined) === node.endsAt
  );
}

/**
 * 011.2: the WALL-CLOCK drag — a timed item's start instant follows the
 * pointer, snapped to the tier, and its DURATION rides along (the end moves
 * by the same delta). The item stays inside its own day: a `time_block` may
 * not carry `endsDate`, so its end may not pass 24:00.
 *
 * A SPAN is not dragged this way: it shifts as a whole, both endpoints moving
 * by the same day delta (007.2), so its length in days and its time of day
 * are preserved. A date-level item keeps the day-granularity move for the
 * same reason. Both return null here, and the caller keeps its own path.
 */
export function timelineDragResult(
  node: FixtureNode,
  instant: TimelineInstant,
  tier: TimelineTier,
): TimelinePlacement | null {
  const range = timeRangeMinutes(node);
  if (!node.date || !range) return null;
  if (node.endsDate) return null; // a span shifts as a whole
  const step = tierMinutes(tier);
  const duration = range.end - range.start;
  if (duration <= 0) return null;
  // The latest start that still fits the block inside its own day.
  const latestStart = Math.floor((DAY_MINUTES - duration) / step) * step;
  const start = Math.max(0, Math.min(snapToTier(instant.minutes, tier), latestStart));
  return {
    date: instant.date,
    startsAt: minutesToClock(start),
    endsAt: minutesToClock(start + duration),
  };
}

/**
 * 011.3: the LANDING — where a whole-bar drag would drop the item if the
 * pointer were released now. ONE resolution for the ghost and the commit: a
 * same-day timed item's start follows the pointer on the wall clock, snapped
 * to the tier (`timelineDragResult` — the drop's own function), and a
 * multi-day timed span shifts as a WHOLE, so only its DAY moves while its own
 * time of day and its length in days stay. A DATE-LEVEL item has NO landing:
 * it moves by whole days and gains no time of day, so it gets no timed
 * landing ghost.
 */
export interface TimelineLanding {
  /** The landing day. */
  readonly date: string;
  /** The landing span end — a span shifts as a whole (007.2). */
  readonly endsDate?: string | undefined;
  /** The landing start time — the span's OWN for a multi-day span. */
  readonly startsAt: string;
  /** The landing end time — the span's OWN for a multi-day span. */
  readonly endsAt: string;
}

/**
 * 011.3: the landing of a whole-bar drag. The ghost's placement comes from
 * here, and the drop's placement comes from the SAME two functions
 * (`timelineDragResult` for a same-day timed item, `shiftedSpanEnd` for a
 * span) — so the preview and the commit cannot drift.
 */
export function timelineLanding(
  node: FixtureNode,
  instant: TimelineInstant,
  tier: TimelineTier,
): TimelineLanding | null {
  if (!node.date || !isTimedItem(node)) return null;
  // A same-day timed item: the wall-clock result the drop commits (011.2).
  const placement = timelineDragResult(node, instant, tier);
  if (placement?.startsAt && placement.endsAt) {
    return {
      date: placement.date,
      startsAt: placement.startsAt,
      endsAt: placement.endsAt,
    };
  }
  // A multi-day timed span shifts as a WHOLE (007.2): the landing DAY moves,
  // the span keeps its own time of day and its length in days — so its ghost
  // must never imply that its time of day moves.
  if (node.endsDate) {
    return {
      date: instant.date,
      endsDate: shiftedSpanEnd(node, instant.date),
      startsAt: node.startsAt!,
      endsAt: node.endsAt!,
    };
  }
  return null;
}

/**
 * 011.2: the resize — ONE result for the preview and the drop ("the preview
 * is the commit"). A timed item's edge moves along the wall clock, snapped to
 * the tier; a date-level item keeps the day-granularity resize (007.2).
 */
export function timelineResizeResult(
  node: FixtureNode,
  side: "left" | "right",
  instant: TimelineInstant,
  tier: TimelineTier,
): TimelinePlacement | null {
  if (!node.date) return null;
  const range = timeRangeMinutes(node);
  if (!range) return dayResizeResult(node, side, instant.date);
  return timedResizeResult(node, side, instant, tier, range);
}

/**
 * 007.2 (unchanged by 011.2): a DATE-LEVEL item's resize is day-granular —
 * the right edge creates a span and clears it again at one day, the left edge
 * moves the start and keeps the end.
 */
function dayResizeResult(
  node: FixtureNode,
  side: "left" | "right",
  targetDay: string,
): TimelinePlacement | null {
  if (side === "right") {
    const next: TimelinePlacement =
      targetDay <= node.date
        ? { date: node.date, startsAt: node.startsAt, endsAt: node.endsAt }
        : { date: node.date, endsDate: targetDay, startsAt: node.startsAt, endsAt: node.endsAt };
    return samePlacement(node, next) ? null : next;
  }
  const end = node.endsDate ?? node.date;
  const next: TimelinePlacement =
    targetDay >= end
      ? { date: end, startsAt: node.startsAt, endsAt: node.endsAt }
      : { date: targetDay, endsDate: end, startsAt: node.startsAt, endsAt: node.endsAt };
  return samePlacement(node, next) ? null : next;
}

/**
 * 011.2: the TICK-GRANULAR resize of a timed item. The dragged edge moves
 * along the wall clock, snapped to the tier, with a minimum duration of one
 * tier interval and the model's own bounds:
 *   - a same-day timed item stays inside its own day;
 *   - a timed span anchors its start on its first day and its end on its
 *     last day, and the model needs `plainDate < endsDate` for a timed span.
 */
function timedResizeResult(
  node: FixtureNode,
  side: "left" | "right",
  instant: TimelineInstant,
  tier: TimelineTier,
  range: { start: number; end: number },
): TimelinePlacement | null {
  const step = tierMinutes(tier);
  const snapped = snapToTier(instant.minutes, tier);
  // The target's offset from the item's own day, in minutes.
  const target = diffIsoDays(node.date, instant.date) * DAY_MINUTES + snapped;
  // The end's own day: a timed span ends on its last day, a same-day item on
  // its own day.
  const endDate = node.endsDate ?? node.date;
  const endDayOffset = diffIsoDays(node.date, endDate);
  const endAbs = endDayOffset * DAY_MINUTES + range.end;
  const startAbs = range.start; // the start is on the item's first day

  if (side === "right") {
    if (endDayOffset === 0) {
      // A same-day timed item stays inside its own day: the end may reach
      // 24:00, and the one-tick minimum keeps it after the start.
      const end = Math.max(startAbs + step, Math.min(DAY_MINUTES, target));
      const next: TimelinePlacement = {
        date: node.date,
        startsAt: minutesToClock(range.start),
        endsAt: minutesToClock(end),
      };
      return samePlacement(node, next) ? null : next;
    }
    // A timed span: the end instant moves along the wall clock. Its day
    // becomes the span's LAST day and its time the end time. The end may not
    // come within one tick of the start, and it must stay on a later day than
    // the start (the model needs `plainDate < endsDate`).
    const minEnd = Math.max(startAbs + step, DAY_MINUTES);
    if (target >= minEnd) {
      const next: TimelinePlacement = {
        date: node.date,
        endsDate: instant.date,
        startsAt: node.startsAt,
        endsAt: minutesToClock(snapped),
      };
      return samePlacement(node, next) ? null : next;
    }
    const dayOffset = Math.floor(minEnd / DAY_MINUTES);
    const next: TimelinePlacement = {
      date: node.date,
      endsDate: shiftIsoDay(node.date, dayOffset),
      startsAt: node.startsAt,
      endsAt: minutesToClock(minEnd - dayOffset * DAY_MINUTES),
    };
    return samePlacement(node, next) ? null : next;
  }

  // The left edge.
  if (endDayOffset === 0) {
    // A same-day timed item stays inside its own day.
    const start = Math.max(0, Math.min(range.end - step, target));
    const next: TimelinePlacement = {
      date: node.date,
      startsAt: minutesToClock(start),
      endsAt: minutesToClock(range.end),
    };
    return samePlacement(node, next) ? null : next;
  }
  // A timed span: the start instant moves along the wall clock. Its day
  // becomes the span's FIRST day, and the model needs that day to stay
  // before the end's day; the one-tick minimum keeps the start before the
  // end.
  const maxStart = Math.min(endAbs - step, (endDayOffset - 1) * DAY_MINUTES + (DAY_MINUTES - 1));
  const clamped = Math.min(target, maxStart);
  const dayOffset = Math.floor(clamped / DAY_MINUTES);
  // The minute stays on the tier's grid.
  const minute = Math.floor((clamped - dayOffset * DAY_MINUTES) / step) * step;
  const next: TimelinePlacement = {
    date: shiftIsoDay(node.date, dayOffset),
    endsDate: node.endsDate,
    startsAt: minutesToClock(minute),
    endsAt: node.endsAt,
  };
  return samePlacement(node, next) ? null : next;
}

import type { FixtureNode } from "../fixtures.js";

/**
 * Pure day math and span rules shared by the calendar surfaces: the 006.2
 * timeline layout (rows, bar geometry), the 007.3 covered-day repetition
 * (month/week), the 007.4 span-aware overdue rule (rollover), and the
 * whole-span shift rule used by every drag/move seam. The components keep
 * only UI state so this logic stays unit-testable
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

/** Monday (ISO) of the week containing `iso` (YYYY-MM-DD). UTC day math. */
export function mondayOfWeek(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  const day = d.getUTCDay(); // 0 Sun … 6 Sat
  return shiftIsoDay(iso, -(day === 0 ? 6 : day - 1));
}

/**
 * 008.2: the workspace's week start. `weekStart` is a first-class field of
 * the workspace (`packages/core/src/domain/workspace.ts`), and every view
 * that shows a week must agree on which day the week starts.
 */
export type WeekStart = "monday" | "sunday";

/**
 * The first day of the week containing `iso`, honouring the workspace's week
 * start. Monday start → that week's Monday; Sunday start → that week's
 * Sunday (a Sunday is therefore the FIRST day of its own week, not the last).
 */
export function startOfWeek(iso: string, weekStart: WeekStart = "monday"): string {
  if (weekStart === "monday") return mondayOfWeek(iso);
  const d = new Date(`${iso}T00:00:00Z`);
  const day = d.getUTCDay(); // 0 Sun … 6 Sat
  return shiftIsoDay(iso, -day);
}

/**
 * The seven ISO dates of the week containing the anchor, starting on the
 * workspace's week-start day. The columns are the same seven days either
 * way — only their order and their first day change.
 */
export function weekDates(anchorIso: string, weekStart: WeekStart = "monday"): string[] {
  const first = startOfWeek(anchorIso, weekStart);
  return Array.from({ length: 7 }, (_, i) => shiftIsoDay(first, i));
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

export interface BarFraction {
  leftPct: number;
  widthPct: number;
}

/** 行标签(006.UAT R4):定时块显示开始时间 HH:mm(日期已由所在日列表达),日期级事项保留 M/D。007.2:跨天事项标签取首日的日期/时刻。 */
export function rowLabel(node: FixtureNode): string {
  if (isTimed(node) || (isSpanning(node) && node.startsAt)) return node.startsAt!;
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

/** 007.2: 跨天条的可见几何,单位为小数日坐标(0 = 可见周首格左缘,7 = 末格右缘)。 */
export interface SpanGeometry {
  /** 可见部分左缘(首日按 startsAt 比例截断;延伸到本周之前则为 0)。 */
  startDay: number;
  /** 可见部分右缘(不含;末日按 endsAt 比例截断;延伸到本周之后则为 7)。 */
  endDay: number;
  /** 跨度延伸到可见周之前/之后 —— 对应端视觉上方形收边。 */
  continuesBefore: boolean;
  continuesAfter: boolean;
}

/**
 * 007.2 span geometry (Q5): the visible portion of a spanning item in
 * fractional day coordinates over the visible week. Timed spans clip the
 * first day from startsAt and the last day to endsAt; middle days are full;
 * untimed spans cover full cells. Returns null for non-spans and spans with
 * no visible intersection.
 *
 * 008.2: the week is whatever `week` is — monday- or sunday-start. Only the
 * visible window moves; the rules do not.
 */
export function spanGeometry(node: FixtureNode, week: string[]): SpanGeometry | null {
  if (!isSpanning(node)) return null;
  const first = week[0]!;
  const last = week[6]!;
  if (node.endsDate! < first || node.date > last) return null;
  const timed = Boolean(node.startsAt && node.endsAt);
  const visStart = node.date < first ? first : node.date;
  const visEnd = node.endsDate! > last ? last : node.endsDate!;
  // 首日/末日的比例截断只在该日真实落在可见周内时生效。
  const startClip =
    timed && node.date >= first ? timeToMinutes(node.startsAt!) / DAY_MINUTES : 0;
  const endClip =
    timed && node.endsDate! <= last ? timeToMinutes(node.endsAt!) / DAY_MINUTES : 1;
  return {
    startDay: diffIsoDays(first, visStart) + startClip,
    endDay: diffIsoDays(first, visEnd) + endClip,
    continuesBefore: node.date < first,
    continuesAfter: node.endsDate! > last,
  };
}

/**
 * 小数日坐标 → 轨道内 CSS 偏移。轨道 = 7 个日格 + 6 个 4px 间距,坐标 x 处
 * 已经过 min(floor(x), 6) 个间距(x=7 是周日格右缘,右侧没有间距)。
 */
export function trackOffsetCss(x: number): string {
  const round = (v: number) => Number(v.toFixed(4));
  const gaps = Math.min(Math.floor(x), 6) * 4;
  return `calc(${round((x / 7) * 100)}% - ${round((x / 7) * 24)}px + ${gaps}px)`;
}

/** 小数日坐标区间 [u, v) → 轨道内 CSS 宽度(含区间内经过的完整间距)。 */
export function trackWidthCss(u: number, v: number): string {
  const round = (n: number) => Number(n.toFixed(4));
  // 右缘坐标 v 作为"前一格的右缘"不含其后的间距:v 落在第 k 格时只经过
  // k 个间距(整数 v = 第 v-1 格右缘,经过 v-1 个)。左缘仍按 floor(u) 计。
  const gaps = (Math.ceil(v) - 1 - Math.floor(u)) * 4;
  const w = v - u;
  return `calc(${round((w / 7) * 100)}% - ${round((w / 7) * 24)}px + ${gaps}px)`;
}

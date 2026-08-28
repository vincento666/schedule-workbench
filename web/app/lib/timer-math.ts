import type { ActiveTimer } from "@schedule-workbench/core";
import type { FixtureNode } from "../fixtures.js";
import type { strings } from "./strings.js";

// This module is imported by the root vitest suite (NodeNext resolution) and
// by the Next app (bundler resolution): the two resolvers share no extension
// convention that Turbopack also accepts at runtime, so it must stay free of
// runtime relative imports. timeToMinutes therefore mirrors the canonical one
// in ../components/week-agenda-layout.ts — keep them in sync ("24:00" → 1440);
// tests/web/time-to-minutes.test.ts pins all three copies to the same values.
export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h! * 60 + m!;
}

export const POMODORO_FOCUS_SECONDS = 25 * 60;
export const POMODORO_CYCLE_SECONDS = 30 * 60;
export const DATE_LEVEL_PLANNED_MINUTES = 25;

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(s / 3600);
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

/**
 * Planned session length in seconds: the block duration for timed blocks
 * (endsAt − startsAt), 25 minutes for date-level items.
 */
export function plannedSeconds(item: FixtureNode | null): number {
  if (item?.startsAt && item.endsAt) {
    const minutes = timeToMinutes(item.endsAt) - timeToMinutes(item.startsAt);
    if (minutes > 0) return minutes * 60;
  }
  return DATE_LEVEL_PLANNED_MINUTES * 60;
}

/**
 * Planned duration in minutes for the inspector line, or null when the item
 * carries no planned time (anything but a timed block with a positive range).
 */
export function plannedMinutes(item: FixtureNode): number | null {
  if (item.startsAt && item.endsAt) {
    const minutes = timeToMinutes(item.endsAt) - timeToMinutes(item.startsAt);
    if (minutes > 0) return minutes;
  }
  return null;
}

/** Wall-clock elapsed seconds: frozen while paused, startedAt + now while running. */
export function elapsedSeconds(timer: ActiveTimer, now: number): number {
  if (timer.paused) return timer.elapsedBeforePauseSeconds;
  const running = Math.floor((now - new Date(timer.startedAt).getTime()) / 1000);
  return timer.elapsedBeforePauseSeconds + Math.max(0, running);
}

/** The canonical field is `string | number` (005.2); the UI always wants a number. */
export function normalizeActualMinutes(value: string | number | undefined): number {
  const n = typeof value === "string" ? Number(value) : (value ?? 0);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

/**
 * Inspector progress line (005.4): 实际 X 分钟 / 计划 Y 分钟 for dated items
 * with actual or planned time; null when neither applies (or the item is
 * undated). While a session runs on the item, the 实际 figure ticks with the
 * wall clock (stored minutes + whole minutes elapsed this session).
 */
export function inspectorProgress(
  node: FixtureNode,
  activeTimer: ActiveTimer | null,
  now: number,
): { actual: number; planned: number } | null {
  if (!node.date) return null;
  let actual = normalizeActualMinutes(node.actualMinutes);
  if (activeTimer && activeTimer.itemId === node.id) {
    actual += Math.floor(elapsedSeconds(activeTimer, now) / 60);
  }
  const timed = plannedMinutes(node);
  if (timed === null && actual === 0) return null;
  return { actual, planned: timed ?? DATE_LEVEL_PLANNED_MINUTES };
}

/**
 * Live line inside the week-agenda block whose item has the active session
 * (005.4): mode-appropriate figure reusing the timer-bar math. The copy is
 * injected (strings.timer) so this module stays runtime-import-free.
 */
export function liveLineText(
  timer: ActiveTimer,
  item: FixtureNode | null,
  now: number,
  t: (typeof strings)["timer"],
): string {
  const elapsed = elapsedSeconds(timer, now);
  if (timer.mode === "pomodoro") {
    const cycleIndex = Math.floor(elapsed / POMODORO_CYCLE_SECONDS);
    const isBreak = elapsed % POMODORO_CYCLE_SECONDS >= POMODORO_FOCUS_SECONDS;
    return t.pomodoroCount(cycleIndex + 1) + (isBreak ? ` · ${t.break}` : "");
  }
  if (timer.mode === "countup") return t.liveElapsed(formatClock(elapsed));
  const remaining = plannedSeconds(item) - elapsed;
  return remaining > 0
    ? t.liveRemaining(formatClock(remaining))
    : `${t.overtime} ${formatClock(-remaining)}`;
}

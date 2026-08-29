"use client";

import { useEffect, useRef } from "react";
import type { ActiveTimer } from "@schedule-workbench/core";
import type { FixtureNode } from "../fixtures";
import { strings } from "../lib/strings";
import {
  POMODORO_CYCLE_SECONDS,
  POMODORO_FOCUS_SECONDS,
  elapsedSeconds,
  formatClock,
  plannedSecondsAt,
  sessionStartMs,
  timerProgressFraction,
} from "../lib/timer-math";

/**
 * Synthesized Web Audio beep (005.3): short oscillator, no asset files.
 * Browsers may block audio before a user gesture — the start click counts as
 * one; any failure here must never break the timer UI.
 */
function playBeep(): void {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.35);
    osc.onended = () => void ctx.close().catch(() => undefined);
  } catch {
    // Audio unavailable or blocked: soft-overtime is visual anyway.
  }
}

export function TimerBar({
  timer,
  item,
  now,
  today,
  onPause,
  onResume,
  onStop,
}: {
  timer: ActiveTimer;
  item: FixtureNode | null;
  /** Shared 1s wall-clock tick from the workspace (005.4): figures always
      derive from startedAt + now, so long sessions never accumulate drift. */
  now: number;
  /** Server-pinned "today" (plain date): the countdown plan keys off it. */
  today: string;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}) {
  const elapsed = elapsedSeconds(timer, now);
  // 005 UAT R1-2: the plan is fixed at the session's effective start, so a
  // mid-block start counts only the block's remaining part (and pausing
  // still freezes the countdown figure).
  const total = plannedSecondsAt(item, sessionStartMs(timer), today);
  // 005 UAT R1-1: 0→1 fill fraction for the slim progress strip; null in
  // countup mode (no total → no bar).
  const progress = timerProgressFraction(timer, item, now, today);

  // Pomodoro: 25/5 cycles within the block; the block's total duration is the
  // session's soft end (overtime past it).
  const cycleIndex = Math.floor(elapsed / POMODORO_CYCLE_SECONDS);
  const cyclePos = elapsed % POMODORO_CYCLE_SECONDS;
  const isBreak = cyclePos >= POMODORO_FOCUS_SECONDS;
  const phaseRemaining = isBreak
    ? POMODORO_CYCLE_SECONDS - cyclePos
    : POMODORO_FOCUS_SECONDS - cyclePos;

  const remaining = total - elapsed;
  const timed = timer.mode !== "countup";
  const overtime = timed && remaining <= 0;

  // Beep once per zero-crossing (false → true), never on mount with an
  // already-overtime restored session.
  const prevOvertime = useRef<boolean | null>(null);
  useEffect(() => {
    if (prevOvertime.current === false && overtime) playBeep();
    prevOvertime.current = overtime;
  }, [overtime]);

  const figure = overtime
    ? `${strings.timer.overtime} ${formatClock(-remaining)}`
    : timer.mode === "countup"
      ? formatClock(elapsed)
      : timer.mode === "countdown"
        ? formatClock(remaining)
        : formatClock(phaseRemaining);

  return (
    <div
      role="status"
      aria-label={strings.timer.barLabel}
      data-testid="timer-bar"
      className={`timer-bar${overtime ? " timer-bar-overtime" : ""}${
        timer.mode === "pomodoro" && isBreak && !overtime ? " timer-bar-break" : ""
      }`}
    >
      <span className="timer-bar-title">{item?.title ?? timer.itemId}</span>
      <span className="timer-bar-mode">{strings.timer.modes[timer.mode]}</span>
      {timer.mode === "pomodoro" && !overtime ? (
        <span className="timer-bar-phase">
          {strings.timer.pomodoroCount(cycleIndex + 1)}
          {isBreak ? ` · ${strings.timer.break}` : ""}
        </span>
      ) : null}
      <span className="timer-bar-figure" data-testid="timer-bar-figure">
        {figure}
      </span>
      {timer.paused ? (
        <span className="timer-bar-paused">{strings.timer.pausedHint}</span>
      ) : null}
      {timer.paused ? (
        <button
          type="button"
          className="toolbar-action"
          aria-label={strings.timer.resume}
          onClick={onResume}
        >
          {strings.timer.resume}
        </button>
      ) : (
        <button
          type="button"
          className="toolbar-action"
          aria-label={strings.timer.pause}
          onClick={onPause}
        >
          {strings.timer.pause}
        </button>
      )}
      <button
        type="button"
        className="toolbar-action"
        aria-label={strings.timer.stop}
        onClick={onStop}
      >
        {strings.timer.stop}
      </button>
      {progress !== null ? (
        <div
          className={`timer-bar-progress${
            timer.mode === "pomodoro" && isBreak && !overtime ? " timer-bar-progress-break" : ""
          }`}
          style={{ width: `${progress * 100}%` }}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}

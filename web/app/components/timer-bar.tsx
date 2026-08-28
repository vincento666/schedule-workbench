"use client";

import { useEffect, useRef, useState } from "react";
import type { ActiveTimer } from "@schedule-workbench/core";
import type { FixtureNode } from "../fixtures";
import { strings } from "../lib/strings";
import { timeToMinutes } from "./week-agenda";

const POMODORO_FOCUS_SECONDS = 25 * 60;
const POMODORO_CYCLE_SECONDS = 30 * 60;
const DATE_LEVEL_PLANNED_MINUTES = 25;

function formatClock(totalSeconds: number): string {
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
function plannedSeconds(item: FixtureNode | null): number {
  if (item?.startsAt && item.endsAt) {
    const minutes = timeToMinutes(item.endsAt) - timeToMinutes(item.startsAt);
    if (minutes > 0) return minutes * 60;
  }
  return DATE_LEVEL_PLANNED_MINUTES * 60;
}

/** Wall-clock elapsed seconds: frozen while paused, startedAt + now while running. */
function elapsedSeconds(timer: ActiveTimer, now: number): number {
  if (timer.paused) return timer.elapsedBeforePauseSeconds;
  const running = Math.floor((now - new Date(timer.startedAt).getTime()) / 1000);
  return timer.elapsedBeforePauseSeconds + Math.max(0, running);
}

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
  onPause,
  onResume,
  onStop,
}: {
  timer: ActiveTimer;
  item: FixtureNode | null;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
}) {
  // 1s wall-clock tick: figures always derive from startedAt + now, so long
  // sessions never accumulate interval drift.
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const elapsed = elapsedSeconds(timer, now);
  const total = plannedSeconds(item);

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
    </div>
  );
}

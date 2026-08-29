"use client";

import { useEffect, useRef, useState } from "react";
import { strings } from "../lib/strings";
import {
  SNAP_MINUTES,
  TRACK_MAX,
  TRACK_MIN,
  clampEnd,
  clampStart,
  snapToStep,
  toClock,
  toMinutes,
} from "../lib/time-track";

export interface TimeRangePatch {
  startsAt?: string;
  endsAt?: string;
}

type Which = "start" | "end";

const pct = (mins: number) => ((mins - TRACK_MIN) / (TRACK_MAX - TRACK_MIN)) * 100;

/**
 * Full-day (00:00–24:00) time-range track for the inspector (005.UAT R2,
 * prototype 方案 D, widened from the prototype's 06:00 start so any stored
 * HH:mm stays representable). Commit semantics keep edits undo-friendly:
 * a pointer drag commits once on pointerup, keyboard nudges (±15 min,
 * Shift ±60 min) update live and commit once on blur — one onCommit call
 * per user gesture. The handles clamp so start stays at least 15 minutes
 * before end; the end handle may reach the 24:00 day boundary.
 *
 * The canonical schema stores time ranges in PAIRS only (unpaired starts
 * are rejected), so every commit carries both startsAt and endsAt. An empty
 * track click stages the start locally (single-handle preview); the pair
 * commits together when 设置结束时间 initializes the end at start+60min.
 */
export function TimeRangeTrack({
  startsAt,
  endsAt,
  onCommit,
}: {
  /** HH:mm wall clock; null = no time range set (empty-track affordance). */
  startsAt: string | null;
  /** HH:mm wall clock ("24:00" allowed); paired with startsAt canonically. */
  endsAt: string | null;
  onCommit: (patch: TimeRangePatch) => void;
}) {
  const start = startsAt ? toMinutes(startsAt) : null;
  const end = endsAt ? toMinutes(endsAt) : null;

  // Staged start from an empty-track click, waiting for its pair commit.
  const [pendingStart, setPendingStart] = useState<number | null>(null);
  // Live value during a drag/keyboard gesture; committed once per gesture.
  // The ref mirrors the state because pointerup can fire before a batched
  // pointermove state update has flushed.
  const [draft, setDraft] = useState<{ which: Which; value: number } | null>(null);
  const draftRef = useRef<{ which: Which; value: number } | null>(null);
  const pointerDragRef = useRef<Which | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  // A canonical start supersedes any staged one (commit landed, undo, or an
  // external write).
  useEffect(() => {
    if (start !== null) setPendingStart(null);
  }, [start]);

  const liveStart = draft?.which === "start" ? draft.value : start;
  const liveEnd = draft?.which === "end" ? draft.value : end;

  function stage(which: Which, value: number) {
    const next = { which, value };
    draftRef.current = next;
    setDraft(next);
  }

  function clearDraft() {
    draftRef.current = null;
    setDraft(null);
  }

  function clampFor(which: Which, minutes: number): number {
    const snapped = snapToStep(minutes);
    if (which === "start") return clampStart(snapped, liveEnd);
    return clampEnd(snapped, liveStart ?? TRACK_MIN);
  }

  /** Paired-range commit: both fields travel together (schema pairing rule). */
  function commit(which: Which, value: number) {
    if (startsAt === null || endsAt === null) return;
    const clock = toClock(value);
    if (which === "start") {
      if (clock !== startsAt) onCommit({ startsAt: clock, endsAt });
    } else if (clock !== endsAt) {
      onCommit({ startsAt, endsAt: clock });
    }
  }

  /** Pair commit initializing the end at start + 60 minutes (≤ 24:00). */
  function commitNewRange(startMinutes: number) {
    onCommit({
      startsAt: toClock(startMinutes),
      endsAt: toClock(clampEnd(startMinutes + 60, startMinutes)),
    });
  }

  function minutesFromRect(clientX: number, rect: DOMRect): number {
    if (rect.width === 0) return TRACK_MIN;
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return TRACK_MIN + ratio * (TRACK_MAX - TRACK_MIN);
  }

  function handleProps(which: Which, value: number) {
    const label =
      which === "start" ? strings.weekAgenda.startTime : strings.weekAgenda.endTime;
    return {
      type: "button" as const,
      role: "slider" as const,
      className: "time-track-handle",
      style: { left: `${pct(value)}%` },
      "aria-label": label,
      "aria-valuemin": which === "start" ? TRACK_MIN : (start ?? TRACK_MIN) + SNAP_MINUTES,
      "aria-valuemax":
        which === "start" ? (end ?? TRACK_MAX) - SNAP_MINUTES : TRACK_MAX,
      "aria-valuenow": value,
      "aria-valuetext": toClock(value),
      onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        pointerDragRef.current = which;
        stage(which, value);
        e.currentTarget.focus();
      },
      onPointerMove: (e: React.PointerEvent<HTMLButtonElement>) => {
        if (pointerDragRef.current !== which) return;
        const rect = trackRef.current?.getBoundingClientRect();
        if (!rect) return;
        stage(which, clampFor(which, minutesFromRect(e.clientX, rect)));
      },
      onPointerUp: () => {
        if (pointerDragRef.current !== which) return;
        pointerDragRef.current = null;
        const d = draftRef.current;
        clearDraft();
        if (d && d.which === which) commit(which, d.value);
      },
      onPointerCancel: () => {
        if (pointerDragRef.current !== which) return;
        pointerDragRef.current = null;
        clearDraft();
      },
      onFocus: () => {
        if (draftRef.current?.which !== which) stage(which, value);
      },
      onBlur: () => {
        if (pointerDragRef.current === which) return;
        const d = draftRef.current;
        clearDraft();
        if (d && d.which === which) commit(which, d.value);
      },
      onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        const step = (e.shiftKey ? 60 : SNAP_MINUTES) * (e.key === "ArrowLeft" ? -1 : 1);
        const base = draftRef.current?.which === which ? draftRef.current.value : value;
        stage(which, clampFor(which, base + step));
      },
    };
  }

  const ticks = (
    <div className="time-track-ticks" aria-hidden="true">
      <span>00:00</span>
      <span>06:00</span>
      <span>12:00</span>
      <span>18:00</span>
      <span>24:00</span>
    </div>
  );

  // Empty state: the track itself is the set-start affordance. A pointer
  // click stages the start at the snapped position (single-handle preview);
  // keyboard activation (no coordinates) falls back to a sensible 09:00.
  // The canonical pair commits via 设置结束时间 below.
  if (start === null) {
    return (
      <div className="time-track-field">
        <button
          type="button"
          className="time-track time-track-empty"
          aria-label={strings.timeTrack.setStart}
          onClick={(e) => {
            const minutes =
              e.detail === 0
                ? 540
                : snapToStep(
                    minutesFromRect(e.clientX, e.currentTarget.getBoundingClientRect()),
                  );
            setPendingStart(clampStart(minutes, end));
          }}
        >
          <span className="time-track-rail" />
          {pendingStart !== null ? (
            <span
              className="time-track-handle time-track-handle-pending"
              style={{ left: `${pct(pendingStart)}%` }}
            >
              <span className="time-track-handle-label">{toClock(pendingStart)}</span>
            </span>
          ) : null}
        </button>
        {pendingStart !== null ? (
          <button
            type="button"
            className="time-track-set-end"
            onClick={() => commitNewRange(pendingStart)}
          >
            {strings.timeTrack.setEnd}
          </button>
        ) : (
          <p className="time-track-hint">{strings.timeTrack.setStartHint}</p>
        )}
        {ticks}
      </div>
    );
  }

  // Defensive single-handle display: canonical data always pairs the range,
  // but if an end is missing the start handle renders read-only and
  // 设置结束时间 completes the pair.
  if (end === null) {
    return (
      <div className="time-track-field">
        <div className="time-track">
          <div className="time-track-rail" />
          <span
            className="time-track-handle time-track-handle-pending"
            style={{ left: `${pct(start)}%` }}
          >
            <span className="time-track-handle-label">{toClock(start)}</span>
          </span>
        </div>
        <button
          type="button"
          className="time-track-set-end"
          onClick={() => commitNewRange(start)}
        >
          {strings.timeTrack.setEnd}
        </button>
        {ticks}
      </div>
    );
  }

  return (
    <div className="time-track-field">
      <div className="time-track" ref={trackRef}>
        <div className="time-track-rail" />
        {liveEnd !== null && liveStart !== null ? (
          <div
            className="time-track-fill"
            style={{
              left: `${pct(liveStart)}%`,
              width: `${Math.max(0, pct(liveEnd) - pct(liveStart))}%`,
            }}
          />
        ) : null}
        {liveStart !== null ? (
          <button {...handleProps("start", liveStart)}>
            <span className="time-track-handle-label">{toClock(liveStart)}</span>
          </button>
        ) : null}
        {liveEnd !== null ? (
          <button {...handleProps("end", liveEnd)}>
            <span className="time-track-handle-label">{toClock(liveEnd)}</span>
          </button>
        ) : null}
      </div>
      {ticks}
    </div>
  );
}

"use client";

import { useState } from "react";
import { strings } from "../lib/strings";
import type { WeekStart } from "../lib/week-start";
import { Popover, type AnchorRect } from "./popover";

/**
 * The two week-start options, named in `strings.settings.weekStartNames`. The
 * value is the union member and the label is zh-CN; the lookup below is what
 * keeps a value the control did not offer from ever being committed.
 */
const WEEK_START_OPTIONS = Object.entries(strings.settings.weekStartNames) as [
  WeekStart,
  string,
][];

/**
 * Workspace settings (005.6): 每日容量. Commits on
 * Enter/blur with inline validation (positive integer), mirroring the
 * inspector pattern: invalid input shows a role=alert line and reverts to the
 * last committed value without persisting. Settings are workspace config, not
 * item data — commits deliberately do NOT go on the undo stack.
 *
 * 010.2 adds the second workspace setting, the week start: a two-option native
 * `<select>` that commits on change. It is CONTROLLED by the prop, so the value
 * on screen is always the server's — a commit the server refuses leaves the
 * last committed value in place.
 */
export function SettingsPopover({
  anchor,
  capacity,
  weekStart,
  onCommit,
  onWeekStartCommit,
  onClose,
}: {
  anchor: AnchorRect;
  /** Effective capacity (the 480 fallback already applied by the caller). */
  capacity: number;
  /** The workspace's stored week start. */
  weekStart: WeekStart;
  onCommit: (minutes: number) => Promise<boolean>;
  onWeekStartCommit: (weekStart: WeekStart) => Promise<boolean>;
  onClose: () => void;
}) {
  const [error, setError] = useState<string | null>(null);

  function commit(input: HTMLInputElement) {
    const raw = input.value.trim();
    if (raw === String(capacity)) {
      setError(null);
      return;
    }
    if (!/^\d+$/.test(raw) || Number(raw) <= 0) {
      setError(strings.settings.capacityInvalid);
      input.value = String(capacity);
      return;
    }
    setError(null);
    void onCommit(Number(raw));
  }

  /**
   * 010.2: the week start commits on change. A refused commit shows the
   * inline error and leaves the last committed value in place — the control is
   * controlled by the prop, so the re-render puts the stored value back.
   */
  async function commitWeekStart(next: WeekStart) {
    const ok = await onWeekStartCommit(next);
    setError(ok ? null : strings.settings.weekStartFailed);
  }

  return (
    <Popover anchor={anchor} label={strings.settings.title} onClose={onClose}>
      <div className="popover-form">
        <label className="popover-field">
          {strings.settings.capacityLabel}
          <input
            // Remount on commit so the field reflects the persisted value.
            key={capacity}
            defaultValue={capacity}
            inputMode="numeric"
            onKeyDown={(e) => {
              if (e.key === "Enter") e.currentTarget.blur();
              if (e.key === "Escape") {
                e.currentTarget.value = String(capacity);
                setError(null);
                e.currentTarget.blur();
              }
            }}
            onBlur={(e) => commit(e.currentTarget)}
          />
        </label>
        <label className="popover-field">
          {strings.settings.weekStartLabel}
          <select
            value={weekStart}
            onChange={(e) => {
              const next = WEEK_START_OPTIONS.find(
                ([value]) => value === e.target.value,
              )?.[0];
              if (next) void commitWeekStart(next);
            }}
          >
            {WEEK_START_OPTIONS.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {error ? (
          <p role="alert" className="popover-error">
            {error}
          </p>
        ) : null}
      </div>
    </Popover>
  );
}

"use client";

import { useState } from "react";
import { strings } from "../lib/strings";
import { WEEK_STARTS, type WeekStart } from "../lib/week-start";
import { Popover, type AnchorRect } from "./popover";

/**
 * The two week-start options, named in `strings.settings.weekStartNames`.
 *
 * VH.2.4: the list is DERIVED from `WEEK_STARTS` — the runtime list the
 * `WeekStart` union is built from — so the lookup needs no downcast.
 * `Object.entries` cannot preserve a key type in TypeScript, so the previous
 * `Object.entries(...) as [WeekStart, string][]` ASSERTED the key type without
 * checking it: a name the control did not offer could reach the commit. Here
 * every value IS a `WeekStart` (the union and the list are one fact) and every
 * label is read by its exact key.
 */
const WEEK_START_OPTIONS: ReadonlyArray<readonly [WeekStart, string]> = WEEK_STARTS.map(
  (value): readonly [WeekStart, string] => [value, strings.settings.weekStartNames[value]],
);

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
 *
 * 012.1 adds the team dimension's ONE explicit action: a member-name input
 * (pre-filled with 我) and a button that turns the dimension on. Both are
 * disabled once the dimension is on — the dimension is turned on by ONE
 * action, so the control cannot be used a second time. Like the other settings
 * commits, this is workspace config and is NOT pushed onto the undo stack.
 */
export function SettingsPopover({
  anchor,
  capacity,
  weekStart,
  teamEnabled,
  onCommit,
  onWeekStartCommit,
  onEnableTeam,
  onClose,
}: {
  anchor: AnchorRect;
  /** Effective capacity (the 480 fallback already applied by the caller). */
  capacity: number;
  /** The workspace's stored week start. */
  weekStart: WeekStart;
  /** 012.1: whether the team dimension is already on. */
  teamEnabled: boolean;
  onCommit: (minutes: number) => Promise<boolean>;
  onWeekStartCommit: (weekStart: WeekStart) => Promise<boolean>;
  /** 012.1: the ONE explicit action that turns the team dimension on. */
  onEnableTeam: (memberName: string) => Promise<boolean>;
  onClose: () => void;
}) {
  // VH.2.1: each field has its OWN error state and its OWN error element. The
  // two fields used to share ONE `error` state and ONE `role="alert"`
  // paragraph, so a successful commit of one field cleared the other field's
  // visible error.
  const [capacityError, setCapacityError] = useState<string | null>(null);
  const [weekStartError, setWeekStartError] = useState<string | null>(null);
  // 012.1: the team dimension's own name and error state.
  const [teamName, setTeamName] = useState<string>(strings.settings.teamMemberDefaultName);
  const [teamError, setTeamError] = useState<string | null>(null);
  const [teamBusy, setTeamBusy] = useState(false);

  function commit(input: HTMLInputElement) {
    const raw = input.value.trim();
    if (raw === String(capacity)) {
      setCapacityError(null);
      return;
    }
    if (!/^\d+$/.test(raw) || Number(raw) <= 0) {
      setCapacityError(strings.settings.capacityInvalid);
      input.value = String(capacity);
      return;
    }
    setCapacityError(null);
    void onCommit(Number(raw));
  }

  /**
   * 010.2: the week start commits on change. A refused commit shows the
   * inline error and leaves the last committed value in place — the control is
   * controlled by the prop, so the re-render puts the stored value back.
   */
  async function commitWeekStart(next: WeekStart) {
    const ok = await onWeekStartCommit(next);
    setWeekStartError(ok ? null : strings.settings.weekStartFailed);
  }

  /**
   * 012.1: the ONE explicit action that turns the team dimension on. A
   * refused commit shows the inline error and leaves the dimension off — the
   * control's own state is untouched, so the field keeps what was typed.
   */
  async function commitTeamDimension() {
    const name = teamName.trim();
    if (!name) {
      setTeamError(strings.settings.teamNameRequired);
      return;
    }
    setTeamBusy(true);
    const ok = await onEnableTeam(name);
    setTeamBusy(false);
    setTeamError(ok ? null : strings.settings.teamEnableFailed);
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
                setCapacityError(null);
                e.currentTarget.blur();
              }
            }}
            onBlur={(e) => commit(e.currentTarget)}
          />
        </label>
        {/* VH.2.1: the capacity field's OWN error element. */}
        {capacityError ? (
          <p role="alert" className="popover-error">
            {capacityError}
          </p>
        ) : null}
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
        {/* VH.2.1: the week-start field's OWN error element. */}
        {weekStartError ? (
          <p role="alert" className="popover-error">
            {weekStartError}
          </p>
        ) : null}
        {/* 012.1: the team dimension's ONE explicit action. The name the
            human types becomes the first member's name; 我 is the pre-filled
            default. Both controls are disabled once the dimension is on — the
            button keeps its name so the control is the SAME control before
            and after the turn-on, and the state is spelled out beside it. */}
        <label className="popover-field">
          {strings.settings.teamMemberNameLabel}
          <input
            value={teamName}
            disabled={teamEnabled}
            onChange={(e) => setTeamName(e.target.value)}
          />
        </label>
        {/* 012.1: the team dimension's OWN error element. */}
        {teamError ? (
          <p role="alert" className="popover-error">
            {teamError}
          </p>
        ) : null}
        {teamEnabled ? <p className="popover-context">{strings.settings.teamEnabled}</p> : null}
        <div className="popover-actions">
          <button
            type="button"
            className="popover-team-enable"
            disabled={teamEnabled || teamBusy}
            onClick={() => void commitTeamDimension()}
          >
            {strings.settings.teamEnable}
          </button>
        </div>
      </div>
    </Popover>
  );
}

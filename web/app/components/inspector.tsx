import { useRef, useState } from "react";
import type { ActiveTimer, TimerMode } from "@schedule-workbench/core";
import { isWallClockEnd, isWallClockStart } from "@schedule-workbench/core/wall-clock";
import type { FixtureNode } from "../fixtures";
import { strings } from "../lib/strings";
import { blockEnded, inspectorProgress } from "../lib/timer-math";

export interface NodeEditPatch {
  title?: string;
  kind?: string;
  status?: string;
  stageId?: string | null;
  plainDate?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
}

export function Inspector({
  node,
  projects,
  stages,
  notice,
  collapsed,
  activeTimer,
  now,
  today,
  onStartTimer,
  onToggleCollapsed,
  onCommit,
}: {
  node: FixtureNode | null;
  projects: { id: string; title: string }[];
  stages: { id: string; title: string }[];
  notice: string | null;
  collapsed: boolean;
  /** null when no focus session exists; the start entry keys off this. */
  activeTimer: ActiveTimer | null;
  /** Wall-clock ms shared with the timer bar: the 实际 figure ticks off it. */
  now: number;
  /** Server-pinned "today" (plain date): ended blocks reject timed modes. */
  today: string;
  onStartTimer: (itemId: string, mode: TimerMode) => void;
  onToggleCollapsed: () => void;
  onCommit: (itemId: string, patch: NodeEditPatch) => Promise<boolean>;
}) {
  const project = node ? projects.find((p) => p.id === node.projectId) : undefined;
  const [error, setError] = useState<string | null>(null);
  const [focusMode, setFocusMode] = useState<TimerMode>("countdown");
  const startRef = useRef<HTMLInputElement>(null);
  const endRef = useRef<HTMLInputElement>(null);
  // 005 UAT R1-2: an already-ended block cannot run countdown/pomodoro —
  // the 开始 button disables with a hint; countup (no planned end) stays.
  const startBlocked =
    node !== null && focusMode !== "countup" && blockEnded(node, now, today);

  if (collapsed) {
    return (
      <aside aria-label={strings.inspector.panelLabel} className="inspector inspector-rail" data-testid="inspector">
        <button
          type="button"
          className="inspector-toggle"
          aria-label={strings.inspector.expand}
          aria-expanded="false"
          onClick={onToggleCollapsed}
        >
          «
        </button>
      </aside>
    );
  }

  function commitTitle(input: HTMLInputElement) {
    if (!node) return;
    const trimmed = input.value.trim();
    if (trimmed === node.title) return;
    if (!trimmed) {
      setError(strings.inspector.titleRequired);
      input.value = node.title;
      return;
    }
    setError(null);
    void onCommit(node.id, { title: trimmed });
  }

  function commitTimeRange() {
    if (!node || node.kind !== "time_block") return;
    const start = startRef.current?.value.trim() ?? "";
    const end = endRef.current?.value.trim() ?? "";
    if (start === (node.startsAt ?? "") && end === (node.endsAt ?? "")) return;
    // endsAt may be 24:00 (day boundary, 004.10b); startsAt must be a
    // regular HH:mm. Lexicographic compare stays correct: any valid startsAt
    // is ≤ 23:59 < "24:00".
    if (!isWallClockStart(start) || !isWallClockEnd(end) || end <= start) {
      setError(strings.weekAgenda.timeRangeInvalid);
      if (startRef.current) startRef.current.value = node.startsAt ?? "";
      if (endRef.current) endRef.current.value = node.endsAt ?? "";
      return;
    }
    setError(null);
    void onCommit(node.id, { startsAt: start, endsAt: end });
  }

  function commitKind(kind: string) {
    if (!node || kind === node.kind) return;
    setError(null);
    // Leaving time_block drops the time range (undo restores it).
    if (node.kind === "time_block" && kind !== "time_block" && node.startsAt) {
      void onCommit(node.id, { kind, startsAt: null, endsAt: null });
      return;
    }
    void onCommit(node.id, { kind });
  }

  function commitStatus(status: string) {
    if (!node || status === node.status) return;
    setError(null);
    void onCommit(node.id, { status });
  }

  function commitStage(stageId: string) {
    if (!node) return;
    if ((stageId || undefined) === node.stageId) return;
    setError(null);
    void onCommit(node.id, { stageId: stageId || null });
  }

  function commitDate(value: string) {
    if (!node || value === node.date) return;
    setError(null);
    // Empty date = unscheduled; the node moves to the inbox. No date means no
    // time range either (004.6 drag-unschedule triple-clear semantics); the
    // node-edit undo snapshot restores both symmetrically.
    void onCommit(
      node.id,
      value ? { plainDate: value } : { plainDate: null, startsAt: null, endsAt: null },
    );
  }

  return (
    <aside aria-label={strings.inspector.panelLabel} className="inspector" data-testid="inspector">
      <div className="inspector-header">
        <h2 className="inspector-title">{strings.inspector.panelLabel}</h2>
        <button
          type="button"
          className="inspector-toggle"
          aria-label={strings.inspector.collapse}
          aria-expanded="true"
          onClick={onToggleCollapsed}
        >
          »
        </button>
      </div>
      {notice ? (
        <p role="status" className="inspector-notice">
          {notice}
        </p>
      ) : null}
      {node ? (
        <div className="inspector-form" key={node.id}>
          <label className="inspector-field">
            {strings.inspector.title}
            <input
              defaultValue={node.title}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
                if (e.key === "Escape") {
                  e.currentTarget.value = node.title;
                  setError(null);
                  e.currentTarget.blur();
                }
              }}
              onBlur={(e) => commitTitle(e.currentTarget)}
            />
          </label>
          {error ? (
            <p role="alert" className="popover-error">
              {error}
            </p>
          ) : null}
          <label className="inspector-field">
            {strings.inspector.kindLabel}
            <select
              value={node.kind}
              onChange={(e) => commitKind(e.target.value)}
            >
              {(
                Object.entries(strings.inspector.kindNames) as [string, string][]
              ).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="inspector-field">
            {strings.inspector.statusLabel}
            <select
              value={node.status}
              onChange={(e) => commitStatus(e.target.value)}
            >
              {(
                Object.entries(strings.inspector.statusNames) as [string, string][]
              ).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {stages.length > 0 ? (
            <label className="inspector-field">
              {strings.stageManager.selectLabel}
              <select
                value={node.stageId ?? ""}
                onChange={(e) => commitStage(e.target.value)}
              >
                <option value="">{strings.stageManager.none}</option>
                {stages.map((stage) => (
                  <option key={stage.id} value={stage.id}>
                    {stage.title}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {node.kind === "time_block" ? (
            <div className="popover-time-range">
              <label className="inspector-field">
                {strings.weekAgenda.startTime}
                <input
                  ref={startRef}
                  defaultValue={node.startsAt ?? ""}
                  placeholder="09:00"
                  inputMode="numeric"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                  }}
                  onBlur={() => commitTimeRange()}
                />
              </label>
              <label className="inspector-field">
                {strings.weekAgenda.endTime}
                <input
                  ref={endRef}
                  defaultValue={node.endsAt ?? ""}
                  placeholder="10:00"
                  inputMode="numeric"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") e.currentTarget.blur();
                  }}
                  onBlur={() => commitTimeRange()}
                />
              </label>
            </div>
          ) : null}
          <label className="inspector-field">
            {strings.inspector.dateLabel}
            <input
              type="date"
              value={node.date}
              onChange={(e) => commitDate(e.target.value)}
            />
          </label>
          {/* 005.4: 实际/计划 for dated items with actual or planned time;
              hidden for date-level items with no actual minutes. */}
          {(() => {
            const progress = inspectorProgress(node, activeTimer, now);
            return progress ? (
              <p className="inspector-progress" data-testid="inspector-progress">
                {strings.inspector.progress(progress.actual, progress.planned)}
              </p>
            ) : null;
          })()}
          {node.date ? (
            activeTimer?.itemId === node.id ? (
              // A session is already running on this item: reflect it instead
              // of offering a second start.
              <p className="inspector-timer-active">{strings.timer.activeHint}</p>
            ) : (
              <div className="inspector-timer">
                <span className="inspector-timer-label">{strings.timer.startFocus}</span>
                <div className="inspector-timer-controls">
                  <select
                    aria-label={strings.timer.modeLabel}
                    value={focusMode}
                    onChange={(e) => setFocusMode(e.target.value as TimerMode)}
                  >
                    {(
                      Object.entries(strings.timer.modes) as [TimerMode, string][]
                    ).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="inspector-timer-start"
                    disabled={startBlocked}
                    onClick={() => onStartTimer(node.id, focusMode)}
                  >
                    {strings.timer.start}
                  </button>
                </div>
                {startBlocked ? (
                  <p className="inspector-timer-hint">{strings.timer.endedHint}</p>
                ) : null}
              </div>
            )
          ) : null}
          <dl className="inspector-detail">
            <dt>{strings.projectField}</dt>
            <dd>{project?.title ?? node.projectId}</dd>
          </dl>
        </div>
      ) : (
        <p className="inspector-empty">{strings.inspector.empty}</p>
      )}
    </aside>
  );
}

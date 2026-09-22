import { useState } from "react";
import type { ActiveTimer, TimerMode } from "@schedule-workbench/core";
import type { FixtureNode } from "../fixtures";
import { strings } from "../lib/strings";
import { diffIsoDays, shiftIsoDay } from "../lib/timeline-layout";
import { blockEnded, inspectorProgress, isOverEstimate, timeToMinutes } from "../lib/timer-math";
import { DateField } from "./date-field";
import { TimeRangeTrack } from "./time-range-track";

export interface NodeEditPatch {
  title?: string;
  kind?: string;
  status?: string;
  stageId?: string | null;
  plainDate?: string | null;
  // 007.2: 跨天终点;string 设置,null 清除(缩回单日),缺省不动。
  endsDate?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  // 006.3: number sets the estimate; null clears it (undo restore path).
  estimatedMinutes?: number | null;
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
  const [estimateError, setEstimateError] = useState<string | null>(null);
  const [endsDateError, setEndsDateError] = useState<string | null>(null);
  const [focusMode, setFocusMode] = useState<TimerMode>("countdown");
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

  function commitKind(kind: string) {
    if (!node || kind === node.kind) return;
    setError(null);
    // Leaving time_block drops the time range (undo restores it).
    if (node.kind === "time_block" && kind !== "time_block" && node.startsAt) {
      void onCommit(node.id, { kind, startsAt: null, endsAt: null });
      return;
    }
    // 007.3: time_block 不允许 endsDate —— 同一 patch 里清除,否则 API 400。
    if (kind === "time_block" && node.endsDate) {
      void onCommit(node.id, { kind, endsDate: null });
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
    // 007.3: endsDate requires plainDate, so unscheduling clears the span end
    // in the same patch (otherwise the API 400s).
    if (!value) {
      void onCommit(node.id, { plainDate: null, endsDate: null, startsAt: null, endsAt: null });
      return;
    }
    // A span survives a date edit: keep endsDate while it still covers the new
    // date; past the end, shift it to preserve the span's length (the same
    // whole-span rule as the 007.2 timeline bar drag).
    // 007-review R3a: deliberately NOT shiftedSpanEnd — a date edit landing
    // INSIDE the span shortens it from the left (end kept), while the shared
    // helper always whole-span shifts. Only the past-the-end case shifts.
    if (node.endsDate && value > node.endsDate) {
      void onCommit(node.id, {
        plainDate: value,
        endsDate: shiftIsoDay(node.endsDate, diffIsoDays(node.date, value)),
      });
      return;
    }
    void onCommit(node.id, { plainDate: value });
  }

  // 007.3 结束日期:unset = 单日;≥ 开始日期 = 跨天;清除回到单日。非法
  // (早于开始日期)不提交 —— role=alert 提示,触发器由 props 渲染自然回退
  // (settings-popover 校验模式)。
  function commitEndsDate(iso: string) {
    if (!node) return;
    if (iso === (node.endsDate ?? "")) {
      setEndsDateError(null);
      return;
    }
    if (iso && iso < node.date) {
      setEndsDateError(strings.inspector.endsDateInvalid);
      return;
    }
    setEndsDateError(null);
    void onCommit(node.id, { endsDate: iso || null });
  }

  // 006.3 estimate field: Enter/blur commit, invalid → role=alert + revert,
  // Escape reverts — the settings-popover validation pattern. Unlike the
  // capacity setting, estimate edits ARE item edits: they commit through the
  // undoable onCommit seam.
  // 006-review R3: empty input is not invalid — it commits a null-clear (the
  // route null-clears; the undo seam restores the previous value).
  function commitEstimate(input: HTMLInputElement) {
    if (!node) return;
    const raw = input.value.trim();
    const current = node.estimatedMinutes;
    if (raw === (current === undefined ? "" : String(current))) {
      setEstimateError(null);
      return;
    }
    if (raw === "") {
      setEstimateError(null);
      void onCommit(node.id, { estimatedMinutes: null });
      return;
    }
    if (!/^\d+$/.test(raw)) {
      setEstimateError(strings.inspector.estimateInvalid);
      input.value = current === undefined ? "" : String(current);
      return;
    }
    setEstimateError(null);
    void onCommit(node.id, { estimatedMinutes: Number(raw) });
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
            <div className="inspector-field">
              <span>{strings.timeTrack.label}</span>
              {/* 005.UAT R2: 方案 D full-day track replaces the two text
                  inputs. Invalid ranges are structurally impossible (handles
                  clamp 15 minutes apart); each gesture commits once through
                  the undoable onCommit seam. */}
              <TimeRangeTrack
                startsAt={node.startsAt ?? null}
                endsAt={node.endsAt ?? null}
                onCommit={(patch) => {
                  setError(null);
                  void onCommit(node.id, patch);
                }}
              />
            </div>
          ) : null}
          <div className="inspector-field">
            <span>{strings.inspector.dateLabel}</span>
            <DateField
              label={strings.inspector.dateLabel}
              value={node.date}
              onCommit={commitDate}
            />
          </div>
          {/* 007.3: 结束日期(DateField 复用)——仅 task/milestone 且有日期时显示;
              time_block 与收件箱项没有跨天段。 */}
          {node.kind !== "time_block" && node.date ? (
            <>
              <div className="inspector-field">
                <span>{strings.inspector.endsDateLabel}</span>
                <DateField
                  label={strings.inspector.endsDateLabel}
                  dialogLabel={strings.datePicker.endsDialogLabel}
                  value={node.endsDate ?? ""}
                  onCommit={commitEndsDate}
                />
              </div>
              {endsDateError ? (
                <p role="alert" className="popover-error">
                  {endsDateError}
                </p>
              ) : null}
            </>
          ) : null}
          {/* 006.3: 预估分钟 input (undoable edit) + 按块时长填入 for timed
              blocks only (timeToMinutes handles the 24:00 day boundary). */}
          <label className="inspector-field">
            {strings.inspector.estimateLabel}
            <input
              // Remount on commit so the field reflects the persisted value.
              key={node.estimatedMinutes ?? ""}
              defaultValue={node.estimatedMinutes ?? ""}
              inputMode="numeric"
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
                if (e.key === "Escape") {
                  e.currentTarget.value =
                    node.estimatedMinutes === undefined ? "" : String(node.estimatedMinutes);
                  setEstimateError(null);
                  e.currentTarget.blur();
                }
              }}
              onBlur={(e) => commitEstimate(e.currentTarget)}
            />
          </label>
          {estimateError ? (
            <p role="alert" className="popover-error">
              {estimateError}
            </p>
          ) : null}
          {node.kind === "time_block" && node.startsAt && node.endsAt ? (
            <button
              type="button"
              className="inspector-fill-block"
              onClick={() => {
                setEstimateError(null);
                void onCommit(node.id, {
                  estimatedMinutes: timeToMinutes(node.endsAt!) - timeToMinutes(node.startsAt!),
                });
              }}
            >
              {strings.inspector.fillFromBlock}
            </button>
          ) : null}
          {/* 005.4: 实际/计划 for dated items with actual or planned time;
              hidden for date-level items with no actual minutes.
              006.3: an estimate takes precedence — 实际 X / 预估 Y 分钟, in
              warning color on over-estimate (actual strictly > estimated). */}
          {(() => {
            const progress = inspectorProgress(node, activeTimer, now);
            if (!progress) return null;
            const over = isOverEstimate(progress.actual, progress.estimatedMinutes);
            return (
              <p
                className={over ? "inspector-progress estimate-warning" : "inspector-progress"}
                data-testid="inspector-progress"
              >
                {progress.estimatedMinutes !== undefined
                  ? strings.inspector.progressEstimate(progress.actual, progress.estimatedMinutes)
                  : strings.inspector.progress(progress.actual, progress.planned)}
              </p>
            );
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

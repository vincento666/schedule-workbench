"use client";

import { useEffect, useRef, useState } from "react";
import type { Stage } from "@schedule-workbench/core";
import { formatDayZh, strings } from "../lib/strings";
import { Popover, type AnchorRect } from "./popover";
import { TimeRangeTrack } from "./time-range-track";

const kindOptions = [
  { value: "milestone", label: strings.inspector.kindNames.milestone },
  { value: "task", label: strings.inspector.kindNames.task },
  { value: "time_block", label: strings.inspector.kindNames.time_block },
] as const;

export type NodeKind = (typeof kindOptions)[number]["value"];

export interface ProjectChoice {
  id: string;
  title: string;
  colorToken: string;
}

export function NewNodePopover({
  anchor,
  projectTitle,
  projectColorToken,
  projects,
  date,
  stages,
  lockKind,
  initialStartsAt,
  initialEndsAt,
  undated,
  onSubmit,
  onClose,
}: {
  anchor: AnchorRect;
  /** Fixed project context (matrix cell create). */
  projectTitle?: string;
  projectColorToken?: string;
  /** Selectable projects (calendar views create, no project dimension). */
  projects?: ProjectChoice[];
  date: string;
  stages: Stage[];
  /** Week-agenda create: kind fixed to time_block with a prefilled range. */
  lockKind?: NodeKind;
  initialStartsAt?: string;
  initialEndsAt?: string;
  /** Inbox quick-add: no date context, the node is created undated. */
  undated?: boolean;
  onSubmit: (
    title: string,
    kind: NodeKind,
    stageId?: string,
    projectId?: string,
    startsAt?: string,
    endsAt?: string,
    toInbox?: boolean,
  ) => Promise<string | null>;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<NodeKind>(lockKind ?? "task");
  const [stageId, setStageId] = useState("");
  const [toInbox, setToInbox] = useState(false);
  const [startsAt, setStartsAt] = useState(initialStartsAt ?? "");
  const [endsAt, setEndsAt] = useState(initialEndsAt ?? "");
  const [projectId, setProjectId] = useState(projects?.[0]?.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const selectedProject = projects?.find((p) => p.id === projectId);
  const contextTitle = projectTitle ?? selectedProject?.title ?? "";
  const contextColor = projectColorToken ?? selectedProject?.colorToken ?? "blue";

  useEffect(() => inputRef.current?.focus(), []);

  async function submit() {
    const trimmed = title.trim();
    if (!trimmed) {
      setError(strings.newNode.titleRequired);
      return;
    }
    if (trimmed.length > 80) {
      setError(strings.newNode.titleTooLong);
      return;
    }
    // The TimeRangeTrack stages only valid PAIRED ranges (handles clamp
    // 15 minutes apart, end may reach 24:00), so an invalid range is
    // structurally impossible here — like in the inspector. startsAt/endsAt
    // are therefore both set or both empty.
    const hasRange = kind === "time_block" && Boolean(startsAt);
    setBusy(true);
    const serverError = await onSubmit(
      trimmed,
      kind,
      stageId || undefined,
      projectId || undefined,
      hasRange ? startsAt : undefined,
      hasRange ? endsAt : undefined,
      toInbox || undefined,
    );
    setBusy(false);
    if (serverError) {
      setError(serverError);
      return;
    }
    onClose();
  }

  return (
    <Popover
      anchor={anchor}
      label={strings.newNode.dialogLabel}
      onClose={onClose}
      // Wider than the default popover so the 00:00–24:00 track keeps the
      // inspector's density (005.UAT R3).
      width={320}
    >
      <form
        className="popover-form"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <div className="popover-context">
          <span
            className="popover-color-bar"
            style={{ background: `var(--project-${contextColor})` }}
            aria-hidden="true"
          />
          {contextTitle ? `${contextTitle}` : ""}
          {undated ? "" : ` · ${formatDayZh(date)}`}
        </div>
        {projects && projects.length > 0 ? (
          <label className="popover-field">
            {strings.projectField}
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              disabled={busy}
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="popover-field">
          {strings.newNode.titleField}
          <input
            ref={inputRef}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError(null);
            }}
            placeholder={strings.newNode.titlePlaceholder}
            disabled={busy}
          />
        </label>
        <div role="radiogroup" aria-label={strings.newNode.kindLabel} className="popover-kinds" hidden={lockKind !== undefined}>
          {kindOptions.map((option) => (
            <label key={option.value} className="popover-kind">
              <input
                type="radio"
                name="node-kind"
                value={option.value}
                checked={kind === option.value}
                onChange={() => setKind(option.value)}
                disabled={busy}
              />
              {option.label}
            </label>
          ))}
        </div>
        {kind === "time_block" ? (
          <div className="popover-field">
            <span>{strings.timeTrack.label}</span>
            {/* 005.UAT R3: the shared full-day track replaces the two text
                inputs. The range stays staged in local state until 创建 —
                no canonical write happens from the popover itself. */}
            <TimeRangeTrack
              startsAt={startsAt || null}
              endsAt={endsAt || null}
              onCommit={(patch) => {
                setStartsAt(patch.startsAt ?? "");
                setEndsAt(patch.endsAt ?? "");
                setError(null);
              }}
            />
          </div>
        ) : null}
        {stages.length > 0 ? (
          <label className="popover-field">
            {strings.stageManager.selectLabel}
            <select
              value={stageId}
              onChange={(e) => setStageId(e.target.value)}
              disabled={busy}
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
        {error ? (
          <p role="alert" className="popover-error">
            {error}
          </p>
        ) : null}
        {!undated && !lockKind ? (
          <label className="popover-inbox-option">
            <input
              type="checkbox"
              checked={toInbox}
              onChange={(e) => setToInbox(e.target.checked)}
              disabled={busy}
            />
            {strings.inbox.addToInbox}
          </label>
        ) : null}
        <div className="popover-actions">
          <button type="submit" className="popover-primary" disabled={busy}>
            {strings.newNode.create}
          </button>
        </div>
      </form>
    </Popover>
  );
}

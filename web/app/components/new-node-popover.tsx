"use client";

import { useEffect, useRef, useState } from "react";
import { Popover, type AnchorRect } from "./popover";

const kindOptions = [
  { value: "milestone", label: "Milestone" },
  { value: "task", label: "Task" },
  { value: "time_block", label: "Time block" },
] as const;

export type NodeKind = (typeof kindOptions)[number]["value"];

function formatDay(iso: string): string {
  const day = new Date(`${iso}T00:00:00Z`);
  return `${day.getUTCMonth() + 1}/${day.getUTCDate()}`;
}

export function NewNodePopover({
  anchor,
  projectTitle,
  projectColorToken,
  date,
  onSubmit,
  onClose,
}: {
  anchor: AnchorRect;
  projectTitle: string;
  projectColorToken: string;
  date: string;
  onSubmit: (title: string, kind: NodeKind) => Promise<string | null>;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<NodeKind>("task");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => inputRef.current?.focus(), []);

  async function submit() {
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Title is required");
      return;
    }
    if (trimmed.length > 80) {
      setError("Title must be 80 characters or fewer");
      return;
    }
    setBusy(true);
    const serverError = await onSubmit(trimmed, kind);
    setBusy(false);
    if (serverError) {
      setError(serverError);
      return;
    }
    onClose();
  }

  return (
    <Popover anchor={anchor} label="New node" onClose={onClose}>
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
            style={{ background: `var(--project-${projectColorToken})` }}
            aria-hidden="true"
          />
          {projectTitle} · {formatDay(date)}
        </div>
        <label className="popover-field">
          Title
          <input
            ref={inputRef}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError(null);
            }}
            placeholder="New node"
            disabled={busy}
          />
        </label>
        <div role="radiogroup" aria-label="Kind" className="popover-kinds">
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
        {error ? (
          <p role="alert" className="popover-error">
            {error}
          </p>
        ) : null}
        <div className="popover-actions">
          <button type="submit" className="popover-primary" disabled={busy}>
            Create
          </button>
        </div>
      </form>
    </Popover>
  );
}

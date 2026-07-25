"use client";

import { useEffect, useRef, useState } from "react";
import { Popover, type AnchorRect } from "./popover";

export function NewProjectPopover({
  anchor,
  existingTitles,
  onSubmit,
  onClose,
}: {
  anchor: AnchorRect;
  existingTitles: string[];
  onSubmit: (title: string) => Promise<string | null>;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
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
    if (trimmed.length > 40) {
      setError("Title must be 40 characters or fewer");
      return;
    }
    if (existingTitles.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setError(`A project named "${trimmed}" already exists`);
      return;
    }
    setBusy(true);
    const serverError = await onSubmit(trimmed);
    setBusy(false);
    if (serverError) {
      setError(serverError);
      return;
    }
    onClose();
  }

  return (
    <Popover anchor={anchor} label="New project" onClose={onClose}>
      <form
        className="popover-form"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <label className="popover-field">
          Title
          <input
            ref={inputRef}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError(null);
            }}
            maxLength={80}
            placeholder="Project name"
            disabled={busy}
          />
        </label>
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

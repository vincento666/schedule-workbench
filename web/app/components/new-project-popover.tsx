"use client";

import { useEffect, useRef, useState } from "react";
import { strings } from "../lib/strings";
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
      setError(strings.newProject.titleRequired);
      return;
    }
    if (trimmed.length > 40) {
      setError(strings.newProject.titleTooLong);
      return;
    }
    if (existingTitles.some((t) => t.toLowerCase() === trimmed.toLowerCase())) {
      setError(strings.newProject.duplicate(trimmed));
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
    <Popover anchor={anchor} label={strings.newProject.dialogLabel} onClose={onClose}>
      <form
        className="popover-form"
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <label className="popover-field">
          {strings.newProject.titleField}
          <input
            ref={inputRef}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError(null);
            }}
            maxLength={80}
            placeholder={strings.newProject.titlePlaceholder}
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
            {strings.newProject.create}
          </button>
        </div>
      </form>
    </Popover>
  );
}

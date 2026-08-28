"use client";

import { useState } from "react";
import { strings } from "../lib/strings";
import { Popover, type AnchorRect } from "./popover";

/**
 * Workspace settings (005.6): currently a single 每日容量 field. Commits on
 * Enter/blur with inline validation (positive integer), mirroring the
 * inspector pattern: invalid input shows a role=alert line and reverts to the
 * last committed value without persisting. Settings are workspace config, not
 * item data — commits deliberately do NOT go on the undo stack.
 */
export function SettingsPopover({
  anchor,
  capacity,
  onCommit,
  onClose,
}: {
  anchor: AnchorRect;
  /** Effective capacity (the 480 fallback already applied by the caller). */
  capacity: number;
  onCommit: (minutes: number) => Promise<boolean>;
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
        {error ? (
          <p role="alert" className="popover-error">
            {error}
          </p>
        ) : null}
      </div>
    </Popover>
  );
}

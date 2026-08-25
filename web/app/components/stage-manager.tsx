"use client";

import { useState } from "react";
// Value imports in this client component must use subpath exports: the core
// barrel pulls in the node:fs storage layer, which cannot bundle for the
// browser.
import { stageColorTokens } from "@schedule-workbench/core/stage";
import type { Stage, StageColorToken } from "@schedule-workbench/core";
import { strings } from "../lib/strings";
import { Popover, type AnchorRect } from "./popover";

export function StageManagerPopover({
  anchor,
  stages,
  onAdd,
  onRename,
  onRecolor,
  onMove,
  onDelete,
  onClose,
}: {
  anchor: AnchorRect;
  stages: Stage[];
  onAdd: (title: string) => Promise<void>;
  onRename: (stageId: string, title: string) => Promise<void>;
  onRecolor: (stageId: string, colorToken: StageColorToken) => Promise<void>;
  onMove: (stageId: string, direction: "up" | "down") => Promise<void>;
  onDelete: (stageId: string) => Promise<void>;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    const trimmed = title.trim();
    if (!trimmed) return;
    setBusy(true);
    await onAdd(trimmed);
    setBusy(false);
    setTitle("");
  }

  function commitRename(stage: Stage, value: string) {
    const trimmed = value.trim();
    if (!trimmed || trimmed === stage.title) return;
    void onRename(stage.id, trimmed);
  }

  return (
    <Popover anchor={anchor} label={strings.stageManager.title} onClose={onClose}>
      <div className="popover-form">
        {stages.length === 0 ? (
          <p className="stage-empty">{strings.stageManager.empty}</p>
        ) : (
          <ul className="stage-list">
            {stages.map((stage, index) => (
              <li key={stage.id} className="stage-row">
                <span
                  className="stage-dot"
                  style={{ background: `var(--stage-${stage.colorToken})` }}
                  aria-hidden="true"
                />
                <input
                  key={`${stage.id}:${stage.title}`}
                  className="stage-rename"
                  aria-label={`${strings.stageManager.renameLabel} ${stage.title}`}
                  defaultValue={stage.title}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.currentTarget.blur();
                    }
                  }}
                  onBlur={(e) => commitRename(stage, e.currentTarget.value)}
                />
                <button
                  type="button"
                  className="stage-move"
                  aria-label={`${strings.stageManager.moveUp} ${stage.title}`}
                  disabled={index === 0}
                  onClick={() => void onMove(stage.id, "up")}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="stage-move"
                  aria-label={`${strings.stageManager.moveDown} ${stage.title}`}
                  disabled={index === stages.length - 1}
                  onClick={() => void onMove(stage.id, "down")}
                >
                  ↓
                </button>
                <button
                  type="button"
                  className="stage-move stage-delete"
                  aria-label={`${strings.stageManager.delete} ${stage.title}`}
                  onClick={() => void onDelete(stage.id)}
                >
                  ×
                </button>
                <span
                  role="group"
                  aria-label={`${stage.title} ${strings.stageManager.colorLabel}`}
                  className="stage-palette"
                >
                  {stageColorTokens.map((token) => (
                    <button
                      key={token}
                      type="button"
                      className="stage-swatch"
                      aria-label={`${stage.title} ${strings.stageManager.color} ${strings.stageColors[token]}`}
                      aria-pressed={stage.colorToken === token}
                      style={{ background: `var(--stage-${token})` }}
                      onClick={() => void onRecolor(stage.id, token)}
                    />
                  ))}
                </span>
              </li>
            ))}
          </ul>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <label className="popover-field">
            {strings.stageManager.addPlaceholder}
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={strings.stageManager.addPlaceholder}
              disabled={busy}
            />
          </label>
          <div className="popover-actions">
            <button type="submit" className="popover-primary" disabled={busy || !title.trim()}>
              {strings.stageManager.add}
            </button>
          </div>
        </form>
      </div>
    </Popover>
  );
}

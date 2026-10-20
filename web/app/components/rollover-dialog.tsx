"use client";

import { useEffect, useRef } from "react";
import { statusGlyph, type FixtureNode } from "../fixtures";
import { formatDateRangeZh, strings } from "../lib/strings";

export interface RolloverRow {
  id: string;
  title: string;
  /** ISO plain date (overdue: strictly before today). */
  date: string;
  /**
   * 009.2: the item's end date, when it has one. The overdue rule is
   * span-aware (`isOverdueBefore` judges by `endsDate ?? date`), so a row that
   * showed only the start date could read as if the item ended before it
   * began. The range is rendered with the same helper the table view uses.
   */
  endsDate?: string;
  projectTitle: string;
  /** 005 UAT R1-3: kind chip and status glyph in the row's meta/title lines. */
  kind: FixtureNode["kind"];
  status: FixtureNode["status"];
}

export type RolloverAction = "today" | "tomorrow" | "done" | "inbox";

/**
 * 005.5 rollover disposition dialog. One modal per workspace open listing
 * every overdue (plainDate < today, status ≠ done) item; each row offers the
 * four dispositions. Unlike the anchored Popover this is a true modal — it
 * closes only via a disposition or 暂不处理 (Escape), never on outside click.
 */
export function RolloverDialog({
  rows,
  onAction,
  onDismiss,
}: {
  rows: RolloverRow[];
  onAction: (itemId: string, action: RolloverAction) => void;
  onDismiss: () => void;
}) {
  // Capture-phase like Popover so the key is not also handled by an element
  // below the overlay; Escape is exactly 暂不处理.
  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        onDismiss();
      }
    }
    document.addEventListener("keydown", onKeyDown, true);
    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [onDismiss]);

  const dismissRef = useRef<HTMLButtonElement>(null);

  // Initial focus goes to the non-destructive default (暂不处理) so keyboard
  // users land inside the dialog; on close, focus returns to whatever had it
  // before the dialog opened (if that element is still mounted — otherwise
  // the browser falls back to body on its own). No focus trap by design.
  useEffect(() => {
    const previous =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dismissRef.current?.focus();
    return () => {
      if (previous?.isConnected) previous.focus();
    };
  }, []);

  return (
    <div className="rollover-overlay">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={strings.rollover.dialogLabel}
        className="rollover-dialog"
      >
        <p className="rollover-description">{strings.rollover.description}</p>
        <ul className="rollover-list">
          {rows.map((row) => (
            <li key={row.id} className="rollover-row">
              <div className="rollover-row-info">
                <span className="rollover-row-title">
                  <span className="rollover-row-glyph" aria-hidden="true">
                    {statusGlyph[row.status]}
                  </span>
                  {row.title}
                </span>
                <span className="rollover-row-meta">
                  {formatDateRangeZh(row.date, row.endsDate)} ·{" "}
                  {strings.inspector.kindNames[row.kind]} ·{" "}
                  {row.projectTitle}
                </span>
              </div>
              <div className="rollover-row-actions">
                <button type="button" onClick={() => onAction(row.id, "today")}>
                  {strings.rollover.toToday}
                </button>
                <button type="button" onClick={() => onAction(row.id, "tomorrow")}>
                  {strings.rollover.toTomorrow}
                </button>
                <button type="button" onClick={() => onAction(row.id, "done")}>
                  {strings.rollover.markDone}
                </button>
                <button type="button" onClick={() => onAction(row.id, "inbox")}>
                  {strings.rollover.toInbox}
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="rollover-footer">
          <button
            type="button"
            className="rollover-dismiss"
            onClick={onDismiss}
            ref={dismissRef}
          >
            {strings.rollover.dismiss}
          </button>
        </div>
      </div>
    </div>
  );
}

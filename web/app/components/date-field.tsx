"use client";

import { useEffect, useRef, useState } from "react";
import { addDays, addMonths, monthGridWeeks, todayIso } from "../lib/month-grid";
import { formatDayZh, strings } from "../lib/strings";

/**
 * Inspector date field (005.UAT R2, prototype 方案 D): a button showing the
 * zh-CN date that opens a month-grid popover. The popover follows the APG
 * date-picker dialog pattern: role=dialog with an accessible name, a
 * role=grid day matrix with a roving tabindex (exactly one focusable cell),
 * full arrow/Home/End/PageUp/PageDown keyboard navigation, and focus return
 * to the trigger on close. All commits (pick, 清除日期) go through the
 * caller's undoable seam; outside-pointerdown and Escape close without
 * committing.
 */
export function DateField({
  value,
  label,
  dialogLabel,
  onCommit,
}: {
  /** ISO plain date (YYYY-MM-DD); "" when unscheduled. */
  value: string;
  /** Accessible name of the trigger button. */
  label: string;
  /** 007.3: the 结束日期 reuse gives the popover its own accessible name. */
  dialogLabel?: string;
  /** "" clears the date (the inspector also clears the time range). */
  onCommit: (iso: string) => void;
}) {
  const [open, setOpen] = useState(false);
  // The grid's focus date: drives the roving tabindex and the shown month.
  const [focusDate, setFocusDate] = useState<string>(todayIso());
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  const [focusYear = 1970, focusMonth = 1] = focusDate.split("-").map(Number);
  const weeks = monthGridWeeks(focusYear, focusMonth);
  const today = todayIso();

  function openDialog() {
    setFocusDate(value || todayIso());
    setOpen(true);
  }

  function closeDialog(refocus: boolean) {
    setOpen(false);
    if (refocus) triggerRef.current?.focus();
  }

  function pick(iso: string) {
    onCommit(iso);
    closeDialog(true);
  }

  function clear() {
    onCommit("");
    closeDialog(true);
  }

  // Focus the roving-tabindex cell whenever it moves (open, arrow keys,
  // month shifts). querySelector keeps this simple — the cell is keyed by
  // its ISO date.
  useEffect(() => {
    if (!open) return;
    dialogRef.current
      ?.querySelector<HTMLElement>(`[role="gridcell"][data-date="${focusDate}"]`)
      ?.focus();
  }, [open, focusDate]);

  // Outside-pointerdown closes without committing; Escape is handled at the
  // grid level so focus return stays in one place.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (
        !dialogRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        closeDialog(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open]);

  function onGridKeyDown(event: React.KeyboardEvent) {
    // Base navigation/picking on the event target's cell, not focusDate
    // state: the two match during arrow navigation, but a programmatically
    // focused cell must still be the one Enter picks.
    const base = (event.target as HTMLElement).dataset.date ?? focusDate;
    const move = (next: string) => {
      event.preventDefault();
      setFocusDate(next);
    };
    switch (event.key) {
      case "ArrowLeft":
        move(addDays(base, -1));
        return;
      case "ArrowRight":
        move(addDays(base, 1));
        return;
      case "ArrowUp":
        move(addDays(base, -7));
        return;
      case "ArrowDown":
        move(addDays(base, 7));
        return;
      case "Home": {
        // Week start (Monday).
        const dow = (new Date(`${base}T00:00:00Z`).getUTCDay() + 6) % 7;
        move(addDays(base, -dow));
        return;
      }
      case "End": {
        const dow = (new Date(`${base}T00:00:00Z`).getUTCDay() + 6) % 7;
        move(addDays(base, 6 - dow));
        return;
      }
      case "PageUp":
        move(addMonths(base, event.shiftKey ? -12 : -1));
        return;
      case "PageDown":
        move(addMonths(base, event.shiftKey ? 12 : 1));
        return;
      case "Enter":
      case " ":
        // The focused cell is a button; prevent its native activation so the
        // commit path stays single.
        event.preventDefault();
        pick(base);
        return;
      default:
    }
  }

  // Escape closes without committing and returns focus to the trigger.
  // Bound at the dialog level so it also works when the nav/clear buttons
  // hold focus (the grid handler only covers the day cells).
  function onDialogKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDialog(true);
    }
  }

  return (
    <div className="date-field">
      <button
        ref={triggerRef}
        type="button"
        className="date-field-trigger"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => (open ? closeDialog(false) : openDialog())}
      >
        {value ? formatDayZh(value) : strings.datePicker.placeholder}
        <span className="date-field-caret" aria-hidden="true">
          ▾
        </span>
      </button>
      {open ? (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={dialogLabel ?? strings.datePicker.dialogLabel}
          className="date-picker"
          onKeyDown={onDialogKeyDown}
        >
          <div className="date-picker-nav">
            <button
              type="button"
              aria-label={strings.datePicker.prevMonth}
              onClick={() => setFocusDate(addMonths(focusDate, -1))}
            >
              ‹
            </button>
            <span className="date-picker-title" aria-live="polite">
              {strings.datePicker.monthTitle(focusYear, focusMonth)}
            </span>
            <button
              type="button"
              aria-label={strings.datePicker.nextMonth}
              onClick={() => setFocusDate(addMonths(focusDate, 1))}
            >
              ›
            </button>
          </div>
          <div role="grid" className="date-picker-grid" onKeyDown={onGridKeyDown}>
            <div role="row" className="date-picker-weekdays">
              {strings.datePicker.weekdaysShort.map((w) => (
                <span key={w} role="columnheader">
                  {w}
                </span>
              ))}
            </div>
            {weeks.map((week) => (
              <div role="row" key={week[0]} className="date-picker-week">
                {week.map((iso) => {
                  const inMonth = iso.slice(5, 7) === String(focusMonth).padStart(2, "0");
                  const cls = [
                    "date-picker-day",
                    inMonth ? "" : "date-picker-day-out",
                    iso === today ? "date-picker-day-today" : "",
                    iso === value ? "date-picker-day-selected" : "",
                  ]
                    .filter(Boolean)
                    .join(" ");
                  return (
                    <button
                      key={iso}
                      type="button"
                      role="gridcell"
                      className={cls}
                      data-date={iso}
                      aria-label={formatDayZh(iso)}
                      aria-selected={iso === value}
                      tabIndex={iso === focusDate ? 0 : -1}
                      onClick={() => pick(iso)}
                    >
                      {Number(iso.slice(8, 10))}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
          <button type="button" className="date-picker-clear" onClick={clear}>
            {strings.datePicker.clear}
          </button>
        </div>
      ) : null}
    </div>
  );
}

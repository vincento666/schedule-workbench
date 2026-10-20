## Context

The rollover dialog lists the overdue items and offers a disposition for each. Which items are
overdue is decided by `isOverdueBefore` — a span is overdue when its END is before today, not when
its start is. The row's label, however, rendered only the start date.

The table view had already solved the same problem: `formatDateRangeZh(date, endsDate)` renders
`M/D–M/D` for a span and the long single-date form otherwise. Two surfaces reading the same record
disagreed.

## Goals / Non-Goals

**Goals:**

- The panel says what the rule already means: a span shows its range.
- One formatter for both surfaces.

**Non-Goals:**

- No change to the overdue rule, to the dispositions, to the dismissal, or to the row layout.
- No new string and no new chrome.

## Decisions

**Reuse `formatDateRangeZh` rather than write a second range formatter.** The table view's
formatter already encodes the product decision (short `M/D–M/D` for a span, the long `M月D日` for a
single day, and `endsDate == date` staying a single day). A second formatter would be a second
place for the two surfaces to drift.

**The row carries the end date; the dialog formats it.** The row type is the dialog's input
contract, and the end date is part of the item's context, so it belongs on the row rather than
being pre-formatted into a string by the caller. That keeps the formatting decision in the
component that renders it.

**A span is only listed when its END is overdue.** The rule is unchanged: a span ending today or
later is not in the dialog at all. The fix is about the label, not about membership.

## Risks / Trade-offs

- [The single-day label could change] → `formatDateRangeZh` returns the long single-date form
  when there is no end date, and the 005.x rollover pins assert "7月21日"; a new e2e pins the
  single-day case next to the span case, and the mutation proof shows the span pin and the
  single-day pin failing independently.
- [A wider label could break the row layout] → the range is slightly WIDER than the single-day
  long form ("7/18–7/20" is 9 columns, "7月18日" is 7) and far narrower than the long form on
  both ends ("7月18日–7月20日"), and the row's meta line is not width-constrained.

# rollover capability specification

## Purpose

The rollover dialog's current delivered behavior — the modal that opens on workspace open and
lists the overdue items with a disposition for each. This is the **current truth** store for the
capability; slice specs under `specs/` remain the acceptance contracts and delivery evidence.

Entry point: `web/app/components/rollover-dialog.tsx`, the row list is built by
`web/app/prototype/use-rollover.ts`.
## Requirements
### Requirement: The dialog lists the overdue items

The rollover dialog SHALL list every dated, unfinished item that is overdue, once, and SHALL offer
a disposition for each.

#### Scenario: Overdue is decided by the span's end
- **WHEN** an item's `endsDate ?? date` is before today
- **THEN** the item is listed as overdue
- **AND** an item whose end is today or later is not listed

#### Scenario: Undated and finished items are not listed
- **WHEN** the inbox holds an undated item, or an item is already done
- **THEN** neither appears in the dialog

#### Scenario: Each item is listed once
- **WHEN** the dialog opens
- **THEN** every overdue item has exactly one row

### Requirement: Each row shows the item's context

A rollover row SHALL show the item's title, its status glyph, its date or date range, its kind and
its project.

#### Scenario: A single-day row shows one date
- **WHEN** a row is shown for an item with no end date, or with an end date equal
  to its start date
- **THEN** the date shown is the item's `plainDate`

#### Scenario: A spanning row shows the range
- **WHEN** a row is shown for an item whose `endsDate` is after its `plainDate`
- **THEN** the date shown is the item's range, in the same `M/D–M/D` form the table view's date
  column uses
- **AND** the start date alone is not shown

### Requirement: Each row offers a disposition

Each rollover row SHALL offer the four dispositions — 改期今天, 改期明天, 标记完成, 收回收件箱 —
and the dialog SHALL close on a disposition.

#### Scenario: 改期今天 moves the item to today
- **WHEN** a user picks 改期今天 on a row
- **THEN** the item's date becomes today
- **AND** for a spanning item its end moves with it, so the span's length is preserved
- **AND** the change is undoable

#### Scenario: 改期明天 moves the item to tomorrow
- **WHEN** a user picks 改期明天 on a row
- **THEN** the item's date becomes tomorrow, with a spanning item's end moving with it

#### Scenario: 标记完成 finishes the item
- **WHEN** a user picks 标记完成 on a row
- **THEN** the item's status becomes done
- **AND** its dates are preserved — a finished item simply stops being listed,
  because the dialog filters by status

#### Scenario: 收回收件箱 unschedules the item
- **WHEN** a user picks 收回收件箱 on a row
- **THEN** the item loses its dates and becomes an inbox item, with a spanning item's end cleared
  in the same change

### Requirement: The dialog can be dismissed

The rollover dialog SHALL close without changing anything when the user dismisses it, and SHALL NOT
close on a click outside it.

#### Scenario: 暂不处理 dismisses the dialog
- **WHEN** a user picks 暂不处理
- **THEN** the dialog closes and no item is changed

#### Scenario: Escape dismisses the dialog
- **WHEN** the user presses Escape
- **THEN** the dialog closes and no item is changed

#### Scenario: An outside click does not dismiss the dialog
- **WHEN** the user clicks outside the dialog
- **THEN** the dialog stays open


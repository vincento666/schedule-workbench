# timeline-view capability specification

## Purpose

The timeline view's current delivered behavior, consolidated across slices 006 (table, timeline &
estimates), 007 (multi-day items & true Gantt) and 008.2 (the timeline honors the workspace's
`weekStart`). This is the **current truth** store for the capability; slice specs under `specs/`
remain the acceptance contracts and delivery evidence.

Entry point: `web/app/components/timeline-view.tsx`, geometry in
`web/app/lib/timeline-layout.ts`.
## Requirements
### Requirement: Week column layout

The timeline SHALL render exactly seven day columns for the visible week, with one row per dated
item whose span intersects that week. The columns SHALL start on the workspace's `weekStart` day, so
the timeline agrees with the month grid and the week agenda about which day the week starts.

#### Scenario: Columns follow the workspace week start
- **WHEN** the timeline view is shown for any week
- **THEN** it presents seven columns ordered from the workspace's `weekStart` day
- **AND** for `weekStart: "monday"` the order is Monday through Sunday
- **AND** for `weekStart: "sunday"` the order is Sunday through Saturday
- **AND** a Sunday is the first day of its own week under `weekStart: "sunday"`

#### Scenario: Rows intersect the visible week
- **WHEN** an item's span is `date` … `endsDate ?? date`
- **THEN** it gets a row if and only if that range intersects the visible week
- **AND** undated inbox items get no row

#### Scenario: Row ordering
- **WHEN** multiple items are dated
- **THEN** rows are ordered by `plainDate`, then by `startsAt`

### Requirement: Single-day bars

A non-spanning item SHALL render one bar inside its own day cell, proportionally clipped by its
times.

#### Scenario: Undated-time bar fills the day column
- **WHEN** an item has no `startsAt`/`endsAt`
- **THEN** its bar fills the width of its day column

#### Scenario: Timed bar is proportionally clipped
- **WHEN** a `time_block` runs 09:00–10:30
- **THEN** its bar starts at the 09:00 proportion of the cell and ends at the 10:30 proportion

#### Scenario: Readable width floor
- **WHEN** a clipped bar would render narrower than 56 CSS pixels
- **THEN** it is rendered at 56 pixels and its `left` is clamped so it cannot overflow the track
  (carried from 006.UAT R4)

#### Scenario: Time blocks offer no resize handles
- **WHEN** the item is a `time_block`
- **THEN** the bar exposes no edge-resize handle

### Requirement: Spanning bars cross day columns

An item whose `endsDate` is after its `plainDate` SHALL render as ONE continuous bar spanning
its covered columns within the row track, instead of one bar per day cell.

#### Scenario: Untimed span fills every covered column
- **WHEN** a task spans 2026-10-15 to 2026-10-18 with no times
- **THEN** one bar covers every covered column of the visible week continuously
- **AND** with `weekStart: "monday"` that is the four columns 10-15 … 10-18
- **AND** with `weekStart: "sunday"` the visible week is 10-11 … 10-17, so the bar covers
  10-15 … 10-17 and continues past the week end

#### Scenario: Timed span is clipped on its first and last day only
- **WHEN** a task spans 2026-10-14 to 2026-10-16 with `startsAt` 14:00 and `endsAt` 10:00
- **THEN** the bar begins at the 14:00 proportion of the 10-14 column, fills 10-15 fully, and
  ends at the 10:00 proportion of the 10-16 column

#### Scenario: Span beyond the visible week is clamped
- **WHEN** an item starts before the visible week and ends inside it
- **THEN** the bar begins at the track's left edge and carries the continuation-before marker

#### Scenario: Continuation ends are squared
- **WHEN** a bar continues past its true start or end
- **THEN** rounded corners appear only at the bar's true start and end; continuation ends render
  square

### Requirement: Span interaction

A spanning bar SHALL be movable as a whole and resizable at both edges, with every change
persisted and undoable.

#### Scenario: Whole-bar drag preserves span length
- **WHEN** a user drags a spanning bar onto another day column
- **THEN** both `plainDate` and `endsDate` shift by the same number of days, so the bar's length
  in days is unchanged

#### Scenario: Edge resize edits the corresponding date
- **WHEN** a user drags the left edge handle
- **THEN** `plainDate` changes and `endsDate` is preserved
- **AND WHEN** they drag the right edge handle
- **THEN** `endsDate` changes and `plainDate` is preserved

#### Scenario: Shrinking to one day clears the span end
- **WHEN** an edge resize brings `endsDate` down to `plainDate`
- **THEN** the item is returned to a single day and `endsDate` is cleared

#### Scenario: Only task and milestone spans are resizable
- **WHEN** the bar belongs to a `time_block`
- **THEN** no resize handle is rendered

#### Scenario: Every timeline change is undoable
- **WHEN** a user drags or resizes a bar
- **THEN** the change persists across reload and can be reverted through the undo stack, which
  restores both `plainDate` and `endsDate`

#### Scenario: Drag targets resolve by pointer hit-testing
- **WHEN** a drag preview is shown or a drop is committed
- **THEN** the target day column is resolved by hit-testing the pointer against the day columns,
  never from a stale drag-overlay state

### Requirement: Excluded from the timeline

The timeline SHALL NOT offer drag-to-create and SHALL NOT render undated items.

#### Scenario: No drag-to-create
- **WHEN** a user drags over empty timeline space
- **THEN** no item is created; creation happens only through the create popover

#### Scenario: Undated items are not shown
- **WHEN** the inbox holds undated items
- **THEN** the timeline shows no row for them


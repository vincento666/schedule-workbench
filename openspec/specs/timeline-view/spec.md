# timeline-view capability specification

## Purpose

The timeline view's current delivered behavior, consolidated across slices 006 (table, timeline &
estimates), 007 (multi-day items & true Gantt), 008.2 (the timeline honors the workspace's
`weekStart`) and 011 (011.1's one continuous wall-clock axis over the visible week and 011.2's
wall-clock drag and tick-granular resize). This is the **current truth** store for the capability;
slice specs under `specs/` remain the acceptance contracts and delivery evidence.

Entry point: `web/app/components/timeline-view.tsx`, geometry in
`web/app/lib/timeline-layout.ts`.
## Requirements
### Requirement: Week column layout

The timeline SHALL render the visible week as ONE continuous wall-clock axis — 00:00 on the week's
first day to 24:00 on the seventh — whose seven days are equal, adjacent segments, with one row per
dated item whose span intersects that week. The axis SHALL start on the workspace's `weekStart`
day, so the timeline agrees with the month grid and the week agenda about which day the week
starts.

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
- **THEN** rows are ordered by `plainDate`, then by `startsAt` — unless the user has rearranged the
  visible week, in which case the rows keep the order the user arranged
- **AND** a week the user has never rearranged is ordered by `plainDate`, then by `startsAt`

#### Scenario: The seven days are equal, adjacent segments of one axis
- **WHEN** the timeline renders the visible week
- **THEN** the seven day segments have exactly the same width
- **AND** no gutter separates two of them — the boundary between two days is drawn on the axis
- **AND** the seven segments together are the whole axis

#### Scenario: The axis scrolls horizontally
- **WHEN** the axis is wider than the viewport
- **THEN** it scrolls horizontally
- **AND** the header's date labels scroll in lockstep with the rows
- **AND** the view opens scrolled so the current day starts at the RIGHT EDGE of the fixed label
  column AS FAR AS THE AXIS CAN REACH — that column covers the axis's own left edge, so the current
  day is the first segment the user can see
- **AND** on the last day of the visible week the axis is at its maximum scroll and the current day
  is the LAST visible segment

#### Scenario: The rows live in a rowgroup
- **WHEN** the timeline renders its rows
- **THEN** the scrollport that holds the rows has the `rowgroup` role, so the day columnheaders
  keep their required row → rowgroup → grid ancestry
- **AND** the empty state is rendered OUTSIDE that rowgroup — a rowgroup holding no rows trips
  `aria-required-children`

#### Scenario: Only a manual gesture reorders the rows
- **WHEN** an item's start time changes by any route other than a manual reorder gesture — an
  inspector edit, an edge resize or an undo
- **THEN** the row order does not change

#### Scenario: A block drag's vertical component moves the row
- **WHEN** a user drags a block vertically into another row
- **THEN** the block takes that row's position and the rows between shift to make room
- **AND** the horizontal component of the same gesture still moves the block in time
- **AND** a vertical displacement of at most 8 CSS pixels changes the time alone — 8 pixels is the
  threshold, and a displacement of exactly 8 pixels does not move the row

#### Scenario: The row title reorders without touching the time
- **WHEN** a user drags a row's title vertically onto another row
- **THEN** the row is reordered
- **AND** the item's `plainDate`, `startsAt` and `endsAt` are unchanged

#### Scenario: The row order persists
- **WHEN** the user has rearranged the rows of a week
- **THEN** a reload shows the same rows in the same order
- **AND** the order is persisted in ONE optional field on the item, beside the item's other optional
  fields — no `schemaVersion` bump and no migration
- **AND** a workspace whose items carry no such field keeps the derived order and has nothing
  written until the user rearranges it

#### Scenario: A rank belongs to the week it was made in
- **WHEN** the user rearranges the rows of a week
- **THEN** that week's items each carry a rank, and the rank records the week as well as the
  position
- **AND** every other week keeps the derived order until it is rearranged in turn
- **AND** an item that changes week by another route is un-ranked in its new week and joins it by
  the derived order among that week's un-ranked items

#### Scenario: No other surface's order changes
- **WHEN** the user rearranges the timeline's rows
- **THEN** the table view, the week agenda and the month grid keep their own ordering

### Requirement: Single-day bars

A non-spanning item SHALL render ONE bar placed against the axis — not against a day cell — with
its extent mapped linearly from its start and end instants.

#### Scenario: Undated-time bar fills its day segment
- **WHEN** an item has no `startsAt`/`endsAt`
- **THEN** its bar fills exactly one day segment of the axis (00:00 → 24:00 of its date)

#### Scenario: Timed bar is proportionally clipped
- **WHEN** a `time_block` runs 09:00–10:30
- **THEN** its bar starts at the 09:00 instant of the axis and ends at the 10:30 instant
- **AND** its width is its duration's share of the whole week, whatever day it sits on

#### Scenario: Readable width floor (16px)
- **WHEN** a clipped bar would render narrower than 16 CSS pixels
- **THEN** it is rendered at 16 pixels — the width the status glyph needs, its reason having moved
  to the left column — and its `left` is clamped so it cannot overflow the track
- **AND** a bar wider than the floor keeps exactly its duration's width
- **AND** the floor is TWO grid steps at every tier, so a bar below it is stretched rather than
  exact: at the default 30min tier a 30-minute bar is 8 CSS pixels wide and renders at 16 (the
  width of 60 minutes), and at the 1h tier even a 60-minute bar renders at 16 (1/84 of the axis,
  not 1/168)
- **AND** a bar at or above the floor is exact — a 60-minute bar is exactly 1/168 of the axis at
  the default 30min tier and at the 15min tier

#### Scenario: A timed item exposes edge handles
- **WHEN** the item carries a wall-clock time range — a `time_block` included
- **THEN** its bar exposes an edge-resize handle at both of its edges
- **AND** a `time_block` WITHOUT a time range exposes none — it may not carry `endsDate`, and it
  occupies its whole day

### Requirement: Span interaction

A spanning bar SHALL be movable as a whole and resizable at both edges, with every change
persisted and undoable.

#### Scenario: Whole-bar drag preserves span length
- **WHEN** a user drags a spanning bar onto another day column
- **THEN** both `plainDate` and `endsDate` shift by the same number of days, so the bar's length
  in days is unchanged
- **AND** the span's time of day is unchanged

#### Scenario: A date-level span's edge resize edits the corresponding date
- **WHEN** a user drags the left edge handle of a DATE-LEVEL SPAN
- **THEN** `plainDate` changes and `endsDate` is preserved
- **AND WHEN** they drag the right edge handle
- **THEN** `endsDate` changes and `plainDate` is preserved
- **AND** the resize is day-granular — a TIMED item's edge resize is tick-granular, as "A timed
  span's edge resize is tick-granular" states
- **AND** a SINGLE-DAY date-level item has no left edge handle at all — only its right edge is
  draggable

#### Scenario: Shrinking a date-level span to one day clears the span end
- **WHEN** an edge resize brings a DATE-LEVEL span's `endsDate` down to its `plainDate`
- **THEN** the item is returned to a single day and `endsDate` is cleared

#### Scenario: Every timeline change is undoable
- **WHEN** a user drags or resizes a bar
- **THEN** the change persists across reload and can be reverted through the undo stack, which
  restores both `plainDate` and `endsDate`
- **AND** for a timed item it restores `startsAt` and `endsAt` as well

#### Scenario: Drag targets resolve by pointer hit-testing
- **WHEN** a drag preview is shown or a drop is committed
- **THEN** the target is resolved by hit-testing the pointer against the axis, never from a stale
  drag-overlay state
- **AND** it resolves to an INSTANT — a date and a minute on the axis — not to a date alone

#### Scenario: A timed item's drag follows the pointer on the wall clock
- **WHEN** a user drags a timed item
- **THEN** its start instant moves to follow the pointer, snapped to the currently selected tier
- **AND** its duration is preserved — the end instant moves by the same delta
- **AND** the change is persisted and undoable
- **AND** that is a SINGLE-DAY item's drag: a timed item that spans MULTIPLE DAYS is the
  carve-out — it shifts as a whole, by whole days, so its `plainDate` and `endsDate` move by the
  same number of days and its length in days AND its time of day are both unchanged, exactly as
  "Whole-bar drag preserves span length" states
- **AND** such a timed span's exact times stay editable through the tier-granular edge handles

#### Scenario: A date-level item keeps its day-granularity drag
- **WHEN** a user drags an item that carries no time range
- **THEN** the item moves by whole days and gains no time of day

#### Scenario: A timed span's edge resize is tick-granular
- **WHEN** a user drags the edge handle of a timed item
- **THEN** that edge moves along the wall clock, snapped to the currently selected tier
- **AND** the item keeps a minimum duration of one tier interval
- **AND** a same-day timed block stays inside its own day — a `time_block` may not carry
  `endsDate`, and a same-day range requires `endsAt` after `startsAt`
- **AND** a timed multi-day span's start stays on its first day and its end on its last day

#### Scenario: A timed bar's whole-bar drag shows a landing ghost
- **WHEN** a user drags a TIMED bar as a whole inside the timeline
- **THEN** a ghost shows where the bar would land if the pointer were released now
- **AND** the ghost carries a VISIBLE `HH:mm–HH:mm` label of the landing time range — a visible
  text node, not a tooltip, not a `title` attribute and not an `aria-label`, because the axis
  draws no tick marks and no tick labels
- **AND** the ghost's placement comes from the SAME resolution the drop uses — the pointer
  hit-tested against the axis with the currently selected tier — and never from a stale
  drag-overlay state, so the label and the committed `startsAt`/`endsAt` agree by construction
- **AND** the ghost is not a bar: it does not change the number of rendered bars, it carries
  `aria-hidden="true"` and its own `data-testid`, and it is gone when the drag ends — on a drop
  and on a cancel
- **AND** nothing is written while the pointer moves; the only write happens at the drop

#### Scenario: The landing ghost covers the timed bars only
- **WHEN** a user drags a DATE-LEVEL bar as a whole
- **THEN** no timed landing ghost is shown, and the bar keeps its day-granularity drag
- **AND WHEN** they drag a multi-day TIMED span as a whole
- **THEN** the span shifts as a whole, so the ghost shows the landing DAY while its label keeps
  the span's own time range — the ghost never implies that a span's time of day moves

#### Scenario: The landing ghost shows the landing row
- **WHEN** a user drags a TIMED bar so that the drag's vertical component is active — the pointer
  is over another row
- **THEN** the ghost shows that ROW, the row the bar would take
- **AND** it keeps showing the landing time, exactly as the ghost always does

### Requirement: Excluded from the timeline

The timeline SHALL NOT offer drag-to-create and SHALL NOT render undated items.

#### Scenario: No drag-to-create
- **WHEN** a user drags over empty timeline space
- **THEN** no item is created; creation happens only through the create popover

#### Scenario: Undated items are not shown
- **WHEN** the inbox holds undated items
- **THEN** the timeline shows no row for them

### Requirement: Spanning bars cross day segments

An item whose `endsDate` is after its `plainDate` SHALL render as ONE continuous bar from its start
instant to its end instant on the axis, clipped to the visible week, instead of one bar per day
cell.

#### Scenario: Untimed span fills every covered day segment
- **WHEN** a task spans 2026-10-15 to 2026-10-18 with no times
- **THEN** one bar covers every covered day segment of the visible week continuously
- **AND** with `weekStart: "monday"` that is the four segments 10-15 … 10-18
- **AND** with `weekStart: "sunday"` the visible week is 10-11 … 10-17, so the bar covers
  10-15 … 10-17 and continues past the week end

#### Scenario: Timed span is clipped on its first and last day only
- **WHEN** a task spans 2026-10-14 to 2026-10-16 with `startsAt` 14:00 and `endsAt` 10:00
- **THEN** the bar begins at the 14:00 instant of the axis, fills 10-15 fully, and ends at the
  10:00 instant of the axis

#### Scenario: Span beyond the visible week is clamped
- **WHEN** an item starts before the visible week and ends inside it
- **THEN** the bar begins at the track's left edge and carries the continuation-before marker

#### Scenario: Continuation ends are squared
- **WHEN** a bar continues past its true start or end
- **THEN** rounded corners appear only at the bar's true start and end; continuation ends render
  square

### Requirement: The tick tier is the grid and the zoom

The timeline SHALL offer a tier switch between 1h, 30min and 15min, default 30min. The tier SHALL
set both the snapping grid and the scale, with the grid step a constant 8 CSS pixels at every tier
(the week is 1344px, 2688px and 5376px respectively). No time tick marks and no tick labels SHALL be
rendered — the week dates are the axis's only markers. The tier SHALL be view-local: it is not
written to `workspace.json`, is not part of the schema, and does not survive a reload.

#### Scenario: The tier switches the scale
- **WHEN** a user picks the 1h tier
- **THEN** the axis is 1344 CSS pixels wide
- **AND** the 30min tier's axis is twice that width and the 15min tier's four times that

#### Scenario: The grid is not drawn
- **WHEN** the timeline is shown
- **THEN** no time tick mark and no tick label is rendered on the axis
- **AND** the only markers on the axis are the week dates

#### Scenario: The tier is view-local
- **WHEN** a user picks a tier and then reloads the app
- **THEN** the tier is back at its default
- **AND** the workspace file and the schema carry no tier

#### Scenario: The tier is the drag and resize snap
- **WHEN** a user drags or resizes a timed item
- **THEN** the new time lands on the currently selected tier's interval — at the 1h tier on a whole
  hour, at the 30min tier on a half hour, at the 15min tier on a quarter hour

#### Scenario: The tier control answers the first activation after a drag
- **WHEN** a user activates a tier button right after a drag ends
- **THEN** the tier changes on that first activation
- **AND** no second activation is needed

### Requirement: The vertical axis carries the item's title

The row label SHALL show the item's title and NO date and NO time. The label column SHALL be at
least 120 CSS pixels wide and SHALL stay fixed while the axis scrolls. The bar SHALL keep the item's
title, and the item's time range SHALL be carried by the bar's accessible name and its tooltip.

#### Scenario: The row label shows the title
- **WHEN** a row is rendered
- **THEN** its label is the item's title
- **AND** the label carries neither a date nor a time

#### Scenario: The label column stays fixed
- **WHEN** the axis is scrolled horizontally
- **THEN** the label column keeps its position
- **AND** it is at least 120 CSS pixels wide

#### Scenario: The bar carries its time range
- **WHEN** a bar is rendered
- **THEN** its accessible name carries the item's time range, its title, its kind and its status
- **AND** its tooltip carries the same time range

### Requirement: The timeline's scrollport is keyboard-reachable

The timeline's scrollport — the container that holds the axis and the rows — SHALL be focusable, so
a keyboard user can reach it and scroll it.

#### Scenario: The scrollport is focusable
- **WHEN** the timeline view is shown
- **THEN** its scrollport is focusable by keyboard
- **AND** the timeline leaves no scrollable region without keyboard access


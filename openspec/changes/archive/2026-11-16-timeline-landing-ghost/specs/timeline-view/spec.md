## MODIFIED Requirements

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

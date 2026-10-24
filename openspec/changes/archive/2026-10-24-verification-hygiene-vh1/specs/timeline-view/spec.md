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

## MODIFIED Requirements

### Requirement: Each row shows the item's context

A rollover row SHALL show the item's title, its status glyph, its date or date range, its kind and
its project.

#### Scenario: A single-day row shows one date
- **WHEN** a row is shown for an item with no end date
- **THEN** the date shown is the item's `plainDate`

#### Scenario: A spanning row shows the range
- **WHEN** a row is shown for an item whose `endsDate` is after its `plainDate`
- **THEN** the date shown is the item's range, in the same `M/D–M/D` form the table view's date
  column uses
- **AND** the start date alone is not shown

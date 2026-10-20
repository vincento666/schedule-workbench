## MODIFIED Requirements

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

## MODIFIED Requirements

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
- **THEN** rows are ordered by `plainDate`, then by `startsAt`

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

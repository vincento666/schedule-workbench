## ADDED Requirements

### Requirement: The timeline's scrollport is keyboard-reachable

The timeline's scrollport — the container that holds the axis and the rows — SHALL be focusable, so
a keyboard user can reach it and scroll it.

#### Scenario: The scrollport is focusable
- **WHEN** the timeline view is shown
- **THEN** its scrollport is focusable by keyboard
- **AND** the timeline leaves no scrollable region without keyboard access

## MODIFIED Requirements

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

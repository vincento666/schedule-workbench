# matrix-view capability specification

## Purpose

The matrix view's current delivered behavior — the board of projects × days that the workspace
opens on by default. This is the **current truth** store for the capability; slice specs under
`specs/` remain the acceptance contracts and delivery evidence.

Entry point: `web/app/components/schedule-matrix.tsx`, the data range it renders comes from
`web/app/api/state/route.ts` (`rangeStart` / `rangeEnd`).
## Requirements
### Requirement: The board spans four weeks

The matrix SHALL render one column per day for a 28-day window, whose first day is the week-start
day of the week containing today.

#### Scenario: The window starts on Monday
- **WHEN** the workspace's `weekStart` is `monday`
- **THEN** the board's 28 columns start on the Monday of the current week
- **AND** they run Monday through Sunday, four times

#### Scenario: The window starts on Sunday
- **WHEN** the workspace's `weekStart` is `sunday`
- **THEN** the board's 28 columns start on the Sunday of the current week
- **AND** they run Sunday through Saturday, four times

#### Scenario: The window is 28 days long
- **WHEN** the board renders
- **THEN** it shows exactly 28 day columns, ending 27 days after the first one
- **AND** the window's length does not depend on the week start

### Requirement: Rows are projects, cells are days

The matrix SHALL render one row per project and one cell per day, and a cell SHALL show the items
whose own start date is that day.

#### Scenario: A cell shows the items that start on that day
- **WHEN** an item's `plainDate` is the cell's date
- **THEN** the cell shows that item
- **AND** a spanning item is shown only in its start day's cell, never repeated in the cells it
  covers

#### Scenario: Undated items are not shown
- **WHEN** the inbox holds undated items
- **THEN** the board shows no cell content for them

#### Scenario: A project with no items still has its row
- **WHEN** a project has no dated item
- **THEN** its row is still rendered, with an empty cell on the first day

### Requirement: Day context is visible

The matrix SHALL mark today's column and the weekend columns.

#### Scenario: Today is marked
- **WHEN** a column's date is today
- **THEN** that column carries the today marker

#### Scenario: Saturday and Sunday are the weekend
- **WHEN** a column's date is a Saturday or a Sunday
- **THEN** that column carries the weekend styling
- **AND** this is decided by the day of the week, so it holds under either workspace week start

### Requirement: Items are created, moved and selected in the board

The matrix SHALL support creating an item in an empty cell, moving items between days with the
pointer or the keyboard, and selecting an item for the inspector.

#### Scenario: An empty cell creates an item
- **WHEN** a user invokes the create affordance in a cell
- **THEN** an item is created on that cell's date, in that project's row

#### Scenario: A keyboard grab moves an item
- **WHEN** an item is grabbed with the keyboard and moved with the arrow keys
- **THEN** the item moves to the focused cell, and the move is undoable

#### Scenario: Dropping into a cell keeps the target day and picks the insertion slot
- **WHEN** a drag preview is shown or a drop is committed
- **THEN** the target day is the cell the pointer is over, taken from the droppable the pointer
  entered
- **AND** the insertion index inside that cell comes from the pointer's vertical position relative
  to the cell's chips
- **AND** the week grid and the timeline resolve their own targets by hit-testing the pointer
  against their day columns, because their droppables do not carry a day


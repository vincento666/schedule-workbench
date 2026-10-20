## MODIFIED Requirements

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

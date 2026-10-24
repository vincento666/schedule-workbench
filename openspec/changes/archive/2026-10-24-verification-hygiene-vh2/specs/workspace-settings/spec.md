## MODIFIED Requirements

### Requirement: The settings surface edits workspace configuration

The app SHALL provide a settings surface that edits workspace-level configuration, and a change to
it SHALL be persisted to the workspace.

#### Scenario: The settings surface is closed by default
- **WHEN** the app opens
- **THEN** the settings surface is not shown
- **AND** the default view is therefore unaffected by it

#### Scenario: A daily capacity change is persisted
- **WHEN** a user sets 每日容量 in the settings surface
- **THEN** the value is written to the workspace
- **AND** it survives a reload

#### Scenario: A week start change is persisted
- **WHEN** a user sets 周起始 in the settings surface
- **THEN** the chosen week start is written to the workspace
- **AND** it survives a reload
- **AND** the week-shaped views follow the server's answer, not the click

#### Scenario: An invalid value is rejected inline
- **WHEN** a user enters a 每日容量 that is not a positive integer
- **THEN** the surface shows an inline error
- **AND** the stored value is unchanged
- **AND** the error belongs to that field — a successful commit of another field does not clear it

#### Scenario: A refused week start change is rejected inline
- **WHEN** the server refuses the chosen week start
- **THEN** the surface shows an inline error naming the field
- **AND** the stored week start is unchanged
- **AND** the control shows the last committed value
- **AND** the error belongs to the week start field — a successful commit of another field does not
  clear it

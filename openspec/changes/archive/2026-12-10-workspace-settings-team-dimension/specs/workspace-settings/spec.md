## ADDED Requirements

### Requirement: The team dimension is modelled, not enforced

The workspace SHALL carry an OPTIONAL `members` array, and an item SHALL carry an OPTIONAL
`assigneeId` that references a member's id. The dimension SHALL turn on through ONE explicit action
on the settings surface and by nothing else, and the member's `role` and `agent` flags SHALL be
stored and never consulted.

#### Scenario: A workspace that never turned the dimension on is not written to
- **WHEN** a workspace that never turned the team dimension on is opened
- **THEN** no member is added, no default stage is seeded, and no file changes

#### Scenario: The dimension turns on in one pass
- **WHEN** a user turns the team dimension on from the settings surface
- **THEN** the first member is written with the name the user typed
- **AND** the four default stages 待办 / 进行中 / 待评审 / 完成 are seeded
- **AND** both land in ONE write, so the workspace's version moves by exactly one step

#### Scenario: The seed is idempotent
- **WHEN** the four default stages are seeded
- **THEN** a second seed adds no duplicate stage
- **AND** a stage the user renamed, recoloured or reordered keeps its own values
- **AND** a default the user deleted is not resurrected while any of the four default ids remains
  in the stage list

#### Scenario: A member id is unique
- **WHEN** a second member would carry an id a member already has
- **THEN** the write is rejected and the member list is unchanged

#### Scenario: A dangling assignee is rejected
- **WHEN** an item is written with an `assigneeId` that names no member
- **THEN** the write is rejected
- **AND** the record is unchanged on disk

#### Scenario: An item without an assignee renders as before
- **WHEN** an item carries no `assigneeId`
- **THEN** every view renders it exactly as it did before the team dimension existed

#### Scenario: Removing the last member turns the dimension off
- **WHEN** the last member is removed
- **THEN** the workspace carries no `members` field
- **AND** the seeded stages are left alone

#### Scenario: Nothing is enforced
- **WHEN** a workspace carries members
- **THEN** a member's `role` and `agent` flags are stored and never consulted
- **AND** there is no login, no session, no auth middleware and no cross-device sync

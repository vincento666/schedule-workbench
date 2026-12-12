# workspace-settings capability specification

## Purpose

The workspace's settings surface — the 设置 popover where workspace-level configuration is edited.
This is the **current truth** store for the capability; slice specs under `specs/` remain the
acceptance contracts and delivery evidence.

Entry point: `web/app/components/settings-popover.tsx`, opened from
`web/app/prototype/workspace.tsx` by the 设置 button, persisted through `PATCH /api/workspace` and the
core service in `packages/core/src/application/schedule-service.ts`.
## Requirements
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

### Requirement: Settings changes are not undoable

A settings change SHALL be a workspace configuration change, not an item mutation: it SHALL NOT be
pushed onto the undo stack.

#### Scenario: A settings change does not join the undo stack
- **WHEN** a user changes 每日容量 or 周起始
- **THEN** the undo affordance does not restore the previous value

### Requirement: The week start is honored by the views, and can be changed from the settings surface

The workspace's `weekStart` SHALL be honored by every week-shaped view, and the app SHALL offer a
way to change it from the settings surface.

#### Scenario: The week start is honored by every week-shaped view
- **WHEN** the workspace's `weekStart` is `sunday`
- **THEN** the month grid, the week agenda, the timeline and the matrix's 28-day window all start on
  Sunday

#### Scenario: The week start can be changed from the settings surface
- **WHEN** a user sets 周起始 to 周日 in the settings surface
- **THEN** the workspace's `weekStart` becomes `sunday`
- **AND** every week-shaped view starts on Sunday from then on
- **AND** a new workspace still starts on 周一 — the field changes a workspace, it does not change
  the default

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


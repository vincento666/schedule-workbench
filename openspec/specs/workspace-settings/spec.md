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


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

#### Scenario: An invalid value is rejected inline
- **WHEN** a user enters a 每日容量 that is not a positive integer
- **THEN** the surface shows an inline error
- **AND** the stored value is unchanged

### Requirement: Settings changes are not undoable

A settings change SHALL be a workspace configuration change, not an item mutation: it SHALL NOT be
pushed onto the undo stack.

#### Scenario: A settings change does not join the undo stack
- **WHEN** a user changes 每日容量
- **THEN** the undo affordance does not restore the previous value

### Requirement: The week start is honored by the views, and cannot be changed (open gap)

The workspace's `weekStart` SHALL be honored by every week-shaped view, and the app SHALL NOT yet
offer a way to change it.

#### Scenario: The week start is honored by every week-shaped view
- **WHEN** the workspace's `weekStart` is `sunday`
- **THEN** the month grid, the week agenda, the timeline and the matrix's 28-day window all start on
  Sunday

#### Scenario: The week start cannot be changed (open gap)
- **WHEN** a user opens the settings surface
- **THEN** it offers no control for the week start
- **AND** every way a workspace comes into existence writes `weekStart: "monday"`
  (`web/app/api/state/route.ts`, `web/app/api/seed-fixtures/route.ts`, `src/cli/main.ts`), so a
  Sunday workspace cannot be produced through the app (the open gap tracked by slice 010)

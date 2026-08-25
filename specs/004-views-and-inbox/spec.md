# 004 Views & Inbox (Slice 2)

status: accepted
accepted_on: 2026-08-01
source: Product Re-entry Review (`specs/003-local-first-core/product-reentry.md`); user grill-me
decisions 2026-07-26 → 2026-08-01 (Q1–Q11, all confirmed); pomodoro/timeboxing design review
2026-08-01 (two amendments accepted, execution-layer features explicitly deferred).
execution_authority: STARTED 2026-08-01 (human accepted in session)

## Outcome

Complete the single-user board: add a view-switching skeleton with a month calendar and a
continuous-time week agenda, an undated inbox with two-way drag scheduling, user-defined stage
sets, full Chinese localization of UI chrome, and the bounded engineering follow-ups that the new
surfaces depend on — all through the existing `ScheduleAdapter` seam and the canonical workspace
JSON.

## Accepted Scope

- **View switching skeleton**: segmented control at the toolbar left `[矩阵 | 日历]`; inside the
  calendar view a secondary toggle `[月 | 周]` (month grid vs week agenda). Current view persisted
  in `localStorage` and restored on reload. The matrix keeps its full Slice 1 interaction set
  unchanged. Calendar surfaces are **read + click-create + drag-move**; all other editing goes
  through the editable inspector.
- **Month calendar**: standard month grid with prev/next month and a 今天 (today) button. Nodes
  render as chips identical in spirit to the matrix chip (color by kind, or by stage when
  `stageId` is set). `time_block` chips carry a start-time prefix (`09:00 标题`) and sort before
  date-level nodes within a day cell. A day cell shows at most ~3 rows; overflow collapses into a
  `+N 更多` affordance opening a day popover listing all nodes. Clicking a day number or empty
  cell area opens the create popover with the date prefilled. Dragging a chip day→day reschedules
  it (undoable). Inbox chips can be dragged into month cells. Today is highlighted using
  local-timezone-safe "today" computation.
- **Week agenda**: 7 day columns × a continuous vertical time axis 06:00–24:00. One-hour grid
  lines are visual reference; drag operations snap to 30 minutes (holding Alt during a drag snaps
  to 15 minutes). Date-level nodes (milestone /
  task / undated time_block) live in an all-day strip at the top. `time_block` nodes gain optional
  `startsAt`/`endsAt` and render as absolutely positioned blocks (top = start, height = duration).
  Overlapping blocks are allowed and render side-by-side sharing column width; no capacity
  blocking. Dragging a block's body changes its day/time; dragging its bottom edge changes its
  duration; dragging on empty grid area creates a `time_block` with the dragged time range. The
  create popover asks for a time range when kind is `time_block`. Dragging an inbox chip onto the
  time grid schedules it: a `time_block` lands at the drop point with `plainDate` + `startsAt`
  and a default 60-minute duration (adjustable via the bottom edge); milestone/task chips land in
  that day's all-day strip (scheduling never silently changes kind).
- **Undated inbox**: left slim rail (240px, collapsible like the inspector) titled `收件箱 (N)`
  listing nodes without `plainDate` as chips. Quick-add `+ 新建` at the rail bottom; the create
  popover also offers a 先放入收件箱 option. Dragging a chip from the inbox into a matrix cell,
  month cell, or the week agenda time grid schedules it (sets `plainDate`, plus `startsAt` when
  dropped on the grid); dragging a node from the matrix back into the inbox
  unschedules it (clears `plainDate`). Both directions undoable. Kind is required at creation;
  status defaults to `planned`.
- **Custom stage sets**: workspace-level `stages: [{ id, title, colorToken }]` list, default
  empty (no preset pipeline). A node gains optional `stageId`: when set, its chip color and label
  come from the stage; when unset, current behavior (kind color + ○◐● status glyph) is unchanged.
  Stage management UI (add / rename / delete / reorder via up-down buttons / pick color from a
  fixed 8-token palette) lives in a settings popover reachable from the inbox rail header or view
  settings affordance. Deleting a stage clears `stageId` on affected nodes and is undoable. The
  create popover and the editable inspector offer a stage select only when stages exist.
  `workspace.json` gains the optional `stages` array; `schemaVersion` stays 1 with a default
  fallback.
- **Chinese localization**: all UI chrome (labels, buttons, tooltips, aria-labels, empty states)
  in Chinese, centralized in a single `strings.ts` constants module; no i18n framework. Dates
  format via `Intl.DateTimeFormat('zh-CN')`; week agenda column headers use the `周一 7/27`
  pattern. Kind display names localize (里程碑 / 任务 / 时间块); schema-internal enum values stay
  English.
- **Engineering fold-ins**: `turbopack.root` repair (restores `next build`); UTC-vs-local "today"
  edge fix; editable inspector form (title / kind / status / stage / date / time-range editing —
  this also covers the queued kind/status editing item); project rename and delete (delete
  cascades to its nodes, undoable).
- **Undo coverage**: every data mutation introduced above is undoable through the existing
  client-side command seam — cross-view drags, inbox↔view scheduling, stage assignment, stage
  management (including the cascade on delete), project rename/delete. Pure UI state (view
  selection, rail/inspector collapse) is not undoable. Stack capacity stays 10.

## Non-goals

- No table view, no search/filter panel (deferred to the next slice with batch management).
- No timeline range bars spanning multiple days (needs multi-day semantics; next-slice candidate).
- No custom stage-set presets, no per-project stages, no replacement of the fixed
  planned/in_progress/done status enum.
- No i18n framework, no multi-language support beyond Chinese chrome.
- No capacity blocking / conflict prevention in the week agenda; overlaps visualize only.
- No focus/execution layer: pomodoro timers, in-block progress or remaining-time display,
  over-scheduling warnings, unfinished-block rollover prompts, hard/soft timebox semantics,
  completion tracking, and buffer-block mechanisms are deferred to a future execution slice.
- No virtualization, 1000-node scale work, mobile agenda, DST/timezone hardening beyond the
  local-today fix, AI proposals, sync/collaboration, MCP, deploy, push.
- No persistent undo history across refresh; no redo.

## Source Of Truth And Assumptions

- Product behavior and visual intent: `900 产品管理/920 Spec/定制日程管理 Web 站产品规划-v0.1.md`.
- Reference analysis: `specs/003-local-first-core/reference-analysis.md` (view switcher tabs,
  undated bucket, stage-colored chips inform visual direction only).
- Slice 1 contract and delivered behavior: `specs/003-local-first-core/spec.md`; all Slice 1
  interactions and accessibility behaviors remain regression-guarded.
- Domain schema: `ScheduleItem` already reserves `startsAt`/`endsAt`; this slice activates them
  for `time_block` as local wall-clock `HH:mm` strings paired with `plainDate` (no timezone
  conversion).

## Objective Acceptance

1. **View switch**: segmented control switches matrix ↔ calendar; the 月/周 sub-toggle switches
   month grid ↔ week agenda; the selection survives a browser refresh.
2. **Month render**: nodes appear as chips in their day cells; time_block chips show a start-time
   prefix and sort first; a day with more than ~3 nodes collapses into `+N 更多` whose popover
   lists every node of that day.
3. **Month create/move**: clicking a day opens the create popover with that date prefilled;
   dragging a chip to another day updates `plainDate`, persists, and is undoable.
4. **Week agenda render**: 7 columns × 06:00–24:00 with hour lines; date-level nodes sit in the
   all-day strip; timed `time_block`s render with correct top/height; overlapping blocks share
   width; today is highlighted correctly near midnight (local timezone).
5. **Week agenda interactions**: body-drag moves a block across days/times with 30-minute snap
   (15 minutes with Alt held);
   bottom-edge drag resizes duration; empty-area drag creates a timed `time_block`; all persist
   and are undoable.
6. **Inbox**: rail lists undated nodes with a live count; quick-add and popover option create
   undated nodes; drag inbox→matrix/month/week-grid schedules (a `time_block` dropped on the
   grid gets `startsAt` plus a default 60-minute duration; milestone/task land in the all-day
   strip), drag matrix→inbox unschedules; both persist and are undoable; rail collapses and
   remembers its state.
7. **Stages**: stages can be added, renamed, reordered, recolored, and deleted from the management
   UI; assigning a stage recolors and relabels the chip; deleting a stage clears affected nodes'
   `stageId`; stage operations are undoable; existing nodes without stages render exactly as
   before.
8. **Localization**: all UI chrome is Chinese and sourced from `strings.ts`; dates render in
   zh-CN formats; no English chrome remains outside schema-internal values.
9. **Editable inspector**: title, kind, status, stage, date, and time range can be edited in the
   inspector and persist through the adapter; invalid input is rejected inline.
10. **Project rename/delete**: rename updates the row header; delete confirms inline, removes the
    project and its nodes, and is undoable.
11. **Build repair**: `pnpm --filter web run build` succeeds.
12. **Undo boundaries**: undo covers every new mutation listed in scope; view selection and panel
    collapse are never pushed onto the stack; capacity stays 10.
13. **Regression**: Slice 0/1 e2e (matrix interactions, undo, refresh recovery, import/export,
    layout, axe scan, screenshots), CLI tests, and all typechecks remain green.
14. **Human UAT**: pointer and keyboard walkthroughs of all three views plus inbox and stages,
    with visual/feel verdicts recorded in `specs/004-views-and-inbox/uat.md`.

## RED/TDD Plan

Invoke the `tdd` skill for each behavior unit. One public test per unit, RED before production
edits, minimum GREEN, evidence in `specs/004-views-and-inbox/tasks.md`.

Suggested test order:

1. `today-boundary.spec.ts`: local-timezone today computation (feeds month/week highlights).
2. `view-switch.spec.ts`: segmented control + sub-toggle + persistence across reload.
3. `stages.spec.ts`: stage CRUD/reorder, node assignment, delete cascade, undo — core package
   tests first (schema + service), then e2e for the management UI.
4. `month-calendar.spec.ts`: render, overflow popover, create-prefill, day-to-day drag.
5. `week-agenda.spec.ts`: render/positioning, move/resize/create drags, overlap layout, snap.
6. `inbox.spec.ts`: list/count, quick-add, schedule/unschedule drags, collapse persistence.
7. `inspector-edit.spec.ts`: editable form fields persist and validate.
8. `project-rename-delete.spec.ts`: rename, cascading delete, undo.
9. `localization.spec.ts`: chrome strings and zh-CN date formats.
10. `build.spec` or gate: `next build` passes after `turbopack.root` repair.
11. Full Slice 0/1 regression suite.

## Verifiers And Evidence

- Root regression: `pnpm run test`
- Type safety: `pnpm run typecheck`, `pnpm --filter web run typecheck`,
  `pnpm --filter @schedule-workbench/core run typecheck`
- Web browser tests: `pnpm --filter web exec playwright test`
- Production build: `pnpm --filter web run build`
- Automated evidence: `specs/004-views-and-inbox/tasks.md`
- Human UAT and visual/feel evidence: `specs/004-views-and-inbox/uat.md`

## Authority And Stop Rules

- This contract is draft; implementation remains `WAITING_HUMAN_START` until explicitly accepted
  at the Contract Gate.
- Local contract and planning records are allowed. Commit, push, deployment, real workspace-data
  writes beyond the default local path, model integration, MCP, and scope expansion remain
  unauthorized.
- Stop for a new human decision if the bounded scope changes, if the `startsAt/endsAt`
  representation (local `HH:mm` wall-clock) proves insufficient, or if view-state persistence
  needs to move from `localStorage` into canonical workspace data.

## Problem Statement

Slice 1 delivered a trustworthy local-first matrix, but the user still works in a single view:
undated ideas have no home, time-of-day planning is impossible, content pipelines cannot be
expressed with the fixed three-state status, and the UI speaks English while the user works in
Chinese. The accepted product direction is to complete the single-user board before any
collaboration or scale work.

## Solution

Add a view-switching skeleton (matrix / month calendar / week agenda) over the same workspace
state and adapter seam; an inbox rail owning undated nodes with two-way drag scheduling; an
optional workspace-level stage layer that recolors chips without touching the status enum; full
Chinese localization via a central strings module; and the four engineering fold-ins the new
surfaces depend on (build repair, local-today fix, editable inspector, project rename/delete).

## User Stories

1. As a user, I want to switch between matrix and calendar views so that I can plan in the shape
   that fits the task.
2. As a user, I want a month calendar so that I can see my schedule across weeks at a glance.
3. As a user, I want a week agenda with a vertical time axis so that I can plan parts of my day
   in detail.
4. As a user, I want to collect nodes without dates in an inbox so that ideas are not lost before
   I schedule them.
5. As a user, I want to drag nodes between the inbox and the board so that scheduling is one
   gesture.
6. As a user, I want to define my own stage sets with colors so that the board matches my
   production pipeline.
7. As a user, I want the interface in Chinese so that it matches my working language.
8. As a user, I want to edit a node's details in the inspector so that I am not limited to
   creating and deleting.
9. As a user, I want to rename and delete projects so that I can manage the board's structure.
10. As a user, I want every data change to be undoable so that I can explore without fear.

## Implementation Decisions

- **View state**: `matrix | calendar`, plus `month | week` inside calendar, stored in
  `localStorage` (not canonical workspace data). Switching views never mutates node data.
- **Interaction budget per view**: matrix keeps everything; month and week support read,
  click-create, and drag-move/resize/create only; the editable inspector is the single edit path
  for title/kind/status/stage/date/time on all views.
- **Time representation**: `startsAt`/`endsAt` are local wall-clock `HH:mm` strings interpreted
  against `plainDate`; no timezone math, no UTC conversion. UI drag snaps to 30 minutes (15
  minutes with Alt held); the inspector allows arbitrary minute values. `endsAt` must be after
  `startsAt`; overnight blocks are rejected in this slice. An inbox `time_block` dropped on the
  grid gets a default 60-minute duration; nodes carry no estimated-duration field in this slice.
- **Week agenda layout**: continuous positioning (`top = minutes since 06:00 × px-per-minute`,
  `height = duration`), 18-hour scrollable axis, hour lines as decoration, 30-minute snap on
  drag (15 minutes with Alt held), side-by-side width sharing for overlapping blocks, all-day
  strip pinned above the axis.
- **Inbox data rule**: a node without `plainDate` lives only in the inbox; scheduling sets
  `plainDate`, unscheduling clears it. `projectId` is still required at creation — the inbox
  groups chips by project.
- **Stages**: `stages` is an optional array on the workspace object; missing → treated as empty.
  `stageId` is an optional field on nodes; deleting a stage writes `stageId: undefined` on all
  referencing nodes inside the same undoable command. Chip rendering: stage color + stage title
  when set, otherwise kind color + ○◐● glyph. The status enum and its accessibility semantics are
  untouched.
- **Localization**: one `strings.ts` module exports all chrome copy; components import from it
  exclusively. Date formatting goes through `Intl.DateTimeFormat('zh-CN')` helpers in the same
  module's companion. Kind/status internal enum values stay English; only display strings
  localize.
- **Project delete**: inline confirm (same pattern as node delete); cascades to all nodes of the
  project; single undoable command.
- **Undo**: existing client-side inverse-command stack; every new mutation pushes its inverse.
  View selection, rail/inspector collapse, and scroll position are never pushed.
- **Adapter seam**: new operations (`updateNode`, `renameProject`, `deleteProject`, stage CRUD)
  are added to `ScheduleAdapter` and backed by API routes; browser code never touches storage.

## Testing Decisions

- Core package first: schema acceptance of `stages`/`stageId`/`startsAt`/`endsAt`, service-level
  stage CRUD with delete cascade, and local-today computation get root Vitest coverage before any
  UI work on those units.
- Each UI capability gets one focused Playwright e2e in the order listed in the RED/TDD plan;
  drag interactions assert the persisted state after reload, not just the visual position.
- Overlap layout in the week agenda is asserted via bounding boxes (shared width, non-overlapping
  x-ranges), not pixel-perfect screenshots.
- Localization is verified by DOM snapshots of key chrome (toolbar, popovers, inbox rail, agenda
  headers) plus `toLocaleDateString` outputs, not by translating every test assertion.
- Existing Slice 0/1 e2e remain regression guards; any selector broken by localization is updated
  to role/name queries sourced from `strings.ts`.
- `next build` success is a release gate for the slice, verified after the `turbopack.root`
  repair.

## Out of Scope

- Table view, search/filter, timeline range bars, stage-set presets, per-project stages,
  status-enum configurability, i18n framework, capacity blocking, overnight time blocks.
- Workspace picker, multi-workspace, collaboration, sync, calendar-integration (ICS/Google/
  Outlook), MCP, AI proposals, deploy, push.
- Virtualization, large-data performance, mobile agenda, DST/timezone hardening beyond the
  local-today fix.
- Persistent undo/redo across refresh; redo in general.
- Date navigation in the matrix beyond the fixed four weeks (month view carries navigation).

## Further Notes

- The grill-me decision trail (Q1–Q11) is the authoritative source for the choices above; key
  resolved alternatives: continuous positioning over capacity-blocked slots; overlap allowed over
  booking model; empty default stages over preset pipeline; `strings.ts` over i18n framework;
  search/filter deferred with the table view.
- A pomodoro/timeboxing design review (2026-08-01) validated the 30-minute snap (25+5 pomodoro
  fills one slot; mainstream products use 15/30; the "Musk 5-minute" story is anecdotal), the
  inbox→calendar drag as the standard timeboxing gesture, and overlap-tolerant rendering as
  compatible with container blocks. It produced two accepted amendments (inbox→week-grid drop
  with 60-minute default duration; Alt-modified 15-minute snap) and pushed all focus/execution
  mechanics (timers, progress, rollover prompts, capacity warnings, hard/soft semantics) to a
  future execution slice.
- Month/week views deliberately reuse the matrix chip visual language to keep one design system;
  the reference Content OS screenshot informs but does not extend the scope.
- Deferred engineering queue (unchanged): styled tooltip, aria-live move announcer, optimistic
  race windows, import referential validation + transactional replace, F2 keyboard edit trigger
  (the editable inspector covers the editing need; F2 is a shortcut nicety).

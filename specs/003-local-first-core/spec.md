# 003 Local-First Core Loop

status: accepted
accepted_on: 2026-07-25
source: Product Re-entry Review for Slice 0 (002); accepted roadmap §12; user grill-me decisions 2026-07-25.
execution_authority: STARTED 2026-07-25 (human accepted in session)

## Outcome

Extend the fixture-only interaction prototype into a **local-first single-user scheduling workbench**
that can create projects and nodes, reschedule them by pointer or keyboard, undo item-level
mutations, survive browser refresh, and import/export the whole workspace as a JSON backup — all
through the same typed `ScheduleAdapter` seam, with browser code never touching canonical workspace
JSON directly.

## Accepted Scope

- Extract domain, application, and storage into a shared monorepo package
  `@schedule-workbench/core` consumed by both the CLI and the web app.
- Auto-initialize a single default workspace at `<repo-root>/.local-data/default-workspace/`
  on first API access; no workspace picker in this slice.
- Matrix shows four calendar weeks starting from the current week's Monday; today's column is
  highlighted; date navigation (prev/next/today/date picker) is deferred.
- Create empty projects from the toolbar (anchored popover, auto-assigned project color, appended
  to the bottom of the matrix, color shown as a left border on the project row header).
- Create single nodes by double-clicking an empty cell (or pressing Enter on a focused empty cell);
  anchored popover asks for title and kind (milestone / task / time_block, default task), with the
  target project/date shown read-only. Status defaults to `planned`.
- Move nodes by pointer drag or the existing keyboard-equivalent path through the same
  `move_item` seam.
- Delete nodes from an inline confirmation button that appears on hover/focus: click the delete
  icon, it turns into a red confirm button; click elsewhere or Escape cancels.
- In-memory item-level undo stack (last 10 actions): undo reschedules, node creation, and node
  deletion. Toolbar Undo button + global Ctrl/Cmd+Z. Project creation is not undoable.
- Refresh recovery: page reload reads the persisted canonical workspace state; undo history does
  not survive refresh.
- Export workspace as a single JSON file (download); import workspace JSON with schema validation
  and a timestamped backup of the existing workspace before replacing it.
- Keep existing Slice 0 accessibility and preference behaviors: ARIA grid with roving focus,
  non-color status announcement, 44px hit areas, light/dark themes, reduced-motion/transparency/
  contrast fallbacks.

## Non-goals

- No workspace picker/multi-workspace, no collaboration, no sync, no MCP, no AI proposal UI,
  no model integration, no deploy/push.
- No project deletion, no node editing (title/kind change after creation), no status change UI,
  no time-of-day precision (time_block is still date-level).
- No left-side project catalog sidebar, no date navigation beyond the fixed four weeks, no
  project-level inspector/editor panel, no search/filter, no mobile agenda view, no virtualization.
- No production build hardening (`turbopack.root` repair is a follow-up, not a 003 gate).

## Source Of Truth And Assumptions

- Product behavior and visual intent: `900 产品管理/920 Spec/定制日程管理 Web 站产品规划-v0.1.md`.
- Reference screenshot (Content OS) informs visual direction but does not change the bounded scope
  above; multi-view navigation and content-specific stage names are deferred.
- Existing domain model in `src/domain/*` and application layer in `src/application/schedule-service.ts`
  are the canonical starting point for `@schedule-workbench/core`.
- The web runtime baseline from Slice 0 remains valid; only dependencies required for the new
  capabilities will be added after recording them in `baseline.md`.

## Objective Acceptance

1. **Package extraction**: `@schedule-workbench/core` builds, root CLI tests still pass, web app can
   import types and server-side logic from it without browser code importing storage.
2. **Workspace initialization**: opening `/prototype` with no existing workspace creates the default
   workspace directory structure and `workspace.json`; a second load reads the same state.
3. **Create project**: toolbar popover creates a project; new row appears at the bottom with project
   color border; title validates; duplicate title rejected.
4. **Create node**: double-click/Enter on empty cell opens anchored popover; saving creates a node
   in that cell with the chosen kind and default `planned` status; invalid title rejected.
5. **Move node**: pointer drag and keyboard path still work through the typed seam and persist the
   new `projectId`/`plainDate`; inspector reflects the move.
6. **Delete node**: hover/focus reveals delete icon; inline red confirm deletes the node; cancel on
   blur/Escape.
7. **Undo**: toolbar button and Ctrl/Cmd+Z undo the last item-level mutation; undo of move restores
   the previous project/date; undo of create deletes the node; undo of delete recreates it. Redo is
   out of scope.
8. **Refresh recovery**: after creating/moving/deleting, a browser refresh shows the same canonical
   state; no fixture auto-seed.
9. **Export/import**: export downloads a JSON file containing workspace + projects + items; import
   validates schema, creates a timestamped backup, then replaces the workspace; invalid import leaves
   existing data untouched.
10. **Regression**: existing Slice 0 e2e (grid focus, pointer move, keyboard move, layout, axe scan,
    screenshots, route smoke) remain green; CLI regression remains green; typechecks pass.
11. **Human UAT**: desktop pointer, keyboard-only, short drag recording, and visual/feel verdicts
    recorded in `specs/003-local-first-core/uat.md`.

## RED/TDD Plan

Invoke the `tdd` skill for each behavior unit. Add one public test per unit, observe RED before
production edits, make minimum GREEN, record evidence in `specs/003-local-first-core/tasks.md`.

Suggested test order:

1. `core-package.spec.ts` or root CLI test: core package exports and CLI still consumes it.
2. `workspace-init.spec.ts`: API route initializes default workspace and returns state.
3. `create-project.spec.ts`: toolbar popover creates a project and shows it in the matrix.
4. `create-node.spec.ts`: empty-cell popover creates a node of a chosen kind.
5. `delete-node.spec.ts`: inline confirm deletes a node.
6. `undo.spec.ts`: undo restores the previous state for move/create/delete.
7. `refresh-recovery.spec.ts`: mutation + reload preserves canonical state.
8. `import-export.spec.ts`: export downloads valid JSON; import with backup replaces state.
9. Existing Slice 0 regression tests remain green.

## Verifiers And Evidence

- Root regression: `pnpm run test`
- Type safety: `pnpm run typecheck`, `pnpm --filter web run typecheck`
- Web browser tests: `pnpm --filter web exec playwright test`
- Automated evidence: `specs/003-local-first-core/tasks.md`
- Human UAT and visual/feel evidence: `specs/003-local-first-core/uat.md`

## Authority And Stop Rules

- This contract is draft; implementation remains `WAITING_HUMAN_START` until explicitly accepted.
- Local contract and planning records are allowed. Commit, push, deployment, real workspace-data
  writes beyond the default local path, model integration, MCP, and scope expansion remain
  unauthorized.
- Stop for a new human decision if the bounded scope changes, if a different date-range strategy is
  required, or if the shared-package extraction reveals an architectural decision that affects
  existing CLI behavior.

## Problem Statement

Slice 0 proved the interaction and visual contract with fixtures, but every reload resets the board
and no user data survives. The user needs a real local-first loop: create projects and nodes,
reschedule them, recover from mistakes, and keep the workspace across browser sessions — without
exposing the browser to file-system details.

## Solution

A shared `@schedule-workbench/core` package owns domain schemas and file-backed operations. The web
app talks to it only through async `ScheduleAdapter` methods backed by Next.js API routes. The UI
keeps the Slice 0 matrix, inspector, themes, and accessibility behaviors, adding project/node
creation, node deletion with inline confirmation, undo, and JSON backup import/export.

## User Stories

1. As a user, I want to create a new project so that I can schedule work for it.
2. As a user, I want to create a milestone/task/time-block by double-clicking a day cell so that I
can quickly place work on the schedule.
3. As a user, I want to drag a node to a different project or date so that I can reschedule with a
pointer.
4. As a user, I want to move a node using only the keyboard so that I can reschedule without a mouse.
5. As a user, I want to undo my last move/create/delete so that I can recover from mistakes.
6. As a user, I want my schedule to still be there after refreshing the page so that I can trust the
local workspace.
7. As a user, I want to export my workspace to a JSON file so that I can back it up.
8. As a user, I want to import a JSON backup so that I can restore or migrate my workspace.
9. As a user, I want newly created projects to have a distinct color so that I can visually identify
them in the matrix.
10. As a user, I want node status to be announced without relying on color alone so that the app
remains accessible.
11. As a user, I want the app to work in light and dark themes so that it matches my system
preference.
12. As a user, I want the app to respect reduced-motion settings so that animations do not cause
discomfort.

## Implementation Decisions

- **Shared package `@schedule-workbench/core`**: contains `domain/*`, `application/schedule-service.ts`,
  and `storage/json-files.ts`. Both `src/cli` and `web` depend on it. Browser code imports only types
  and the `ScheduleAdapter` seam; API routes import the application service.
- **Async `ScheduleAdapter` seam**: `loadState`, `createProject`, `createNode`, `moveItem`,
  `deleteNode`, `exportWorkspace`, `importWorkspace`. The web workspace component depends only on
  this interface; the HTTP implementation lives behind Next.js API routes. `undo` is deliberately
  NOT an adapter method: it is client-side orchestration that keeps the in-memory stack and
  dispatches inverse operations THROUGH the adapter.
- **Default workspace path**: `<repo-root>/.local-data/default-workspace/`, resolved server-side. The
  API route auto-initializes directories and `workspace.json` if absent.
- **Date range**: server computes `today`, `rangeStart` (Monday of current week), and `rangeEnd`
  (`rangeStart + 27 days`) and returns them from `loadState`. Tests use relative dates derived from the
  server's returned `rangeStart`.
- **Node creation popover**: anchored to the target cell; fields are `title` and `kind`; status is
  always `planned`; `projectId` and `date` are read-only context.
- **Project creation popover**: anchored to the toolbar button; field is `title`; color is assigned
  deterministically from a 6-color palette.
- **Undo stack**: web-side only; each mutating action pushes an inverse action. Undo calls the
  inverse through the adapter and pops the stack. Stack capacity 10. Project creation is not pushed
  because its inverse (cascading delete) is out of scope.
- **Import safety**: server validates uploaded JSON against workspace/item/project schemas, writes a
  timestamped copy of the current workspace to `.local-data/backups/<iso-timestamp>/`, then atomically
  replaces workspace files. Validation failure returns an error before any write.
- **Export format**: single JSON object `{ workspace, projects, items }` with deterministic key order
  and pretty printing for human readability.
- **Project row color**: project color token is rendered as a left border on the sticky row header.
  Node chip backgrounds remain kind-based (milestone/task/time_block).
- **No auto-seed**: a fresh workspace renders an empty-state message and a clear "New project" call
to action.

## Testing Decisions

- Tests exercise behavior through public UI and API surfaces, not implementation details of the
  storage layer.
- Core package extraction is verified by existing CLI tests continuing to pass and a new check that
  the web API can initialize/load state.
- Each new UI capability gets one focused Playwright e2e: create project, create node, delete node,
  undo, refresh recovery, import/export.
- Undo tests cover the three inverse actions (move, create, delete) and the disabled state when the
  stack is empty.
- Import/export tests validate file download, schema rejection, and backup creation through the
  filesystem API where Playwright can access it, or through observable UI state changes for invalid
  imports.
- Existing Slice 0 e2e are kept as regression guards.

## Out of Scope

- Project deletion, node editing, status changes, time-of-day scheduling.
- Workspace picker, multi-workspace, collaboration, sync, ICS/Google/Outlook integration, MCP,
  AI proposals, deploy, push.
- Date navigation (prev/next/today/date picker), project catalog sidebar, search/filter, mobile
  agenda, virtualization, large-data performance.
- Persistent undo/redo history across refreshes.
- Production build fixes (`turbopack.root`) unless required to verify a gate.

## Further Notes

- The reference Content OS design informs visual direction (anchored popovers, project color borders,
  stage-colored nodes) but the bounded scope above deliberately keeps multi-view navigation and
  content-specific stage names out of Slice 1.
- Project `colorToken` should be added to the project schema if it does not already exist, or reused
  if the CLI schema already carries it.
- Follow-up engineering debt from Slice 0 (aria-live move announcer, multi-node-cell keyboard cycling,
  grab cancel-on-blur, real adapter contract test) remains in the queue and may be picked up in Slice
  1.x or Slice 2.

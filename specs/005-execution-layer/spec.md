# 005 Execution Layer (Slice 3)

status: accepted
accepted_on: 2026-08-28
execution_authority: STARTED 2026-08-28 (human accepted in session)
source: Product Re-entry Review after 004 close (2026-08-27); user selected 执行层 from
candidates; grill-me decisions 2026-08-27 (Q1–Q12, three rounds, all confirmed).
Scope raw material: 004 spec non-goals ("focus/execution layer … deferred to a future
execution slice") + pomodoro/timeboxing design review 2026-08-01.

## Outcome

Make scheduled work executable: start a focus timer on any dated item, accumulate actual
minutes against plan, get warned when a day is over-scheduled, and dispose of yesterday's
unfinished items in one pass on open — all through the existing `ScheduleAdapter` seam and
the canonical workspace JSON.

## Accepted Scope

Twelve grill-me decisions (2026-08-27), all confirmed:

- **Focus timer, switchable modes**: starting focus on a dated item offers three modes —
  countdown (planned `endsAt − startsAt`, or 25 minutes for date-level items), count-up,
  pomodoro (25/5 cycles auto-derived from the block: the block duration maps to N cycles,
  the block's end stops the session). Mode is chosen at start.
- **Toolbar global timer bar**: while a session is active a bar in the toolbar shows the
  current item title, elapsed/remaining (mode-appropriate), pause/resume and stop. Visible
  in every view (matrix / month / week).
- **Single active timer**: starting a session stops any running one; the stopped session's
  elapsed minutes are credited to its item before the new one starts.
- **Actual minutes, canonical**: `ScheduleItem` gains optional `actualMinutes` (integer ≥
  0). Stopping/finishing a session adds the elapsed whole minutes. Session writes are time
  facts, not edits: they do NOT go on the undo stack.
- **Soft timebox**: countdown reaching zero plays a Web Audio beep (synthesized, no asset
  files) and the timer bar signals overtime; the session keeps counting and overtime minutes
  accumulate into `actualMinutes` until manually stopped. No hard-stop mode this slice.
- **Reload-resilient**: active session state lives in canonical storage
  (`workspace.json` gains optional `activeTimer: { itemId, mode, startedAt,
  elapsedBeforePauseSeconds, paused }`); reload/reopen resumes by wall clock. `schemaVersion`
  stays 1 with default fallback.
- **Progress display**: the inspector shows 实际 X 分钟 / 计划 Y 分钟 for dated items with
  actual or planned time; a week-agenda block with the active session shows a live
  remaining/elapsed line. No new progress chrome in matrix/month.
- **Rollover on open**: when the workspace loads and any item has `plainDate` < today with
  status ≠ done, a single disposition dialog lists them (title + date), each row offering
  改期今天 / 改期明天 / 标记完成 / 收回收件箱. Dated items of every kind qualify (timed
  blocks, all-day tasks, milestones); inbox items never qualify (undated by definition).
  暂不处理 dismisses until the next open. Every disposition is undoable through the
  existing command seam.
- **Capacity warning**: `workspace.json` gains optional `dailyCapacityMinutes` (default
  480), editable in a settings popover (stage-manager pattern). When a day's timed blocks
  sum past the threshold, that day's week-agenda column header and month-calendar cell
  header get a warning tint + tooltip showing the overage. Visualization only — never
  blocks scheduling.
- **Chinese localization**: all new chrome via `strings.ts`; schema enum values stay
  English.

## Non-goals

- No focus-session history (per-session start/end records), statistics, or reports —
  `actualMinutes` is the only canonical accumulation.
- No hard timebox (auto-stop/auto-complete), no per-item hard/soft choice.
- No system Notification API, no sound asset files, no multiple concurrent timers.
- No automatic rollover carry; disposition is always human-confirmed.
- No pomodoro long-break logic, no configurable cycle lengths (fixed 25/5).
- No capacity blocking, no per-day capacity, no weekly capacity.
- No undo for session writes; no persistent undo across refresh (unchanged); no redo.
- No mobile, no AI proposals, no sync, no deploy/push.

## Source Of Truth And Assumptions

- Slice 2 contract and delivered behavior: `specs/004-views-and-inbox/spec.md`; all
  Slice 0/1/2 interactions remain regression-guarded (146 e2e at close).
- Domain schema: `ScheduleItem` (`packages/core/src/domain/item.ts`) and `Workspace`
  (`packages/core/src/domain/workspace.ts`) both accept optional fields with
  `schemaVersion` 1 fallback (004.1 pattern).
- e2e harness is self-isolating (port 3211, dedicated root + distDir, TZ pinned) per
  004.UAT R3 item 9; gates never touch `.local-data/default-workspace`.
- 25+5 pomodoro compatibility with the 30-minute snap was validated in the 2026-08-01
  design review.

## Objective Acceptance

1. **Start/pause/stop**: from the inspector, start focus on a dated item in any of the
   three modes; the toolbar bar shows live elapsed/remaining; pause freezes the figure;
   stop credits whole minutes to `actualMinutes` (canonical, reload-persistent).
2. **Single timer**: starting a session on item B while item A runs credits A and starts
   B; only one bar ever shows.
3. **Soft overtime**: a countdown session reaching zero beeps (Web Audio) and shows
   overtime; the session continues; overtime minutes land in `actualMinutes` on stop.
4. **Pomodoro**: pomodoro mode on a 100-minute block runs 25/5 cycles derived from the
   block; reaching the block's end beeps and shows overtime — the session continues
   counting (soft, per the no-hard-boxing non-goal).
5. **Reload resilience**: with a session active (or paused), a browser reload resumes the
   correct figures by wall clock.
6. **Progress display**: inspector shows 实际/计划; the active block in the week agenda
   shows a live line. Matrix/month unchanged.
7. **Rollover**: with yesterday's unfinished items present, opening the app shows the
   disposition dialog; each action (today / tomorrow / done / inbox) persists, is
   undoable, and removes the row; 暂不处理 dismisses until next open.
8. **Capacity**: setting `dailyCapacityMinutes` persists via the settings popover; a day
   over threshold shows the warning tint + tooltip in week and month; scheduling is never
   blocked.
9. **Localization**: all new chrome is Chinese via `strings.ts`.
10. **Regression**: Slice 0/1/2 suites stay green; root vitest + 3 typechecks + full
    playwright + `next build` all pass.
11. **Human UAT**: pass per `specs/005-execution-layer/uat.md` legs.

## RED/TDD Plan (unit order)

1. **005.1 core**: `actualMinutes` on item schemas; `dailyCapacityMinutes` + `activeTimer`
   on workspace schema (optional, schemaVersion 1); service methods
   `startTimer/pauseTimer/stopTimer` (single-timer transfer, whole-minute credit, wall-clock
   resume math) with unit tests first.
2. **005.2 API + adapter**: `POST /api/timer/start|pause|stop`, `/api/state` carries
   `activeTimer` + `actualMinutes`; workspace PATCH for `dailyCapacityMinutes`.
3. **005.3 timer bar + inspector start**: mode choice, live figures, pause/resume/stop,
   single-timer transfer, reload resume; Web Audio beep + overtime state.
4. **005.4 progress display**: inspector 实际/计划; week block live line for the active
   session.
5. **005.5 rollover dialog**: detection on load, four dispositions (undoable), snooze.
6. **005.6 capacity warning**: settings popover field; week header + month cell tint and
   tooltip.
7. **005.7 close-out + Reviewer fan-out** per loop/VERIFIERS.md.

One bounded unit at a time; each unit RED → GREEN with one focused Playwright e2e per UI
capability plus core unit tests; evidence in `specs/005-execution-layer/tasks.md`.

## Verification

Verifier: `loop/VERIFIERS.md` (005 section to be added at Contract Gate): root
`pnpm run test`, typecheck ×3 (root / web / packages/core), stock
`pnpm --filter web exec playwright test` (self-isolating), `pnpm --filter web run build`.
Human UAT against a dev server on port 3210 with `.local-data/default-workspace`.

## Delivery Boundary

Same as 004: main branch, no push without explicit user request; commits authorized per
unit/round with `005:` prefixes; human UAT is the final acceptance gate.

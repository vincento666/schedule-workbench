# 006 Table, Timeline & Estimates (Slice 4)

status: accepted
accepted_on: 2026-09-01
execution_authority: STARTED 2026-09-01 (human accepted in session)
source: Product Re-entry Review after 005 close (2026-08-31); user selected candidates
1–3 (表格视图+搜索筛选 / timeline range bars / 预估vs实际) with 4–6 as ride-alongs;
grill-me decisions 2026-09-01 (Q1–Q12 + round-3 pins, two rounds, all confirmed as
recommended).
Scope raw material: 004 spec non-goals ("No table view, no search/filter panel …", "No
timeline range bars spanning multiple days …") + 005 close-out deferred lists +
loop/repowiki/content/research-pomodoro-and-date-controls-2026-08.md (TickTick
estimation model).

## Outcome

Give the workbench an oversight surface (a full-table view with search/filter/sort,
including inbox items), a week-Gantt timeline for seeing how the week's items lay across
days, and per-item estimated minutes to plan against the 005 actualMinutes — plus a bounded
engineering/test-hardening ride-along pack.

## Accepted Scope

Twelve grill-me decisions + round-3 pins (2026-09-01), all confirmed:

- **Slice shape**: one contract, four sequential units (006.1 table view, 006.2 timeline,
  006.3 estimates, 006.4 ride-along pack); each unit RED → GREEN with independent Checker;
  one human UAT at the end.
- **Table view**: third top-level view `[矩阵|日历|表格]`, persisted in localStorage like
  the existing view state. Read-only grid; clicking a row selects it and editing stays
  with the inspector (004 single-edit-path invariant). Columns: 状态 / 标题 / 类型 / 阶段 /
  项目 / 日期 / 时间 / 实际分钟 (预估分钟 added by 006.3). Every column header click-sorts,
  second click reverses; default order: date asc → startsAt asc; undated (inbox) items are
  included and sort last. Search = case-insensitive substring on title only; filters =
  multi-select chips for status / stage / kind / project; search and filters combine
  (AND). Search/filter chrome lives only in the table view (no global Ctrl+K this slice).
- **Timeline view (week Gantt)**: a third calendar sub-toggle `[月|周|时间线]`, localStorage
  persisted. Rows = the visible week's dated items sorted by date → startsAt; columns =
  Monday–Sunday with prev/today/next week navigation and the today column highlighted.
  Bars colored like chips (kind, or stage when `stageId` set); a time_block bar is
  positioned/sized proportionally to its startsAt/endsAt inside its day cell; date-level
  items span the full day cell. Interactions: read + click-select + whole-bar drag to
  another day (same undoable seam as month day-drag). No create, no edge resize.
  The 005 capacity warning tint stays week/month-only (not rendered here).
- **Estimated minutes**: `ScheduleItem` gains optional `estimatedMinutes` (integer ≥ 0;
  `schemaVersion` stays 1). Edited in the inspector via a minutes number input (settings
  popover validation pattern) plus a 按块时长填入 button shown only for timed time_blocks
  (fills `endsAt − startsAt`). Estimate edits go through the undoable edit seam (they are
  edits, not time facts; session writes to `actualMinutes` remain non-undoable). Display:
  inspector progress line becomes 实际 X / 预估 Y 分钟 (planned-line behavior preserved when
  no estimate); over-estimate (`actual > estimated`) shows warning color in the inspector
  line and in the table 实际 column only — no new chrome on matrix/week/month blocks.
- **Timer entry stays single-point**: table rows and timeline bars offer no start-focus
  button; focus starts from the inspector.
- **Ride-along pack (006.4)**: (a) workspace.tsx hook extraction
  (useFocusTimer / useRollover), 480-default consolidation (single source in core),
  stop route through the service layer — behavior-identical refactors; (b) test hardening:
  pomodoro 120s CI margin, real-clock flake windows, rollover 150ms settle hole; (c) four
  interaction leftovers: month in-cell same-slot rows side-by-side, week overlap
  hover-expand, user-facing notice on optimistic-update failure, axe scans on new chrome +
  the two new views. Exception allowed: a feature unit may absorb a refactor it genuinely
  depends on, noted in its evidence row.
- **Chinese localization**: all new chrome via `strings.ts`; schema enum values stay
  English.

## Non-goals

- No multi-day items (no `endsDate`; single `plainDate` model unchanged), no overnight
  blocks, no timeline resize/create.
- No inline editing inside the table; no global search (Ctrl+K), no saved filters.
- No estimate auto-derivation, no pomodoro-count estimates, no estimate-vs-actual
  reports/statistics beyond the two warning surfaces.
- No week-agenda keyboard drag, no all-day strip reorder (stay deferred).
- No changes to timer core semantics, rollover dialog behavior, or capacity rules.
- No mobile, no AI proposals, no sync, no deploy/push.

## Source Of Truth And Assumptions

- Slice 3 contract and delivered behavior: `specs/005-execution-layer/spec.md`; all
  Slice 0/1/2/3 interactions remain regression-guarded (195 e2e at 005 close).
- Domain schema: `ScheduleItem` (`packages/core/src/domain/item.ts`) accepts optional
  fields with `schemaVersion` 1 fallback (004.1/005.1 pattern).
- View switching state: `matrix | calendar` + `month | week` in localStorage (004);
  table and timeline extend the same mechanism, never canonical data.
- e2e harness self-isolation (port 3211, dedicated root + distDir, TZ pinned); gates never
  touch `.local-data/default-workspace` or port 3210.
- Research grounding: TickTick per-task Estimation (minutes vs actual side-by-side) —
  loop/repowiki/content/research-pomodoro-and-date-controls-2026-08.md.

## Objective Acceptance

1. **Table view**: switching to 表格 lists every item (dated + inbox) with all columns;
   header-click sorts each column both directions with inbox items last under the default
   order; title search narrows rows case-insensitively; status/stage/kind/project filter
   chips combine with each other and with search; clicking a row selects it and the
   inspector edits persist; the view choice survives reload.
2. **Timeline view**: the 时间线 sub-toggle shows the week's dated items as bars on the
   Monday–Sunday grid with navigation and today highlight; timed blocks reflect their
   intra-day span proportionally; dragging a bar to another day moves it (undoable) and
   persists across reload; month/week/matrix behavior unchanged.
3. **Estimates**: `estimatedMinutes` persists through the adapter (reload-safe);
   inspector accepts manual minutes and 按块时长填入 (timed blocks only); over-estimate
   warning shows in inspector + table only; estimate edits are undoable.
4. **Ride-along pack**: after 006.4, the named refactors are behavior-identical (all
   gates green with no test changes required for the refactors themselves); the four
   interaction leftovers behave as pinned and are e2e-covered; axe scans on new chrome +
   table/timeline produce no critical violations.
5. **Localization**: all new chrome is Chinese via `strings.ts`.
6. **Regression**: Slice 0/1/2/3 suites stay green; root vitest + 3 typechecks + full
   playwright + `next build` all pass.
7. **Human UAT**: pass per `specs/006-table-timeline-estimates/uat.md` legs.

## RED/TDD Plan (unit order)

1. **006.1 table view**: view switch + column render + sort + search + filter chips +
   row-select → inspector; inbox inclusion; localStorage persistence; e2e per capability.
2. **006.2 timeline view**: sub-toggle + week grid + bars (timed proportional, date-level
   full-cell) + navigation + today highlight + cross-day drag (undoable); e2e.
3. **006.3 estimates**: core schema + service surface for `estimatedMinutes` (unit tests
   first), inspector input + 按块时长填入, inspector/table warning surfaces; e2e.
4. **006.4 ride-along pack**: the three behavior-identical refactors; test hardening; the
   four interaction leftovers each with RED → GREEN e2e; axe scans.

One bounded unit at a time; evidence in `specs/006-table-timeline-estimates/tasks.md`.
Any unit may shrink (never grow) its pinned scope with an orchestrator note when a pin
proves unsound.

## Verification

Verifier: `loop/VERIFIERS.md` (006 section to be added at Contract Gate): root
`pnpm run test`, typecheck ×3 (root / web / packages/core), stock
`pnpm --filter web exec playwright test` (self-isolating), `pnpm --filter web run build`,
axe scan runner as pinned in 006.4. Human UAT against a dev server on port 3210 with
`.local-data/default-workspace`.

## Delivery Boundary

Same as 005: main branch, no push without explicit user request; commits authorized per
unit/round with `006:` prefixes; human UAT is the final acceptance gate.

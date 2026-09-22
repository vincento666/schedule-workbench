# 007 Multi-day Items & True Gantt Timeline (Slice 5)

status: accepted
accepted_on: 2026-09-22
execution_authority: STARTED 2026-09-22 (human accepted in session, ◦ secondary pins
confirmed wholesale)
source: 006 close-out Product Re-entry (2026-09-22); human selected "true multi-day Gantt"
over the deferred-candidate list. 006 Q3 had frozen multi-day/endsDate out of scope; this
slice deliberately unfreezes it. grill-me decisions 2026-09-22 (Q1–Q8, two rounds, all
confirmed as recommended).

## Outcome

Items can span multiple days, and the timeline view becomes a real Gantt: bars cross day
columns from start to end date, draggable as a whole and resizable at the edges.

## Accepted Scope

Eight grill-me decisions (2026-09-22), all confirmed, plus orchestrator secondary pins
(marked ◦, presented for wholesale confirmation at acceptance):

- **Q1 可跨天类型**: only `task` and `milestone` gain optional `endsDate`; `time_block`
  stays single-day (schema rejects `endsDate` on time_block with 400, same validation
  style as existing item routes).
- **Q2 粒度**: both granularities — date-level spans (`date` + `endsDate`, no times) and
  timed spans (additionally `startsAt` = first-day start, `endsAt` = last-day end; a timed
  multi-day item requires both times).
- **Q3 时间线交互**: spanning bars render across day columns; whole-bar drag shifts the
  entire span preserving length; left/right edge resize adjusts `date`/`endsDate`; all
  undoable through the existing edit/move seams. No drag-create.
- **Q4 其他视图**: month and week repeat the item in every covered day's cell (Google/
  Notion convention); matrix unchanged (first day only).
  - ◦ Week view: spanning items render in the all-day strip on each covered day regardless
    of times (the time grid stays time_block-only); times visible via inspector.
  - ◦ Month view: the chip appears in each covered day, same-slot grouping rules unchanged.
- **Q5 带时刻几何**: timeline bar is proportionally clipped on the first day (from
  `startsAt`) and last day (to `endsAt`); middle days full-cell. The 006.UAT R4 readable
  floor (56px min-width) applies to the visible portion; continuation ends are visually
  squared (rounded corners only at the true start/end of the bar).
- **Q6 计时/容量**: focus sessions credit `actualMinutes` on the day the session runs;
  daily capacity attribution unchanged; spanning items exert no capacity pressure beyond
  the timed blocks actually scheduled that day.
- **Q7 schema**: `endsDate` optional ISO date, `schemaVersion` stays 1 (estimatedMinutes
  precedent); no migration.
- **Q8 经典甘特特性**: none — no dependencies, no milestone diamonds, no critical path,
  no baseline.
- ◦ Inspector: the date row gains an optional 结束日期 date input (reusing the 005-era
  custom date control); clearing it returns the item to single-day; hidden for
  time_block. Invalid ranges (endsDate < date) revert with role=alert per the
  settings-popover validation pattern.
- ◦ Table view: 日期 column renders `M/D–M/D` for spans; sort key stays the start date;
  时间 column shows `startsAt–endsAt` when present.
- ◦ Rollover: overdue judged by `endsDate ?? date`; the existing rollover actions keep a
  span's length (moving shifts `date` and `endsDate` together).
- ◦ Undo: `date`/`endsDate`/time edits and timeline drags/resizes go through the existing
  undoable seams; undo-delete restore behavior unchanged (still drops minutes fields —
  known deferred candidate).
- **Chinese localization**: all new chrome via `strings.ts`; schema values stay English.

## Non-goals

- No multi-day `time_block`, no overnight blocks.
- No timeline drag-create; no dependencies/links, milestone diamonds, critical path,
  baselines.
- No capacity/rollover semantics redesign beyond the ◦ pins above; no timer-core changes.
- No matrix-view spanning display, no table date-range editing (read-only display).
- No mobile, no AI proposals, no sync, no deploy/push.

## Source Of Truth And Assumptions

- Slice 4 contract and delivered behavior: `specs/006-table-timeline-estimates/spec.md`
  (CLOSED, UAT PASS 2026-09-22); Slice 0–4 suites regression-guarded (238 e2e at 006
  close).
- Domain schema: `packages/core/src/domain/item.ts` optional-field pattern,
  `schemaVersion` 1.
- Route carry-forward lesson (006 Compound Gate): PUT routes must explicitly carry
  `endsDate` forward on unrelated edits, with a regression pin.
- Timeline rendering: `web/app/lib/timeline-layout.ts` + `components/timeline-view.tsx`;
  006.UAT R4 floor/clamp contract stays in force for spanning bars.
- e2e harness self-isolation; gates never touch port 3210 or
  `.local-data/default-workspace`.

## Objective Acceptance

1. **Schema/core**: `endsDate` persists (optional, task/milestone only, 400 on
   time_block); PUT carry-forward regression-pinned; validation rejects
   `endsDate < date`.
2. **Timeline Gantt**: a spanning item renders one continuous bar across its day columns
   (clipped first/last when timed, squared continuation ends); whole-bar drag shifts the
   span preserving length; edge resize edits start/end date; both undoable and persistent
   across reload; single-day rendering (006 + R4) unchanged.
3. **Surfaces**: inspector 结束日期 input (set/clear/invalid-revert, hidden on
   time_block); month + week all-day strip repeat the item on covered days; matrix
   unchanged; table 日期 shows the range.
4. **Rollover**: overdue uses `endsDate ?? date`; rollover actions preserve span length.
5. **Localization**: all new chrome Chinese.
6. **Regression**: Slice 0–4 suites stay green; root vitest + 3 typechecks + full
   playwright + `.next-gate` build all pass; axe scan on the changed chrome.
7. **Human UAT**: pass per `specs/007-multiday-gantt/uat.md` legs.

## RED/TDD Plan (unit order)

1. **007.1 schema + core + routes**: `endsDate` optional field, kind/range validation,
   PUT carry-forward + regression pin, service surface; unit + API tests.
2. **007.2 timeline spanning bars**: layout math (span fractions, first/last clip,
   continuation styling), whole-bar span drag, edge resize, undo; e2e geometry pins.
3. **007.3 surfaces**: inspector 结束日期, month/week repetition, table range display;
   e2e per surface + axe scan.
4. **007.4 rollover span semantics + hardening**: overdue rule, span-preserving actions,
   e2e; axe/zh-CN sweeps.

One bounded unit at a time; evidence in `specs/007-multiday-gantt/tasks.md`. Any unit may
shrink (never grow) its pinned scope with an orchestrator note when a pin proves unsound.

## Verification

Verifier: `loop/VERIFIERS.md` (007 section to be added at Contract Gate): root
`pnpm run test`, typecheck ×3, `pnpm --filter web exec playwright test` (self-isolating),
`SCHEDULE_WORKBENCH_NEXT_DIST_DIR=.next-gate pnpm --filter web run build`, axe scan runner.
Human UAT against the dev server on port 3210 with `.local-data/default-workspace`.

## Delivery Boundary

Same as 006: main branch, no push without explicit user request; commits authorized per
unit/round with `007:` prefixes; human UAT is the final acceptance gate.

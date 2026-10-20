# 009 View Consistency Completion (Slice 7)

status: accepted
accepted_on: 2026-10-20
execution_authority: STARTED 2026-10-20 (human accepted the contract and the Direction 1 scope on
  2026-10-20; the four deferred debt items were examined and deliberately left out of this slice)
proposed: 2026-10-20
source: Slice 008 close-out Product Re-entry (2026-10-20, `8c78692` + the decision commit) → user
selected **Direction 1 (consistency completion and debt, no new product surface)** on 2026-10-20
after reviewing `.omx/drafts/2026-10-20-slice-009-product-reentry.md`.

## Outcome

The last cross-view disagreement is closed — under a `sunday` workspace the matrix's four-week
range starts on Sunday like every other week-shaped view — the week-start type has one source
instead of four, and the rollover panel stops showing a spanning item's start date as if it were
the whole story. No new product surface.

## Accepted Scope

Two bounded units, executed one at a time. Each may shrink but never grow its pinned scope
without an orchestrator note.

### 009.1 The matrix range follows `weekStart`, and the week-start type has one source

(Candidate A + the entangled part of Candidate B.)

- **The defect.** `web/app/api/state/route.ts:62` computed the matrix's data range from a
  hardcoded `getMonday(today)` (the helper itself at `:14`) and returned `rangeStart … rangeEnd`
  (today + 27 days) to every client. The matrix renders those 28 days as its columns (`generateDays(state.rangeStart,
  state.rangeEnd)` in `web/app/prototype/workspace.tsx:1222`), so its week columns always start on
  Monday — while the month grid, the week agenda and the timeline all start on the workspace's
  `weekStart` since 008.2. Under a `sunday` workspace the matrix is the last view that disagrees.
- **The fix.** The range's first day becomes the week-start day of the week containing `today`,
  taken from the workspace's `weekStart` (the route already parses the workspace before computing
  the range). The 28-day length and the `rangeEnd` are unchanged.
- **One source for the type.** The `"monday" | "sunday"` union is currently written out in four
  places (`web/app/lib/timeline-layout.ts`, `web/app/actions.ts`,
  `web/app/components/month-calendar.tsx`, `web/app/components/week-agenda.tsx`) while the real
  source is the core schema (`packages/core/src/domain/workspace.ts:50`). 008.2 added a fifth
  consumer and the duplication grew with the feature. This unit introduces
  `web/app/lib/week-start.ts` owning the `WeekStart` type and the week-start day math. The four
  duplicated unions collapse to that one declaration: `timeline-layout.ts` **deletes** its copy
  (the week rule moved out with it) and `actions.ts`, `month-calendar.tsx` and `week-agenda.tsx`
  import the type. The core schema stays the origin of the allowed values; the web module is the
  single place the app reads them.
  > **Orchestrator note (2026-10-20, after 009.1's Reviewer audit).** The original wording said
  > "the four duplicated unions import from it" — for `timeline-layout.ts` it is a DELETION, not an
  > import. Corrected here, in the archived change's proposal and task list, and in the slice
  > ledger, so every record says the same thing.
- **What must NOT move.** `isWeekend` (`web/app/components/schedule-matrix.tsx:41`) is
  day-of-week based (Saturday and Sunday), not week-position based, so the weekend styling stays
  correct under either week start and must not be rewritten. The `monday` result must be
  byte-identical to today's — the locked 002 baseline PNG is a Monday workspace, so the visible
  matrix under `monday` must not move.
- **RED/TDD:** RED 1 — a unit test for the extracted pure range function, asserting that
  `weekStart: "sunday"` yields the Sunday of the week containing `today` and that `"monday"`
  reproduces today's range exactly (the monday case is a regression pin, not a tautology: it
  names the concrete dates). RED 2 — an e2e that, under a `sunday` workspace, the matrix's first
  column is Sunday and the 28 columns run Sunday→Saturday four times, with the existing matrix
  pins staying green under `monday` and gaining `sunday` counterparts. RED must be quoted in
  evidence before GREEN.
- **No scope growth:** no `weekStart` settings UI, no schema change, no change to the matrix's
  28-day window length, no weekend-styling rewrite, no 002 baseline PNG refresh.

### 009.2 The rollover panel shows a span's range, not only its start date

(Candidate C — the reproducible half.)

- **The defect.** `web/app/components/rollover-dialog.tsx:83` renders `formatDayZh(row.date)` for
  every overdue row, and `RolloverRow` (`rollover-dialog.tsx:10-20`) carries only the start date.
  But the overdue rule itself is span-aware: `isOverdueBefore` judges by `endsDate ?? date`, so a
  span that ended on 07-20 is overdue while its start is 07-14 — the panel then shows "7月14日",
  which reads as if the item ended before it even started. The table view already renders the
  range for the same item (007.3: `formatDateRangeZh`).
- **The fix.** The row carries the item's end date and renders the range with the existing
  `formatDateRangeZh` helper in `web/app/lib/strings.ts` (the same helper the table view uses, so
  the two surfaces cannot drift). Single-day items keep their single date. No new string, no new
  chrome.
- **RED/TDD:** RED — an e2e that opens the rollover dialog with a spanning overdue item and
  asserts the row shows the range, not the start date alone. RED must be quoted in evidence before
  GREEN.
- **No scope growth:** the four dispositions, the dismissal behaviour and the 007 UAT-covered
  interactions stay exactly as they are; this unit changes what one label says and nothing else.
- **Recorded as NOT in scope:** the FilePanel inspector rail intercepting view-switcher clicks
  (007 open point). It never reproduced at 1280×800, so it has no failing case to fix — it stays
  an observation in the carried-forward list, not a unit.

## Deferred — explicitly NOT in this slice

The Product Re-entry draft listed a wider debt set. Each item below is deliberately excluded, with
the reason, so the exclusion is a decision rather than an omission:

| Item | Why deferred |
| --- | --- |
| `timeline-layout.ts` module split (`span.ts`) | A large pure refactor with no product payoff, on the module that every calendar surface imports. It deserves its own slice with its own regression budget, not a rider on a week-start unit. |
| `applyMove` options-object refactor | Touches the drag/move hot path with no behavior change; pure churn on a path that is already covered by 007's drag pins. |
| `TimelineBar` / `TimelineSpanBar` markup dedup | The two components render deliberately different things (one cell vs. a continuous bar); the duplication is smaller than it looks and the risk is not zero. |
| `plainDate` / `date` naming alignment | This is a canonical field-name change across the API contract and every consumer — a product-visible naming decision, not debt. It needs its own contract, not a rider. |
| The suspended `nested-interactive` a11y finding | Measured, declined and suspended by human decision on 2026-10-20. Re-opening it is a product decision, not a cleanup task. |

## Non-goals

- No new product surface: no cross-view search/filter, no virtualization, no mobile agenda, no
  DST/timezone work. Those are PRD §12 items, and the PRD is a historical source that no longer
  exists on this machine — they need product-intent re-confirmation before they can be contracted.
- No `weekStart` settings UI, and no write path for `weekStart` (the field stays reachable only
  through a workspace file or an import).
- No schema change to `weekStart` / `defaultTimeZone`.
- No 002 baseline PNG content change.
- No OpenSpec backfill of slices 001–007 into the capability-truth layer.
- No mobile, AI, sync, deploy or push.

## Source Of Truth And Assumptions

- The accepted product truth is the accepted slice specs plus the recorded decisions. The PRD
  (`定制日程管理 Web 站产品规划-v0.1.md`) is **historical** — it drove slices 001–007, was never
  maintained, and no longer exists on this machine. Nothing in this contract depends on it.
- The week-start truth is `packages/core/src/domain/workspace.ts:50` (`weekStart: z.enum(["monday",
  "sunday"])`), and the 008.2 delivery is the reference for how the three week-shaped views agree
  (`specs/008-consistency-and-integrity/spec.md` unit 008.2, the OpenSpec capability spec
  `openspec/specs/timeline-view/spec.md`).
- The matrix's 28-day window and its weekend styling are pre-existing behavior, not part of this
  contract's subject — only its FIRST day moves.
- The 007 rollover evidence (`specs/007-multiday-gantt/uat.md`) covers the rollover panel's
  interactions; 009.2 changes a label inside it and needs its own acceptance.

## Objective Acceptance

1. **Matrix range:** with `weekStart: "sunday"`, the matrix's 28 columns start on Sunday and run
   Sunday→Saturday four times; with `"monday"` they start on Monday, exactly as before.
2. **Monday is unchanged:** the `monday` range is identical to today's, the existing matrix pins
   stay green, and the locked 002 baseline PNG is not refreshed. The visible matrix under a Monday
   workspace must not move.
3. **One week-start source:** the `"monday" | "sunday"` union is written in one place in the web
   app (`web/app/lib/week-start.ts`), with no behavior change from removing the duplicates.
4. **Sunday counterparts:** the matrix pins that exist for `monday` have `sunday` counterparts,
   anchored on the discriminating dimension (column order / column count) rather than only on a
   date — the 008.2 lesson: an assertion located only by a date passes under both week starts.
5. **Rollover range:** a spanning overdue item shows its range (M/D–M/D, the table view's format)
   in the rollover panel; a single-day item still shows one date; the four dispositions and the
   dismissal behaviour are unchanged.
6. **Localization:** any new chrome goes through `strings.ts` in zh-CN. 009.2 introduces no new
   string; 009.1 introduces no chrome at all.
7. **Regression:** slices 0–6 stay green; root vitest, three typechecks, full Playwright and the
   `.next-gate` production build all pass; a final `git status --porcelain` is empty.
8. **Human UAT:** not required as a separate leg set — 009.1 changes no visible geometry under a
   Monday workspace and 009.2 changes one label. If a human wants a visual pass on the rollover
   label, record it in this slice's `uat.md` with the same provenance note the 007 file carries.

## RED/TDD Plan (unit order)

> **Orchestrator note (2026-10-20, at acceptance).** The first draft of this plan put "the API
> range" in GREEN 1 and "the range change" in GREEN 2 — the same change in two steps. Corrected:
> GREEN 1 lands the RULE (the `web/app/lib/week-start.ts` module, the four de-duplicated unions and
> the unit pins), while the ROUTE keeps ignoring it, so no user-visible behavior moves yet; RED 2
> is then the e2e that observes the matrix still starting on Monday under a Sunday workspace, and
> GREEN 2 is the route applying the rule. The split matters: it keeps the behavioral change
> observable as its own RED.

- **009.1** RED 1 (unit: the extracted range function — the module does not exist yet, so the
  suite fails at the import; the 008.1 "module absent" precedent) → GREEN 1 (the
  `web/app/lib/week-start.ts` module owning the week rule, the four de-duplicated unions, and the
  unit pins; the route still ignores `weekStart`, so nothing user-visible moves) → RED 2 (e2e: the
  matrix under a Sunday workspace still starts on Monday — an assertion-level red) → GREEN 2 (the
  route applies the rule) → mutation proof (the range ignoring `weekStart` turns the pins red
  while the Monday control stays green) → the 006/007 matrix pins stay green. The suite as a
  whole runs under the default monday workspace; a representative date-sensitive subset of those
  pins was additionally verified under a sunday workspace.
- **009.2** RED (e2e: the rollover row shows the range) → GREEN (the row carries the end date and
  renders `formatDateRangeZh`).

## Verification

The gates in `loop/VERIFIERS.md` (the 009 section is added at the Contract Gate) are the whole
gate: root regression, three typechecks, full Playwright, the production build gate, plus the 008.1
write-isolation checks (`git status --porcelain` empty, `web/next-env.d.ts` still importing
`./.next/dev/types/routes.d.ts`) — those still run, because 009 changes files a build touches.

The e2e gate remains self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the
UAT dev server on 3210 and `.local-data/default-workspace` must never be touched.

## Delivery Boundary

- 009 is executed on `main` with the same Builder → Checker → Reviewer separation as 008, one unit
  at a time, and every unit's evidence lands in `specs/009-view-consistency-completion/tasks.md`.
- No push, no deploy, no release: commits stay local until the human asks.
- The Contract Gate deliverables are: this spec, the 009 section in `loop/VERIFIERS.md`, and the
  OpenSpec capability specs for the two capabilities this slice touches — `matrix-view` (the range
  and its columns) and `rollover` (the panel's rows and labels) — so the capability-truth layer
  carries the delivered behavior instead of describing the old truth.

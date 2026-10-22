# 011 Gantt Time Axis (Slice 9)

status: **draft — PENDING HUMAN ACCEPTANCE (the Contract Gate has not been held)**
proposed: 2026-10-22
parent_contract: `specs/010-week-start-reachability/spec.md` — 011 is a **supplement to 010's
intent**, not a reopening of 010 (see "Why a new slice and not a reopened 010" below).

> **Orchestrator note (2026-10-22, at drafting).** This contract is a DRAFT. Nothing in it is
> executed yet: there is no product write, no schema change, no OpenSpec change, and no acceptance
> evidence — the write guard is deliberately closed (`loop/CURRENT.md` `status: draft`). The human
> asked for this work directly ("先解决这个作为010的补充规格") and settled the two behavioral forks
> by questionnaire on 2026-10-22 (挂钟拖拽; 1h/30min/15min 三档、默认 30min). What is still open is
> the Contract Gate itself, with the four decisions listed at the end of this document.

## Outcome

The timeline (Gantt) view today has **two time axes that do not agree**, and no single coordinate
system to read a schedule against.

- The **row axis carries a time**: `rowLabel` returns `HH:mm` for a timed block and `M/D` for a
  date-level item (`web/app/lib/timeline-layout.ts:110-114`). That label is a *patch*, and its own
  comment says so — "日期已由所在日列表达" ("the date is already expressed by the day column it
  sits in"). It was written because the axis was invisible; it makes the vertical axis carry a date
  for some rows and a time for others, which is exactly the mixing the human complained about.
- The **column axis is seven separate cells with 4px gutters between them**
  (`web/app/globals.css:1572-1577`), so the horizontal scale is not a time scale: a bar's width is
  *not* its duration. `barFraction` maps 00:00–24:00 into a percentage of one day cell
  (`web/app/lib/timeline-layout.ts:132-140`), and `trackOffsetCss` / `trackWidthCss` then add the
  inter-cell gaps back into the geometry (`web/app/lib/timeline-layout.ts:188-202`). A 60-minute
  bar and a 90-minute bar on different days do not have widths in the ratio 1 : 1.5.
- The result reads as neither a calendar nor a Gantt. There is no time scale to read against, no
  time ruler, and the only place a user can read a time is a two-character patch in a 48-pixel
  column.

011 gives the timeline **one continuous wall-clock axis** and lets the axis carry the time. The
horizontal axis becomes a single linear map from wall-clock instant to position across the visible
week; the seven days become *segments of that axis* (equal, adjacent, separated by a drawn
boundary rather than by a gutter); a visible, multi-granularity time ruler rides on it; and the
vertical axis stops carrying time and starts carrying the item's identity. Drag and resize then
work on the same coordinate system the user reads: the time follows the pointer, the duration does
not change.

**Two decisions the human settled on 2026-10-22** (questionnaire `ask_439ae8183b007857c9b3b336`):

1. **挂钟拖拽 (wall-clock drag)** — dragging a timed bar moves its *start instant* to follow the
   pointer; the duration is preserved.
2. **1h / 30min / 15min three tiers, default 30min** — the time ruler's granularity is
   switchable, and the finer tiers are what make fine adjustment of a block possible.

## Why a new slice and not a reopened 010

010 is **CLOSED** with a recorded verdict — SATISFIED WITH ONE CLAUSE WAIVED BY THE HUMAN, 2026-10-21
(`loop/CURRENT.md` `goal_gate`). Two facts make "reopen 010" the wrong carrier:

1. 010's contract froze its scope: "no new view, no change to the views" (`specs/010-…/spec.md`
   Non-goals; also `loop/CURRENT.md` `frozen_scope`). A view rework is outside that freeze, and
   010's verdict was reached under that freeze.
2. Reopening a closed slice would rewrite the surface its verdict was measured against. The verdict
   is evidence; it must not be disturbed.

So 011 is a **new slice whose `parent_contract` points at the 010 contract for provenance**: it
delivers the coordinate-system change the 010 line left open, with its own scope, acceptance and
evidence, and it does not touch 010's contract, verdict, ledger or baseline.

## Accepted Scope

Two bounded units, executed one at a time. Each may shrink but never grow its pinned scope without
an orchestrator note. The split is **read/geometry first, interaction second**: 011.1 changes what
the view *shows* and is a pure presentation change (no persistence, no schema), and 011.2 changes
what the user *does* with it (and is the only unit that writes item data).

### 011.1 One continuous wall-clock axis, and a vertical axis without time

- **The gap.** The geometry is spread across three functions with three different coordinate
  systems: `barFraction` works in *percent of one day cell* (`web/app/lib/timeline-layout.ts:132`),
  `spanGeometry` works in *fractional day coordinates over the week* (`:163`), and
  `trackOffsetCss`/`trackWidthCss` translate those into CSS that *re-adds the 4px gutters*
  (`:188-202`). The view renders the bar of a non-spanning item **inside its day cell**
  (`web/app/components/timeline-view.tsx:313-331`) and the bar of a spanning item directly in the
  track (`:332-341`) — two placement rules, one track. The track itself is
  `repeat(7, minmax(0, 1fr))` with a `gap: 4px` (`web/app/globals.css:1572-1577`), so "one day" is
  not a fixed number of pixels and the same duration is a different number of pixels in every
  column.
- **The fix.** One axis, one geometry function, one placement rule.
  - **The domain** is the visible week: 00:00 on the week's first day → 24:00 on the week's
    seventh day — 10080 minutes, laid out from `weekDates(anchor, weekStart)`
    (`web/app/lib/week-start.ts:58`), so the axis honors the workspace's week start exactly as the
    seven columns do today.
  - **The seven days become equal, adjacent segments of that axis.** The 4px gutter is gone; the
    boundary between two days is a separator drawn *on* the axis. The seven day segments are
    exactly equal in width, and the header's date labels stay in place over their own segment.
  - **A bar's horizontal extent is `[start instant, end instant)` mapped linearly onto the axis.**
    Therefore a bar's width is exactly proportional to its duration, independent of the day it
    starts on: a 60-minute bar occupies 1/168 of the axis width, whatever day it sits on. This is
    the property the current geometry cannot deliver, and it is the whole point of the change.
  - **One placement rule for every bar.** Every bar — single-day timed, date-level, spanning — is
    positioned against the axis, not against a day cell. A date-level item renders as a full-day
    band (00:00 → 24:00 of its date); a timed block renders as the proportional share of its
    duration; a multi-day span renders as ONE bar from its start instant to its end instant,
    clipped to the visible week, keeping today's squared continuation ends and their markers.
  - **The time ruler.** The axis carries labeled time ticks (`HH:mm`) at the selected tier, and the
    date labels (the existing `周X M/D` format, `web/app/components/timeline-view.tsx:198-201`)
    sit on the day boundaries. The axis therefore shows the week dates *and* the times, which is
    what "时间刻度隐式附加到横轴" asks for.
  - **The scale.** Fixed per tier, not adaptive: all seven day segments have the same width, and a
    bar's pixel width equals `durationHours × (dayWidth / 24)`. The legibility floor is **one tick
    interval ≥ 40 CSS pixels** at every tier, so a tick's `HH:mm` label is never truncated or
    overlapped. The tiers are 1h / 30min / 15min (the human's decision); at the default 30min
    tier one hour is 80px, at 1h it is 40px, at 15min it is 160px.
  - **The horizontal space comes from scrolling.** The track scrolls horizontally; its scroll width
    is the whole week and exceeds its client width at every tier. The row-label column stays
    fixed (sticky) on the left while the axis scrolls, and the header's date labels and tick ruler
    scroll in lockstep with the rows, so a tick is always above the bar it measures. This follows
    the repo's existing precedent — the matrix scrolls horizontally today
    (`web/app/globals.css:169-177`, `overflow-x: auto` at `:174`).
  - **The view opens on today.** The axis is scrolled so the current day is at the left edge of
    the viewport on load. A Gantt that opens on an empty Monday 00:00 is worse than useless, and
    the week is 10080 minutes wide at every tier.
- **The vertical axis stops carrying time.** The row label shows **the item's title**, not a date
  and not a time (`web/app/components/timeline-view.tsx:312` renders `rowLabel(shown)` today). The
  label column is at least 120 CSS pixels wide — a zh-CN title must be legible — and it is sticky
  while the axis scrolls. The 006.UAT R4 patch is retired with its reason: the row label stops
  being a workaround for an invisible axis.
- **The bar carries its own time.** A bar's accessible name carries the item's **time range**
  (`HH:mm–HH:mm`), its title, its kind and its status, and the same range is in its tooltip — so a
  user who needs the exact time of one block does not have to read it off the ruler.
- **What must NOT move.** No schema change and no `schemaVersion` bump — the item model already
  carries `startsAt`/`endsAt`/`endsDate` (`packages/core/src/domain/item.ts:105-123`) and the
  wall-clock validation is untouched (`packages/core/src/wall-clock.ts:7-15`). No new dependency.
  No new view. No change to the item model, the wall-clock predicates, the week-start rule
  (`web/app/lib/week-start.ts`), the matrix, the month grid, the table view or the **week agenda**
  — the agenda owns its own 06:00–24:00 axis (`web/app/components/week-agenda.tsx:18-20`) and 011
  does not touch it. No change to the row set, the row order, the empty state or the week
  navigation. The **002 baseline PNGs do not move**: the capture asserts the *matrix* grid
  (`web/e2e/screenshots.spec.ts:13`) and never opens the timeline, so the captured view is
  untouched and no re-capture is needed.
- **RED/TDD:** RED 1 (unit, `tests/web/timeline-layout.test.ts`) — the axis geometry function that
  does not exist yet: a 60-minute bar's share of the week is exactly 1/168; a 23:30 → 00:30
  next-day span crosses exactly one day boundary; a date-level item occupies exactly one day; a
  span that starts before the visible week clips to 0 and keeps its continuation marker. RED 2
  (e2e) — the rendered axis: seven equal, adjacent day segments with no gutter between them, a
  labeled tick at the default tier, and a row label that shows the title and no time. GREEN — the
  geometry module, the view, and the CSS rework. Plus mutation proofs: a bar still sized by
  `barFraction` (per day cell) turns the 1/168 pin red, and a restored 4px gutter turns the
  "equal and adjacent segments" pin red.
- **The truth layer changes with the read side.** `openspec/specs/timeline-view/spec.md` carries
  five requirements today, and three of their scenarios describe the geometry this unit replaces:
  "Timed bar is proportionally clipped" (`:44-46`), "Readable width floor (56px)" (`:48-51`) and
  "Week column layout — exactly seven day columns" (`:13-17`). They are updated through the
  repo's change-proposal → archive route (`openspec/changes/<name>/` with a `proposal.md` and the
  capability's spec delta, archived under a date-prefixed directory, as `2026-10-21-…` did), so
  the truth files are updated exactly once.

### 011.2 Wall-clock drag, tick-granular resize, and handles on timed blocks

- **The gap.** The timeline can move a bar between days, but it cannot move a bar *within a day*:
  the drop target is resolved by hit-testing `.timeline-day-col` and returns a **date**
  (`web/app/prototype/workspace.tsx:124-138`), and the commit writes only `plainDate` /
  `endsDate` (`:958-968`). The edge handles are **day-granular** — `timelineResizeResult` takes a
  `targetDay` (`:846-867`) — and a `time_block` has **no handles at all**
  (`web/app/components/timeline-view.tsx:51-54`, and the truth layer's "Time blocks offer no
  resize handles", `openspec/specs/timeline-view/spec.md:53-55`). So the Gantt's most basic
  scheduling gesture — "make this meeting start at 10:00 instead of 09:30" — is not available in
  this view at all.
- **The fix.**
  - **挂钟拖拽 (the human's decision).** Dragging a **timed** item moves its start instant to
    follow the pointer: the pointer's horizontal displacement is converted to wall-clock minutes
    and the item's start moves with it, **the duration is preserved** (the end moves by the same
    amount). The new start snaps to the current tier's tick interval (30min by default) — the
    house's own snapping rule (`web/app/components/week-agenda.tsx:22-24`, and
    `web/app/lib/time-track.ts:21-23`).
  - **The drop target becomes an instant.** The pointer hit-test resolves a *date and a minute*
    against the axis — never dnd-kit's stale `over`. The existing rule stays and is extended:
    "the target is resolved by hit-testing the pointer against the axis, never from a stale
    drag-overlay state" (`openspec/specs/timeline-view/spec.md:112-115`).
  - **A date-level item (no times) keeps its day-granularity drag** — it gains no time of day.
    A multi-day span shifts as a whole: both endpoints move by the same wall-clock delta, so the
    span's length in days *and* its time of day are preserved.
  - **Edge resize becomes tick-granular for timed items.** A timed item exposes edge handles —
    **including a `time_block`**, which today has none. Dragging an edge moves that edge along
    the wall clock, snapped to the current tier, with a **minimum duration of one tick** (a block
    cannot be shortened to nothing).
  - **The bounds are the model's own.** A same-day timed block stays inside its own day: a
    `time_block` may not carry `endsDate` (`packages/core/src/domain/item.ts:83-87`) and a
    same-day range requires `endsAt` after `startsAt` (`:61-64`). A timed multi-day span's start
    stays on its first day and its end on its last day.
  - **A date-level item keeps today's day-granularity resize** — create a span, shrink back to one
    day and clear `endsDate` — unchanged.
  - **The preview is the commit.** Today's `timelineResizeResult` is already shared between the
    drag preview and the drop (`web/app/prototype/workspace.tsx:869-884`); it now works in
    instants instead of dates.
  - **Persistence and undo are unchanged.** Every change persists across reload and is undoable
    through the undo stack, which restores the dates and the times.
- **What must NOT move.** No schema change; no new dependency; no change to the item model or the
  wall-clock validation; no change to the week agenda's own resize rules (its alt-key 15-minute
  fine adjustment at `web/app/prototype/workspace.tsx:977` stays the agenda's); no change to the
  matrix, month, table or week-agenda views; no change to the 002 baseline.
- **RED/TDD:** RED 3 (e2e) — dragging a timed bar changes `startsAt` **and** `endsAt` together
  (duration preserved), the new start lands on a tier-snapped minute, and the change is persisted
  and undoable. RED 4 (e2e) — a `time_block` exposes edge handles and an edge drag snaps to the
  tier. GREEN — the instant-based drag and resize paths, plus the handles on timed blocks. Plus
  mutation proofs: a drag that keeps today's date-only behavior (the date moves, the times do not)
  turns RED 3 red; a resize that snaps to 5-minute steps instead of the tier turns RED 4 red.
- **The truth layer changes with the interaction side.** The capability's "Span interaction"
  requirement is updated through its own change proposal: the drag now resolves an instant, the
  resize is tick-granular, and "Only task and milestone spans are resizable"
  (`openspec/specs/timeline-view/spec.md:103-105`) is **reversed** for timed blocks.

## Deferred — explicitly NOT in this slice

Each item below is deliberately excluded, with the reason, so the exclusion is a decision rather
than an omission:

| Item | Why deferred |
| --- | --- |
| Virtualizing the ruler | At the finest tier the week carries 672 ticks (168 h × 4 per hour). That is a lot of small nodes but not a problem; virtualizing the axis would add a scroll/resize measurement surface for no user-visible gain at this scale. |
| A "fit the week to the viewport" mode | The scale is fixed per tier so that a bar's pixel width is a deterministic function of its duration — that is what makes "width = duration" a pinnable property rather than a viewport-dependent approximation. A fit mode would reintroduce the ambiguity 011 removes. |
| Cross-midnight `time_block`s | The model forbids `endsDate` on a `time_block` (`packages/core/src/domain/item.ts:83-87`); supporting one is a data-model change, not a view change. |
| Pinch-zoom / dragging the ruler to pan | The tier selector plus horizontal scrolling cover the need; a gesture model is a separate product decision. |
| The week agenda's own axis | The agenda has its own 06:00–24:00 vertical axis (`web/app/components/week-agenda.tsx:18-20`). It is a different view with a different purpose; 011 changes the timeline only. |
| The matrix, month calendar and table views | Not in scope: 011 is the timeline's coordinate system. |
| 010's deferred items (the `aiWritePolicy`/`defaultTimeZone` controls, the CLI flag, the fresh-workspace defaults, the PRD §12 capability gaps, the suspended `nested-interactive` finding, the three unpinned truth-layer scenarios) | Unchanged from 010's Deferred table — none of them is a timeline-geometry question. |
| `docs/prd/` | Another line's live, still-unaccepted PRD drafts. 010's contract forbade touching them and the human ruled on 2026-10-21 to keep them; 011 does the same. |
| The team-project-workbench direction | The human's ordering is 011 first, then Direction 2 (team-project-workbench). 011 does not pre-empt it. |

## Non-goals

- No schema change and no `schemaVersion` bump; no change to the item model or to the wall-clock
  predicates.
- No new view, no new npm dependency, no new route.
- No change to the week-start rule, to the matrix's 28-day window, or to the month, table and
  week-agenda views.
- No persistence of the tick tier: it is view-local state, not workspace state, and it does not
  survive a reload. (This deliberately differs from the calendar-mode sub-toggle, which *is*
  persisted in `localStorage` under `sw.calendarMode` — `web/e2e/timeline-view.spec.ts:122`.)
- No change to the row set, the row order, the week navigation or the empty state.
- No change to the captured default view, and therefore **no re-capture of the 002 baseline PNGs**.
- No OpenSpec backfill of slices 001–007; the truth layer gains only what 011 delivers.
- No mobile, AI, sync, deploy or push.

## Source Of Truth And Assumptions

- **Intent source.** The human's own statements on 2026-10-22, in the loop session: the vertical
  axis "太乱了既有日期又有时间，没有统一坐标系展示甘特图，而且也不太符合主流甘特图的定义和
  样式"; the proposal to attach the time scale implicitly to the horizontal axis ("显示是周日期")
  with multiple granularities for adjusting blocks; and the two questionnaire decisions (挂钟拖拽;
  1h/30min/15min, default 30min). The 010 closure's Product Re-entry draft
  (`.omx/drafts/2026-10-21-slice-011-product-reentry.md`) is the procedural predecessor.
- **No PRD was drafted for 011.** The human directed the *spec* form directly, and the PRD storage
  convention (`loop/spec-flow.md` §PRD Storage) keeps `docs/prd/` for PRD drafts only — a
  directory this slice must not touch. So 011's intent source is the human's statements, not a
  PRD, and this document is the behavior contract.
- **The behavior truth** is the accepted slice specs plus the recorded decisions. The PRD
  (`定制日程管理 Web 站产品规划-v0.1.md`) is historical and does not exist on this machine;
  nothing here depends on it.
- **Assumption — "one coordinate system"** means the horizontal axis is the only place a time is
  read from; the vertical axis carries the item's identity. This is the reading that makes the
  row-label patch unnecessary.
- **Assumption — the horizontal space comes from scrolling**, not from shrinking the week to fit.
  A week that fits the viewport is ~7px per hour, which cannot carry a legible `HH:mm` label; the
  finer tiers would be unreadable, which defeats their purpose. The matrix's own
  `overflow-x: auto` is the repo's precedent for a horizontally scrolling surface.
- **Assumption — the scale is fixed per tier, not adaptive**, for the reason given in Deferred.
- **Assumption — the Gantt has no 06:00 lower bound.** The week agenda's `AXIS_START_MIN = 06:00`
  is the agenda's own rule; the Gantt's own comment says a block may start before 06:00 with "no
  axis clamping" (`web/app/lib/timeline-layout.ts:127-131`). The domain is the full 00:00–24:00
  day, and `24:00` stays a valid `endsAt` (`packages/core/src/wall-clock.ts:12-15`).
- **Assumption — the tier is view-local.** It is not workspace configuration, it is not in the
  schema, and it is not persisted. A user who wants 15-minute ticks gets them for the session.
- **Assumption — no tree-empty clause.** 010's acceptance item 9's tree-empty clause was WAIVED
  by the human on 2026-10-21 because another line's untracked `docs/prd/` drafts live in this
  worktree. The same condition holds for 011, so 011's acceptance uses the always-applicable
  forms (tracked-clean + no stray artifacts in the source/test paths) and carries **no** tree-empty
  clause. If the human wants the strict form, that is a separate ruling and this contract says so
  rather than assuming it.

## Objective Acceptance

1. **One axis.** The timeline's horizontal axis is a single continuous wall-clock axis over the
   visible week: the seven days are equal, adjacent segments of it (no gutter between them), and a
   bar's width equals its duration's share of the week — a 60-minute bar is 1/168 of the axis
   width — independent of the day it sits on. (A bar below the 006.UAT R4 56px readability floor
   renders at 56px with its left edge clamped so it cannot overflow the track; that existing rule
   survives and is the only exception.)
2. **A visible time scale.** The axis shows labeled `HH:mm` ticks at the selected tier, and the
   tier is switchable between 1h / 30min / 15min with **30min as the default**. Switching the
   tier changes both the tick interval and the scale; one tick interval is at least 40 CSS pixels
   wide at every tier.
3. **The whole week is reachable.** The axis scrolls horizontally and its scroll width exceeds its
   client width at every tier; the seven day segments are exactly equal in width; the header's
   date labels and the tick ruler scroll in lockstep with the rows; and the view opens scrolled to
   the current day.
4. **A vertical axis without time.** The row label shows the item's title and shows **no date and
   no time**; the label column is at least 120 CSS pixels wide and stays fixed while the axis
   scrolls; the item's time is readable from the axis and from the bar's accessible name and
   tooltip.
5. **Wall-clock drag.** Dragging a timed bar moves its start instant to follow the pointer,
   snapped to the current tier, with the **duration preserved**; the change is persisted and
   undoable; the drop target is resolved by pointer hit-testing against the axis (an instant),
   never from a stale drag-overlay state. A date-level item's drag stays day-granular.
6. **Tick-granular resize.** A timed item — **including a `time_block`** — exposes edge handles;
   an edge drag moves that edge along the wall clock, snapped to the tier, with a one-tick minimum
   duration and the model's own bounds respected; a date-level item keeps its day-granularity
   resize.
7. **Spans still work.** A multi-day span renders as ONE continuous bar from its start instant to
   its end instant, clipped to the visible week, with the squared continuation ends; dragging it
   shifts both endpoints by the same wall-clock delta, preserving both its length in days and its
   time of day.
8. **The tier is view-local.** The tier is not written to `workspace.json`, not in the schema, and
   does not survive a reload.
9. **No regression of the frozen scope.** No schema change or `schemaVersion` bump; no new
   dependency; no new view; no change to the item model, the wall-clock predicates, the week-start
   rule, the matrix, the month grid, the table view or the week agenda.
10. **The 002 baseline is untouched:** the captured default view is unchanged and
    `specs/002-interaction-prototype/screenshots/` is byte-identical before and after the slice.
11. **Truth layer:** `openspec/specs/timeline-view/spec.md` carries the delivered behavior, updated
    through archived change proposals (one per unit that changes user-visible behavior), and
    `openspec validate --specs` passes.
12. **Regression:** root vitest, three typechecks, the full Playwright suite and the `.next-gate`
    production build pass; `git diff --exit-code` and `git diff --cached --exit-code` return exit 0;
    `web/next-env.d.ts` still imports `./.next/dev`; 3210 is untouched (the human UAT dev server)
    and 3211 is free afterwards.
13. **Accessibility:** the timeline keeps its region and grid roles and its **seven day
    columnheaders with their existing accessible names** ("周X M/D"); the tick ruler is decorative
    (`aria-hidden`); every bar keeps an accessible name carrying the item's time range, title,
    kind and status; and the timeline view passes the axe scan at critical/serious severity (the
    scan exists today — `web/e2e/a11y.spec.ts:153`).
14. **Localization:** every new string (the tier names, any axis label) comes from
    `web/app/lib/strings.ts` in zh-CN; no hardcoded user-facing literal.

## RED/TDD Plan (unit order)

- **011.1** RED (unit: the axis geometry function does not exist — a 60-minute bar's share of the
  week is 1/168; a 23:30 → 00:30 span crosses exactly one day boundary; a date-level item occupies
  exactly one day; a span starting before the week clips to 0 and keeps its continuation marker)
  → GREEN (the geometry module + the view + the CSS rework) → mutation proof (a bar still sized by
  `barFraction` turns the 1/168 pin red; a restored 4px gutter turns the "equal and adjacent
  segments" pin red) → the truth file updated through a change proposal → archive.
- **011.2** RED (e2e: dragging a timed bar changes `startsAt` and `endsAt` together, snapped to the
  tier, persisted and undoable) → GREEN (the instant-based drag path) → RED (e2e: a `time_block`
  exposes edge handles and its edge resize snaps to the tier) → GREEN (the handles + the
  instant-based resize path) → mutation proof (a date-only drag turns the first pin red; a
  5-minute snap instead of the tier turns the second red) → the truth file updated through a
  change proposal → archive.

## Verification

The gates in `loop/VERIFIERS.md` are the whole gate: the same set 010 closed on, because 011
touches files a build touches — root regression, three typechecks, full Playwright, the production
build gate, plus the 008.1 write-isolation checks (tracked-clean and no stray artifacts in the
source/test paths) and the distDir restore check. **The 011 section of `loop/VERIFIERS.md` is
drafted alongside this contract (2026-10-22) and every row in it becomes ACTIVE only when the
human accepts the contract at the Contract Gate** — drafted rather than deferred, so the pointer's
`verifier_anchor` resolves and the context pack stays buildable.

The e2e gate stays self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the UAT
dev server on 3210 and `.local-data/default-workspace` must never be touched. The screenshot
capture stays outside the default suite — the captured view does not change.

The existing timeline e2e pins that this contract **replaces** (they assert the geometry 011
removes) are listed in the ledger (`specs/011-gantt-time-axis/tasks.md`) with the replacement pin
for each; a replaced pin is updated in place with a comment naming the requirement it now serves —
never deleted silently.

## Delivery Boundary

- 011 is executed on `main` with the same Builder → Checker → Reviewer separation as 008, 009 and
  010, one unit at a time, and every unit's evidence lands in
  `specs/011-gantt-time-axis/tasks.md`.
- No push, no deploy, no release: commits stay local until the human asks.
- The Contract Gate deliverables are: this spec, the 011 section in `loop/VERIFIERS.md` (drafted
  with the contract, activated at the gate), the evidence ledger
  `specs/011-gantt-time-axis/tasks.md`, and the OpenSpec change proposal(s) that carry the
  `timeline-view` truth update — so the capability-truth layer carries the delivered behavior
  instead of describing the old truth.

## How mainstream products divide the ticks (researched 2026-10-22)

The human asked how mainstream products of this kind divide their ticks before choosing 011's tick
design, so the answer is recorded here with its sources — it is the evidence behind the tick rules
below, not decoration.

1. **The horizontal axis is a LAYERED timescale, not one set of ticks.** Nextedy's Gantt renders
   **two header rows** per zoom level — an upper row and a lower row — and the pair changes with
   the zoom level: `H` (finest) = *Day over hours*, `DD` = *Week over 2-Day groups*, `D` = *Week
   over days*, `W` (the default) = *Month over weeks*, `M` = *Year over months* (`Zoom and Scale
   Levels Reference`, learn.nextedy.com/gantt/reference/zoom-scale-levels). Microsoft Project
   allows up to **three** timescale layers and states that when you pick the unit for the base
   layer it "automatically adjusts the top and middle layers" ("在 Project 電腦版中變更 Project
   視圖中的時幅", support.office.com). VTable's Gantt models the same thing as data:
   `timelineHeader.scales` is an array of scale layers, and `zoomScale.levels` is an array of
   *combinations* — level 0 = [month, week], level 1 = [month, week, day], level 2 = [day, hour]
   (visactor.com/vtable/guide/gantt/gantt_zoom_scale).
   → 011's "the week dates with the time scale attached to the same axis" is exactly this
   mainstream shape: an upper date layer and a lower time layer.
2. **The zoom level is "how much time per pixel", not a fixed set of steps.** VTable names the core
   quantity `millisecondsPerPixel`: smaller → finer grain but a **smaller visible span** (1000
   ms/px shows 13.3 minutes in an 800px axis; 3600000 ms/px shows 33.3 days); larger → a longer
   span with less detail. Microsoft Project's zoom slider switches the base unit between years and
   minutes, with `Ctrl+/` and `Ctrl+*` as the keyboard shortcuts; Nextedy exposes eight levels
   (`H`, `DD`, `D`, `W`, `M`, `Q`, `Y`, `YY`).
3. **Tick spacing and label frequency are decoupled.** Microsoft Project gives every layer a
   "count" field (unit = weeks, count = 2 → two-week segments) and a "size" field for the spacing
   between units; VTable's hour layer uses `step: 6` (a label every six hours). → A week-long axis
   CAN carry a 15-minute grid in mainstream products — the grid lines get dense and the LABELS are
   thinned. That is the lever this contract did not originally use.
4. **Sub-hour precision is usually an EDITING precision, not an axis layer.** Nextedy's finest
   axis level is *hours*, and it only renders accurately when "Duration Precision" is set to High
   (Hours); Jira's Gantt offers weekly/monthly time scales, not intra-day ones. → The mainstream way
   to place a task at 10:30 is to drag on a coarse axis and let the snap land it exactly, or to
   type the time — not to give the axis a 15-minute ruler.
5. **The coarse-view-plus-day-view split is the mainstream division of labour.** Week/month views
   plan; the day view (this repo's 周议程 — a vertical 06:00–24:00 hour axis, 1px per minute, a
   30-minute snap with Alt for 15 minutes, `web/app/components/week-agenda.tsx:18-24` and
   `web/app/prototype/workspace.tsx:977`) places things in time-of-day.

**What this means for 011's tick design.** The three rules the contract carries — a layered
axis (dates above, times below), a tier that sets both the tick interval and the scale, and a
minimum of 40 CSS pixels per labelled tick — are mainstream rule 1 and rule 2 applied. Rule 3
(the label-frequency lever) and rule 5 (the day-view split) are the two ways to avoid the cost
that rule 2 imposes, and they are the alternatives the human is choosing between at the Contract
Gate.

## Contract Gate decisions

The Contract Gate was opened on 2026-10-22 with four questions. **Three are settled** and are
written into this contract as the human's decisions:

1. **The vertical axis carries the item's title.** The row label shows the item's title — not a
   date and not a time — and the label column is at least 120 CSS pixels wide and stays fixed while
   the axis scrolls. (This is the mainstream Gantt left column: the task list.)
2. **The view opens on today.** The axis is scrolled so the current day is at the left edge of the
   viewport on load. (Mainstream Gantts do not do this automatically — Jira has to ship a "Scroll
   to Task" button — but a Gantt that opens on an empty Monday 00:00 is worse than useless.)
3. **No tree-empty clause.** 011's acceptance carries the always-applicable write-isolation forms
   (tracked-clean + no stray artifacts in the source/test paths) and **not** the STRICT
   tree-empty form, for the same reason the human waived 010's item 9: another line's unaccepted
   `docs/prd/` drafts are in this worktree and this line does not touch them.

**One is still open: the horizontal space strategy** — how the axis gets the room that a legible
sub-hour ruler needs. The contract currently carries *a week-long axis with horizontal scrolling
and a fixed scale per tier*; the mainstream alternatives are to keep the whole week on screen and
thin the labels instead (mainstream rule 3), or to leave intra-day placement to the day view
(mainstream rule 5). The human asked how mainstream products divide their ticks before choosing,
so the question is re-opened with the researched answer above attached.

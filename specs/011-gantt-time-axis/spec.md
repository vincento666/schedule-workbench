# 011 Gantt Time Axis (Slice 9)

status: accepted
accepted_on: 2026-10-23
execution_authority: STARTED 2026-10-23 — the human accepted the contract AS REVISED on 2026-10-23,
  after the Contract Gate was opened on 2026-10-22 and the human settled all four of its decisions
  in three questionnaire rounds (`ask_439ae8183b007857c9b3b336` for the two behavioral forks,
  `ask_642c37d616c69eb973f9291b` for the vertical axis / the landing position / the tree-empty
  clause, and `ask_c1fcb8819d8970e9f77c3374` for the tick design). The accepted form is the one
  whose ticks are a DRAG grid and not a drawn ruler, and whose 56px readability floor is reversed.
proposed: 2026-10-22
parent_contract: `specs/010-week-start-reachability/spec.md` — 011 is a **supplement to 010's
intent**, not a reopening of 010 (see "Why a new slice and not a reopened 010" below).

> **Orchestrator note (2026-10-23, at acceptance).** The human accepted the contract as revised.
> The revision that changed its shape came from the human's own correction to the fourth gate
> question — "我不需要可视的刻度，只要可拖拽的刻度即可" — which dissolved the label-legibility
> constraint the first draft was built around. What the human accepted is recorded verbatim in
> "Contract Gate decisions" below, and nothing in this contract was narrowed to make it pass: the
> four decisions are the human's, the research that informed them is recorded with its sources, and
> the two units, their RED/TDD plans and their objective acceptance are unchanged in substance from
> the draft that was read.
>
> **Orchestrator note (2026-10-22, at drafting).** This contract was a DRAFT. Nothing in it is
> executed yet: there is no product write, no schema change, no OpenSpec change, and no acceptance
> evidence — the write guard is deliberately closed (`loop/CURRENT.md` `status: draft`). The human
> asked for this work directly ("先解决这个作为010的补充规格") and settled the two behavioral forks
> by questionnaire on 2026-10-22 (挂钟拖拽; 1h/30min/15min 三档、默认 30min). The Contract Gate was
> then opened on the same day, and **all four of its decisions are now the human's and settled** —
> see "Contract Gate decisions" at the end of this document. The last one changed the shape of the
> tick design, and this contract carries the revised form.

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
boundary rather than by a gutter); the vertical axis stops carrying time and starts carrying the
item's identity; and the time becomes a **grid you adjust on** rather than a ruler you read — the
tick tiers are the drag/resize snapping grid, at a zoom the user chooses, and (per the human's
decision on 2026-10-22) they are deliberately NOT drawn. Drag and resize then work on the same
coordinate system the user reads: the time follows the pointer, the duration does not change.

**Two decisions the human settled on 2026-10-22** (questionnaire `ask_439ae8183b007857c9b3b336`):

1. **挂钟拖拽 (wall-clock drag)** — dragging a timed bar moves its *start instant* to follow the
   pointer; the duration is preserved.
2. **1h / 30min / 15min three tiers, default 30min** — the tiers are the granularity you adjust
   blocks on, and the finer tiers are what make fine adjustment possible. (Per the Contract Gate
   decision below, they are a snapping grid rather than a drawn ruler.)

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
  - **The time grid is a grid you ADJUST on, not a ruler you read.** The human's decision on
    2026-10-22: "我不需要可视的刻度，只要可拖拽的刻度即可" — the tiers are the **snapping grid** for
    dragging and resizing, and they are deliberately **not drawn**. No `HH:mm` tick marks, no tick
    labels, no ruler. What stays visible on the axis is the **week dates**: the existing
    `周X M/D` labels (`web/app/components/timeline-view.tsx:198-201`) sit on the day boundaries, and
    those boundaries are the axis's only markers. This is mainstream rule 4 applied literally —
    sub-hour precision is an EDITING precision, not an axis layer.
  - **The tier is also the zoom, and it has to be.** If the scale were fixed, the three tiers would
    put their grid steps 8px / 4px / 2px apart at the week's natural width, and the 15-minute tier
    would be impossible to aim at. So the tier drives **both** the snap step and the scale, with one
    invariant: **the grid step is a constant 8 CSS pixels at every tier.** The scale therefore
    doubles per tier, and the finer tier is simply a closer look at the same week:
    - 1h tier → 8px per hour → the week is 1344px wide (it fits a viewport: the overview tier)
    - 30min tier (default) → 16px per hour → the week is 2688px (about two screens)
    - 15min tier → 32px per hour → the week is 5376px (about four screens)
    The scale is uniform within a tier — all seven day segments have the same width, and a bar's
    pixel width equals `durationHours × (dayWidth / 24)`, so the 1/168 property below holds at every
    tier.
  - **The horizontal space comes from scrolling.** The track scrolls horizontally; its scroll width
    is the whole week, and at the 30min and 15min tiers it exceeds the client width. The row-label
    column stays fixed (sticky) on the left while the axis scrolls, and the header's date labels
    scroll in lockstep with the rows. This follows the repo's existing precedent — the matrix
    scrolls horizontally today (`web/app/globals.css:169-177`, `overflow-x: auto` at `:174`).
  - **The view opens on today.** The axis is scrolled so the current day is at the left edge of
    the viewport on load. A Gantt that opens on an empty Monday 00:00 is worse than useless.
- **The vertical axis stops carrying time.** The row label shows **the item's title**, not a date
  and not a time (`web/app/components/timeline-view.tsx:312` renders `rowLabel(shown)` today). The
  label column is at least 120 CSS pixels wide — a zh-CN title must be legible — and it is sticky
  while the axis scrolls. The 006.UAT R4 patch is retired with its reason: the row label stops
  being a workaround for an invisible axis.
- **The bar keeps its title; the time moves into its tooltip and its accessible name.** The bar
  shows the item's title (as today), so a narrow bar may clip it; the bar's accessible name carries
  the item's **time range** (`HH:mm–HH:mm`), its title, its kind and its status, and the same range
  is in its tooltip. With the grid undrawn, the tooltip and the inspector are where an exact time is
  read — and the repo's week agenda is where a time is placed against an hour ruler.
- **The 56px readability floor shrinks, because its reason moved.** The floor exists so a bar can
  show "状态 glyph + 约 4 个汉字" (`web/app/globals.css:1600-1603` — `--timeline-bar-min: 56px`);
  the title now lives in the left column, so a bar no longer has to hold text to be identifiable.
  The floor therefore drops to what the status glyph needs, and **a bar's width is its duration** —
  the one property the whole change exists to deliver. The truth layer's "Readable width floor
  (56px)" scenario (`openspec/specs/timeline-view/spec.md:48-51`) is reversed by this unit's change
  proposal, with that reason recorded in it.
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
  (e2e) — the rendered axis: seven equal, adjacent day segments with no gutter between them, the
  row label showing the title and no time, **no time tick marks rendered**, and the tier control
  switching the axis's scale (the 1h tier's week is half the 30min tier's). GREEN — the geometry
  module, the view, and the CSS rework. Plus mutation proofs: a bar still sized by `barFraction`
  (per day cell) turns the 1/168 pin red; a restored 4px gutter turns the "equal and adjacent
  segments" pin red; a 56px floor left in place turns the "a 30-minute bar is exactly its
  duration" pin red.
- **The truth layer changes with the read side.** `openspec/specs/timeline-view/spec.md` carries
  five requirements today, and four of their scenarios describe the geometry this unit replaces:
  "Week column layout — exactly seven day columns" (`:13-17`), "Timed bar is proportionally
  clipped" (`:44-46`), "Readable width floor (56px)" (`:48-51`, **reversed**) and — with 011.2 —
  "Time blocks offer no resize handles" (`:53-55`). They are updated through the repo's
  change-proposal → archive route (`openspec/changes/<name>/` with a `proposal.md` and the
  capability's spec delta, archived under a date-prefixed directory, as `2026-10-21-…` did), so
  the truth files are updated exactly once.

### 011.2 Wall-clock drag, tick-granular resize, and handles on timed blocks

> **Orchestrator note (2026-10-23, at 011.1's closure).** 011.2's pinned scope carries ONE
> addition, recorded here because the contract is the behavior authority and a unit's scope may
> never grow silently: the **deferred F-1 repair from the 011.1 trust audit** — the ARIA
> ownership of the timeline's rows. 011.1 moved the header row inside `.timeline-body` (the
> scrollport), so the chain is now `columnheader → row → div[roleless] → grid`, where before
> 011.1 the `role="row"` was a DIRECT child of `role="grid"`; under strict ARIA ownership the
> generic wrapper breaks the columnheaders' required row/grid ancestry, while axe walks past a
> roleless parent and the repo's gate reads only serious/critical violations, so no gate sees it.
> The standards-correct fix is `role="rowgroup"` on `.timeline-body` **with the empty state
> (`.timeline-empty`) moved out of it** — a rowgroup holding no rows trips
> `aria-required-children`. 011.2's Builder applies it and its Checker verifies both the
> rowgroup/empty-state interaction and the timeline's axe scan. **Acceptance item 13's wording is
> unchanged** — this repair makes the delivered structure match what item 13 already requires
> ("the timeline keeps its region and grid roles and its seven day columnheaders"), it does not
> add a criterion. **The human confirmed this on 2026-10-23** (questionnaire
> `ask_05c0669435175d4e93dc4087`, answer: fold it INTO 011.2) — the repair ships inside 011.2,
> not as a separate unit and not as a code-free record. The human's decision is the contract's
> authority for this addition; the Orchestrator only writes it down.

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
    amount). The new start snaps to the current tier's **grid step** — that is, to the **tier's
    own interval**: at the 1h tier to a whole hour, at the 30min tier to a half hour, at the
    15min tier to a quarter hour (the human's post-acceptance ruling, see "Post-acceptance
    ruling" below). The grid is not drawn; it is the step the pointer's position is quantized to.
  - **The drop target becomes an instant.** The pointer hit-test resolves a *date and a minute*
    against the axis — never dnd-kit's stale `over`. The existing rule stays and is extended:
    "the target is resolved by hit-testing the pointer against the axis, never from a stale
    drag-overlay state" (`openspec/specs/timeline-view/spec.md:112-115`).
  - **A date-level item (no times) keeps its day-granularity drag** — it gains no time of day.
    A multi-day span shifts as a whole: both endpoints move by the same wall-clock delta, so the
    span's length in days *and* its time of day are preserved.
  - **Edge resize becomes grid-granular for timed items.** A timed item exposes edge handles —
    **including a `time_block`**, which today has none. Dragging an edge moves that edge along
    the wall clock, snapped to the current tier, with a **minimum duration of one grid step** (a
    block cannot be shortened to nothing).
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
| A day-scoped axis level (Nextedy's `D` / `H` levels, where the axis domain becomes one day or a few hours) | This is the mainstream alternative to 011's shape: the domain changes with the level instead of the scale. It was not chosen because it changes the ROW SET per level (a day scope shows a different set of items), which is a different view with a different contract — while 011 keeps ONE domain (the week) and ONE row set, and only the scale and the snap step change. It also duplicates what the repo's week agenda already is (a day-scale hour ruler). |
| A "fit the week to the viewport" mode | The 1h tier already IS the fit tier: at 8px per hour the week is 1344px and fits a viewport, and it is the coarsest snap. A separate fit mode would add a scale that is not tied to a snap step, and the snap grid would then be a different pixel size at every scale — which is the thing 011's constant 8px grid step exists to prevent. |
| Drawing the grid (tick marks, tick labels, an `HH:mm` ruler) | The human's decision on 2026-10-22: "我不需要可视的刻度，只要可拖拽的刻度即可". Drawing it would also force the label-legibility constraint back onto the scale, which is what made the first draft's scale so wide. |
| Cross-midnight `time_block`s | The model forbids `endsDate` on a `time_block` (`packages/core/src/domain/item.ts:83-87`); supporting one is a data-model change, not a view change. |
| Pinch-zoom / dragging the axis to pan | The tier control plus horizontal scrolling cover the need; a gesture model is a separate product decision. |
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
  positioned; the vertical axis carries the item's identity. This is the reading that makes the
  row-label patch unnecessary.
- **Assumption — the horizontal space is bought for the DRAG, not for a ruler.** The human's
  decision on 2026-10-22 removed the visible ticks, so the label-legibility constraint is gone and
  the only thing the scale has to buy is a grid the pointer can be aimed at. That is why the tier
  drives the scale: with a fixed scale the 15-minute grid would be 2px apart and unusable. The
  matrix's own `overflow-x: auto` is the repo's precedent for a horizontally scrolling surface.
- **Assumption — the scale is uniform within a tier, and the grid step is a constant 8 CSS pixels
  across tiers**, so the drag feels the same at every granularity and a bar's pixel width stays a
  deterministic function of its duration (that is what makes "width = duration" a pinnable
  property rather than a viewport-dependent approximation).
- **Assumption — the Gantt has no 06:00 lower bound.** The week agenda's `AXIS_START_MIN = 06:00`
  is the agenda's own rule; the Gantt's own comment says a block may start before 06:00 with "no
  axis clamping" (`web/app/lib/timeline-layout.ts:127-131`). The domain is the full 00:00–24:00
  day, and `24:00` stays a valid `endsAt` (`packages/core/src/wall-clock.ts:12-15`).
- **Assumption — the tier is view-local.** It is not workspace configuration, it is not in the
  schema, and it is not persisted. A user who wants a 15-minute grid gets it for the session.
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
   width — independent of the day it sits on. The 006.UAT R4 56px readability floor is **reversed**
   (its reason — fitting a status glyph plus ~4 Chinese characters inside the bar — moved to the
   left column), so a bar's width is its duration, with only the status glyph's own width as a
   floor, and its left edge still clamped so it cannot overflow the track.
   **Measured bound (annotation, 2026-10-23, from the independent Checker — this records the floor
   clause above, it does NOT narrow this criterion).** The 16px floor is two grid steps at every tier,
   so a bar BELOW the floor is stretched: at the default 30min tier a 30-minute bar is 8px and
   renders at 16px (= 60 minutes of width); at the 1h tier even a 60-minute bar renders at 16px
   (= 1/84 of the axis). A bar at or above the floor is exact — a 60-minute bar is exactly 1/168 at
   the default and at the 15min tier. The truth layer's "Readable width floor (16px)" scenario now
   carries the same bound.
2. **A tiered grid, deliberately not drawn.** The tier is switchable between 1h / 30min / 15min with
   **30min as the default**; it sets the drag/resize snap step AND the scale, and the grid step is
   a constant 8 CSS pixels at every tier (so the 1h tier's week is 1344px, the 30min tier's 2688px
   and the 15min tier's 5376px). **No time tick marks and no tick labels are rendered** — the
   visible markers on the axis are the week dates alone. Switching the tier changes the scale, and
   a drag lands on the tier's grid.
3. **The whole week is reachable.** The axis scrolls horizontally and its scroll width exceeds its
   client width at the 30min and 15min tiers; the seven day segments are exactly equal in width;
   the header's date labels scroll in lockstep with the rows; and the view opens scrolled to the
   current day.
4. **A vertical axis without time.** The row label shows the item's title and shows **no date and
   no time**; the label column is at least 120 CSS pixels wide and stays fixed while the axis
   scrolls; the bar keeps its title, and the item's time is read from the bar's accessible name
   and tooltip (and set precisely in the inspector).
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
    columnheaders with their existing accessible names** ("周X M/D"); every bar keeps an accessible
    name carrying the item's time range, title, kind and status; the tier control has an accessible
    name and is keyboard-operable; and the timeline view passes the axe scan at critical/serious
    severity (the scan exists today — `web/e2e/a11y.spec.ts:153`).
14. **Localization:** every new string (the tier names) comes from `web/app/lib/strings.ts` in
    zh-CN; no hardcoded user-facing literal.

## RED/TDD Plan (unit order)

- **011.1** RED (unit: the axis geometry function does not exist — a 60-minute bar's share of the
  week is 1/168; a 23:30 → 00:30 span crosses exactly one day boundary; a date-level item occupies
  exactly one day; a span starting before the week clips to 0 and keeps its continuation marker)
  → GREEN (the geometry module + the view + the CSS rework) → RED (e2e: the rendered axis — seven
  equal adjacent segments with no gutter, the row label showing the title and no time, no time tick
  marks rendered, and the tier control switching the scale) → GREEN → mutation proofs (a bar still
  sized by `barFraction` turns the 1/168 pin red; a restored 4px gutter turns the "equal and
  adjacent segments" pin red; a 56px floor left in place turns the "a 30-minute bar is exactly its
  duration" pin red) → the truth file updated through a change proposal → archive.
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

**What this means for 011's tick design — and what the human decided.** The human read this
research and answered: "我不需要可视的刻度，只要可拖拽的刻度即可" — **the ticks do not have to be
visible; they only have to be draggable.** That answer picks mainstream rule 4 (sub-hour precision
is an EDITING precision, not an axis layer) and it dissolves the geometric conflict that the first
draft was built around: the label-legibility constraint is gone, so the scale no longer has to buy
40 CSS pixels per label. What the scale has to buy instead is a grid the pointer can be aimed at —
which is why the tier drives both the snap step and the scale, with a constant 8 CSS pixel grid
step. The tiered scale ladder (rule 2) is kept; the layered two-row header (rule 1) is reduced to
its date layer, because the time layer is now a grid rather than a ruler; and the day-view split
(rule 5) is not needed, because the Gantt now places things in time-of-day itself.

## Contract Gate decisions

The Contract Gate was opened on 2026-10-22. **All four of its decisions are the human's and
settled**; the contract carries them as written. (A fifth question was asked **after** the
acceptance — 011.2's snap step — and is recorded in "Post-acceptance ruling" below.)

1. **The vertical axis carries the item's title.** The row label shows the item's title — not a
   date and not a time — and the label column is at least 120 CSS pixels wide and stays fixed while
   the axis scrolls. (This is the mainstream Gantt left column: the task list.) The bar keeps its
   title too, so a narrow bar may clip it.
2. **The view opens on today.** The axis is scrolled so the current day is at the left edge of the
   viewport on load. (Mainstream Gantts do not do this automatically — Jira has to ship a "Scroll
   to Task" button — but a Gantt that opens on an empty Monday 00:00 is worse than useless.)
3. **No tree-empty clause.** 011's acceptance carries the always-applicable write-isolation forms
   (tracked-clean + no stray artifacts in the source/test paths) and **not** the STRICT
   tree-empty form, for the same reason the human waived 010's item 9: another line's unaccepted
   `docs/prd/` drafts are in this worktree and this line does not touch them.
4. **The ticks are a drag grid, not a ruler.** No time tick marks and no tick labels are drawn;
   the tier is the snapping grid for dragging and resizing, and it also sets the scale, with a
   constant 8 CSS pixel grid step (1h → the week is 1344px, 30min → 2688px, 15min → 5376px). The
   week dates stay visible on the axis as the only markers.

## Post-acceptance ruling — the snap step follows the selected tier (2026-10-23)

The contract was accepted on 2026-10-23, and **after** the acceptance the human ruled on
011.2's one open question: **what a dragged or resized edge snaps to** (questionnaire
`ask_f8c6e1d1fdd83f7cbf15f97a`, option **a**). The answer is the human's and is recorded here
as the contract carries it:

> **The snap step follows the currently selected tier.** At the 1h tier a dragged block lands
> on a whole hour; at the 30min tier on a half hour; at the 15min tier on a quarter hour.

**Nothing is narrowed by this ruling.** The Objective Acceptance items 1–14 are byte-identical
to the accepted text — this section annotates 011.2's scope, it does not change a criterion.
011.1 is untouched by it (011.1 ships the read side).

**What it resolves.** 011.2's scope said "the new start snaps to the current tier's **grid
step**", which could be read as the constant 8 CSS **pixel** step — a measure in pixels — rather
than a **time interval**. The two readings coincide by construction: the tier sets both the
scale and the snap, the grid step is a constant 8 CSS pixels at every tier, and the tier's
interval is exactly that many pixels at that tier's scale (1h → 8px per hour → an hour is 8px;
30min → 16px per hour → a half hour is 8px; 15min → 32px per hour → a quarter hour is 8px). So
"snap to the tier's interval" and "snap to the 8px grid step" are one rule; the ruling names it
in time terms, which is the form a user reads.

**The consequence it carries.** The finest start time reachable by dragging is the current
tier's interval: at the 1h tier that is the top of the hour, so a 15-minute start is not
reachable there — reaching it means switching to the 15min tier, which also zooms the axis in
(a 5376px week instead of a 1344px one). The tier control is therefore the **precision** control,
which is what 011's tick design intends.

**What it is not.** The week agenda's own fixed 30-minute snap (with Alt for 15 minutes,
`web/app/components/week-agenda.tsx:22-24`, `web/app/lib/time-track.ts:21-23`,
`web/app/prototype/workspace.tsx:977`) stays the agenda's rule and is **not** the timeline's:
011's timeline snaps to the selected tier, so the two views deliberately differ.

## Post-acceptance ruling — the multi-day span carve-out (2026-10-23)

011.2's independent Checker returned **SATISFIED_CANDIDATE** with one **Major** finding (F-1):
**two of this contract's own clauses genuinely conflict for a timed item that also spans multiple
days** — an item that carries a time range AND an `endsDate` (legal, `packages/core/src/domain/item.ts:40-46`):

- Acceptance item 5 says a **timed bar's** start instant follows the pointer, snapped to the tier.
- Acceptance item 7 says a **multi-day span** shifts both endpoints by the same wall-clock delta,
  preserving its length in days **and** its time of day.

Only a 24-hour multiple preserves a span's time of day, so the two clauses cannot both govern a
timed multi-day span — reading item 5 over item 7 would make the two criteria mutually exclusive,
and item 7's "preserving its time of day" could not survive it. The Orchestrator put the reading to
the human (questionnaire `ask_8308b58da10214a31fdaeace`, option **a**, 2026-10-23) and the human
ruled:

> **A timed item that spans multiple days shifts as a whole, by whole days.** Its `plainDate` and
> `endsDate` move by the same number of days, so its length in days and its time of day are
> unchanged (007.2's behavior). Acceptance item 5 governs a **single-day** timed bar; acceptance
> item 7 governs **every** multi-day span, timed or not. A timed span's exact times stay editable
> through the tier-granular edge handles.

**Nothing is narrowed by this ruling.** The Objective Acceptance items 1–14 are unchanged by it:
`sed -n '/^## Objective Acceptance/,/^## RED\/TDD Plan/p' specs/011-gantt-time-axis/spec.md | md5 -q`
= `2e9716f74f2d2810beab49f757b0aa4c` at `ddaf555` (where 011.1's non-narrowing floor annotation
was recorded), at `632acd8` (the snap ruling above) and at this unit's head — the block has not
been touched since that annotation. This ruling **reads two clauses together** (the specific span
clause governs spans); it adds no criterion, removes none and weakens none, and **011.2's code does
not change**. **One precision, so the ruling is not read as stronger than it is** (the Reviewer's
trust audit, 2026-10-23): item 5's *literal* text — a timed bar's start instant follows the pointer,
snapped to the tier — is **qualified in its application** to a timed multi-day bar, because the two
clauses conflicted there and the human chose item 7 over item 5 for that case. The criterion itself
is untouched: item 5 still governs the single-day timed bar exactly as written, and item 7 still
protects every multi-day span's length in days and its time of day.

**What it changes.** Only the truth layer. `openspec/specs/timeline-view/spec.md`'s scenario "A
timed item's drag follows the pointer on the wall clock" carried no span carve-out, so it
contradicted the same file's "Whole-bar drag preserves span length". The carve-out is added through
011.2's **own archived change proposal** (the delta is corrected and re-archived, so the unit keeps
exactly one archived proposal), and the capability truth then states the delivered behavior exactly.

**The finding this ruling does not touch.** The Checker's F-3 — an **empty** timeline carries a
serious `scrollable-region-focusable` axe violation, because the scrollport has no focusable
content — is a **pre-existing defect from 011.1** (restoring 011.1's structure reproduces it), not
a 011.2 regression, and the repo's axe gate has never scanned an empty timeline. The human ruled
on 2026-10-23 (the same questionnaire) that it is **deferred**: acceptance item 13 still points at
the existing scan (`web/e2e/a11y.spec.ts:153`), and an empty-timeline scan plus the fix are queued
as deferred work.

## Post-acceptance waiver — the narrowest bar's grab affordance (2026-10-23)

The Reviewer's trust audit of 011.2 measured a user-visible consequence of acceptance item 6 and
required the human to rule on it explicitly (questionnaire `ask_46540e78a0d137e7074c076e`, option
**a**). Acceptance item 6 **requires** a timed item — a `time_block` included — to expose edge
handles. The handles are 8 CSS pixels wide, absolutely positioned at the bar's edges with
`z-index:1` and no `pointer-events:none`, so on the **narrowest** bar (the 16px floor) each of them covers
7 of the bar's 16 pixels (it overhangs the edge by 1 pixel), so 011.1's 16px move target on a
same-day `time_block` (it had no handles at all) becomes a **2 CSS px** free strip in 011.2. The
affected population is every bar of **60 minutes or less** at the default 30min tier (120 minutes or less
at the 1h tier, 30 minutes or less at the 15min tier) — a bar exactly at the threshold is at the floor
too, and has the same 2px strip. The bar is still draggable — a pointer-down inside that
strip commits a wall-clock move — so **no acceptance item fails**.

**The human's ruling: WAIVED, NOT MET.** The 2px strip is accepted as the necessary consequence of
acceptance item 6, which the human accepted; the grab affordance is deferred to a later unit
(`loop/TODO.md`). **Acceptance item 6 itself is MET**, and the Objective Acceptance items 1–14 are
untouched — the same md5 `2e9716f74f2d2810beab49f757b0aa4c` as at `ddaf555`.

**A second, separate waiver (the same questionnaire, option a).** The house rule that a
`diff_fingerprint` travels in the handoff and never inside the evidence file it describes was broken
in **011.1's** closed rows, which still carry two fingerprints. The human **waived** it for those
two rows only — 011.1's verdicts, texts and conclusions are not reopened, and the exception is
recorded in `loop/TODO.md`. **It does not extend to any row this unit wrote.**

## The human's 2026-10-24 request — units 011.3 and 011.4 (CONTRACTED 2026-10-26)

> **Orchestrator note (2026-10-24, updated 2026-10-26).** Slice 9 (011) was CLOSED at its Goal Gate on
> 2026-10-23. The human has since asked for **two more units on this slice**, so the slice is
> **REOPENED** by that request, and its Goal Gate is re-decided after the new units close. The Objective
> Acceptance block above (items 1–14) is **untouched** — its md5 stays
> `2e9716f74f2d2810beab49f757b0aa4c` — and the new units' criteria live in their OWN sections
> below, never inside that block.
>
> **Contracted 2026-10-26** (questionnaire `ask_cb260b61986b376207d2a678`, and the human's own
> "统一" and "同意" on 2026-10-26). The two units below are now **ACCEPTED AS DRAFTED**, with the two
> open Contract Gate decisions settled at the recommended values: **the first manual reorder
> materializes the affected WEEK only** (011.4's item 8) and **the vertical threshold is 8 CSS
> pixels** (011.4's item 3). One more decision was already carried by the draft's own text and is now
> stated as such: **no other surface's order changes** (011.4's item 10). **The other two were the
> Orchestrator's derivations; the human CONFIRMED them on 2026-10-27**: the rank is scoped **per
> visible week** (011.4's items 6 and 8) and the cross-week case **does not arise** in this unit
> (011.4's item 8's second paragraph). Both were derived from the truth layer's own scenario — "the
> seven day segments together are the whole axis" — and from the fact that the timeline's rows ARE one
> week's items, so the axis is the visible week and a block cannot be dragged out of it; the draft left
> both as open questions, and this contract says plainly whose reasoning they are.
>
> **The human's own reason for the per-week scope (2026-10-27), recorded because it is the ground the
> ruling rests on.** A timed block may **span several weeks**, so the rows cannot be ordered "by the
> block" as a whole; the timeline can only show **the visible week**, and the user moves between weeks
> with the **week navigation**. (The human said "方向键" — arrow keys; the shipped navigation is the
> 上周 / 下周 button pair in the timeline's `.week-nav` (`strings.timelineView.prevWeek` / `nextWeek`, `shiftIsoDay(anchor, ±7)`), and no arrow-key
> binding exists there today, so the record states the mechanism the product actually has while keeping the
> human's point: the week is the unit the user moves through, one step at a time. This is a wording
> reconciliation, NOT a change of the ruling.)
> That is exactly the scope the rank now has: it orders the rows of the week on
> screen, and a block that spans into another week is ordered there by that week's own ranks — it is
> never one global position carried across weeks. The global single order was therefore **considered
> and declined**: it would not have made a spanning block orderable as a whole either, while it would
> have forced gap-tolerant keys or a whole-workspace renumbering and would have overturned the
> already-settled "the first manual reorder materializes the affected WEEK only".
>
> **Neither unit has been executed yet**: no product write, no truth-layer
> change and no acceptance evidence exist for them.

**What the human asked for (2026-10-24, in their words).** (1) "对时间线中的非天时间活动块拖拽时加入预期落点幽灵位置显示效果，能知道当前拖拽松手后块落点位置" — while a timed block is dragged in the timeline, show a GHOST at the position it would land on if released now. (2) "调整开始时间后，开始时间更前的不应该自动排在更前面，应该只有人为拖动可以改变活动的前后顺序" — changing a start time must NOT re-sort the rows; only a manual drag may change their order.

**The facts, re-read in the source on 2026-10-24.**
- **The landing ghost does not exist for the timeline's whole-bar drag.** Two previews exist and
  neither covers it: the week grid's ghost landing preview (`weekPreview` / `WeekDropPreview`,
  `web/app/prototype/workspace.tsx:827-865`, rendered at `web/app/components/week-agenda.tsx:604-607`)
  and the timeline's edge-resize live preview (`timelineResize` / `TimelineResizePreview`,
  `web/app/components/timeline-view.tsx:30-35` and `:352-366`). A whole-bar drag inside the timeline
  has **no landing preview**: at drop time `resolveTimelineTarget` + `timelineDragResult` decide the
  placement (`web/app/prototype/workspace.tsx:1052-1072`), and during the drag the only feedback is
  dnd-kit's `DragOverlay` copy that follows the pointer (`workspace.tsx:2058-2069`).
- **The row order IS derived from the time.** `timelineRows`
  (`web/app/lib/timeline-layout.ts:90-102`) sorts by `(date, startsAt, id)`, so every time change —
  a drag, an edge resize, an inspector edit, an undo — re-sorts the rows. That is the "自动排到前面"
  the human reports.
- **There is no persisted order to build on.** The item model has no order/index field
  (`packages/core/src/domain/item.ts:105-136`); the storage is one JSON file per item, read in
  filename order (`packages/core/src/storage/json-files.ts:46-49`); the month view's insertion index
  is a CLIENT-side array splice that is not persisted (`web/app/prototype/workspace.tsx:444-470`).
  What IS persisted on every item is `createdAt`.

**The human's rulings (2026-10-24).**
- The row order becomes **user-controlled and persisted** — an optional field, following the
  repository's existing optional-field convention: no `schemaVersion` bump, no migration, and an
  old workspace opens with exactly today's behavior.
- **Only a manual drag changes the order.** A time change by any other route — an inspector edit, an
  edge resize, an undo — does not move a row.
- **Dragging a timed block may also adjust the row order**, and the human settled HOW (questionnaire
  `ask_d79968c037162e9ab87fd034`): **the drag is two-axis — horizontal moves the item in TIME,
  vertical moves it to another ROW.** A block dragged into another row takes that row's position.
  The vertical component must not fire on the small vertical jitter of a horizontal drag, so the
  row change needs a deliberate vertical displacement (a threshold), and the landing ghost shows the
  landing TIME **and** the landing ROW.
- **Both reorder paths exist**: the block drag (two-axis, above) AND an explicit reorder gesture on
  the row's title cell (dragging the title vertically reorders the row without touching its time).
  The explicit gesture is the deliberate way to arrange rows; the block drag's vertical component is
  the same thing done while moving a block.
- **The landing ghost carries a VISIBLE label** with the landing time range in the app's existing
  `HH:mm` form (e.g. `13:30–14:30`). The reason is 011.1's own: the axis draws no tick marks and no
  tick labels, so a ghost's geometric position alone says roughly where, never the exact minute —
  and the exact landing minute is the result this drag is about. No new UI copy is needed: it is a
  format of the item's own times.
- The two new units run **after the hygiene unit's package**: VH.1 → VH.2 → 011.3 → 011.4, and
  Direction 2's T1 comes after them.

**Unit 011.3 (CONTRACTED 2026-10-26) — the timeline's landing ghost.**

*Scope.* While a **timed block** (a timeline bar that carries `startsAt` / `endsAt` — a `time_block`
or a multi-day span with times) is dragged **as a whole bar** inside the timeline, a **ghost** shows
where the block would land if the pointer were released now, with a **visible `HH:mm–HH:mm` label**.

*Why it is more than cosmetics.* Today a whole-bar drag shows exactly one piece of feedback: the target
**day cell** gets an outline, and that outline is driven by dnd-kit's `over`
(`web/app/components/timeline-view.tsx`, the `useDroppable(...).isOver` → `.timeline-col-over` rule).
The commit, by contrast, resolves the target by **pointer hit-testing** (`resolveTimelineTarget` +
`timelineDragResult` in `web/app/prototype/workspace.tsx`) — and `over` is documented as one render
stale (004.UAT R4 item 3). So the day that is highlighted can differ from the day the block actually
lands on, and **no time is shown at all**. The ghost closes that gap by using the commit's own
resolution, so what it shows IS what happens.

*Objective Acceptance.*

1. **The ghost appears and carries a visible label.** During a timed block's whole-bar drag, a ghost is
   rendered that shows the landing **time range** as `HH:mm–HH:mm` in the app's existing format (e.g.
   `13:30–14:30`). The label is a **visible** text node — not a tooltip, not a `title` attribute, not an
   `aria-label` — because the axis draws no tick marks and no tick labels (011.1's own decision), so the
   label is the only place the exact landing minute can be read.
2. **Preview = commit.** The ghost's placement comes from the **same** resolution the drop uses —
   `resolveTimelineTarget` + `timelineDragResult` with the currently selected tier — and never from
   dnd-kit's `over` (004.UAT R4 item 3's rule). Therefore the ghost's label and the committed item's
   `startsAt` / `endsAt` **agree by construction**, and a pin proves it by dragging to a position,
   reading the ghost's label, dropping, and asserting the committed times equal the label.
3. **The ghost is not a bar.** It does not change the number of rendered bars (011's acceptance item 13
   counts them), it carries `aria-hidden="true"` and its own `data-testid`, and it is gone when the drag
   ends — both on a drop and on a cancel (Esc / pointer-up outside).
4. **The ghost writes nothing.** While the pointer moves, no request is sent and the workspace's items
   are unchanged; the only write happens at the drop.
5. **Timed bars only, and the two timed cases behave differently.** A date-level bar (no `startsAt`) gets
   **no** timed landing ghost — the human's phrase limits this unit to "非天时间活动块", and the
   date-level behavior stays exactly as it is today. Within the timed bars, a **same-day** timed block
   (`time_block`) is dragged along the wall clock, snapped to the tier (`timelineDragResult` in
   `web/app/lib/timeline-layout.ts`), so its ghost's label changes with the pointer; a **multi-day
   timed span** shifts as a WHOLE — its time of day and its length in days are preserved — so its ghost
   shows the landing **day** while the label keeps the span's own time range. The ghost must not imply
   that a span's time of day moves.
6. **No new copy.** The label is a format of the item's own two times; no new user-facing string is
   introduced, and every string that does exist stays zh-CN in `strings.ts` (011's acceptance item 14).
7. **Evidence.** Each claim is pinned by an e2e pin, and each pin is proven **red** by a recorded,
   reverted mutation (mutating the ghost's source — its resolution function, its label, or its lifetime —
   must turn the pin red **at the assertion line**, not at a compile error or a timeout).

*RED/TDD plan.* RED first: the ghost's e2e pin fails because the ghost does not exist (the locator finds
nothing) → GREEN: a preview state resolved by the shared `resolveTimelineTarget` + `timelineDragResult`,
rendered as a ghost in the timeline's day cells with the `HH:mm–HH:mm` label → REFACTOR: keep the ghost's
geometry derived from the same functions the drop uses, so preview and commit cannot drift.

*Non-goals.* No landing ghost for date-level bars; no landing ghost for the **edge-resize** gesture (that
preview already exists) or for the week grid (that ghost already exists); no change to the axis's tick
marks, the 16px bar floor or the resize handles; no change to slice 011's accepted items 1–14; no new
view, no new dependency, no `schemaVersion` bump; 011.4's landing **row** indication is not in this unit
(011.4's item 9).

**Unit 011.4 (CONTRACTED 2026-10-26) — a user-controlled, persisted row order.**

*Scope.* The timeline's **row order** becomes user-controlled and **persisted**. Two reorder paths exist
(the human's ruling, 2026-10-24): the **two-axis block drag** (horizontal = time, vertical = row) and an
explicit **row-title reorder gesture** (vertical only, no time change). Only a manual gesture changes the
order.

*Objective Acceptance.*

1. **Only a manual gesture reorders.** Changing a start time by any other route — an inspector edit, an
   edge resize, an undo — does **not** move a row. A pin: give the second item an earlier start time and
   assert the row order is **byte-identical** before and after.
2. **The vertical drag component moves the row.** A block dragged **vertically** into another row takes
   that row's position, and the rows between shift to make room — in the same gesture, the horizontal
   component still moves the block in time (the two-axis rule).
3. **Jitter does not reorder.** A drag whose **vertical** displacement is below **8 CSS pixels** changes
   only the time; the row is unchanged. **8 px is the Contract Gate's decision (2026-10-26)** and it is
   the one number the app already uses: dnd-kit activates a drag only on a movement **strictly greater**
   than 8 px, and the timeline's grid step `TIMELINE_GRID_STEP_PX` is 8 at every tier. A displacement of
   exactly 8 px does **not** change the row; more than 8 px does.
4. **The row-title gesture reorders without touching the time.** Dragging a row's title vertically
   reorders the row and leaves the item's `plainDate` / `startsAt` / `endsAt` unchanged.
5. **The order persists.** After the reorder, a **reload** shows the same rows in the same order — the
   order is written to disk.
6. **An old workspace behaves exactly as today.** With no order field present, the rows are in the
   derived order (`date → startsAt → id`, `timelineRows` in `web/app/lib/timeline-layout.ts`) and
   **nothing is written** until the user performs a reorder.
7. **The persistence uses an optional field on the item**, following the repository's existing
   optional-field convention (`actualMinutes` / `estimatedMinutes` / `endsDate`): **no `schemaVersion`
   bump, no migration**, and the field is optional in the item's input schema. **The field's shape
   follows item 8**: it is **ONE** optional field whose value carries **the week AND the position** —
   a composite, not a bare scalar like the cited ones — and the item's own `plainDate` does **not**
   stand in for the rank's week, because an item that changes week by another route must come back
   un-ranked in its new week. The Builder picks the concrete encoding; item 8's rule holds either
   way. *(An Orchestrator clarification of an internal inconsistency between items 7 and 8, added
   after this slice's second incremental Reviewer. Nothing is narrowed: item 8's rule stands, and
   this only makes it deliverable.)*
8. **The rank is scoped to the visible week, and the first manual reorder materializes that week only.**
   **(a)** A rank orders the items of **one week** — the rows of the timeline are that week's items, so a
   rank means nothing outside the week it was made in. **(b) The Contract Gate's decision (2026-10-26):
   the first manual reorder writes the rank of the affected WEEK only** — the items of that week each
   carry a rank once, and every other week's rows keep the derived order until a reorder happens there.
   The write is therefore small, and a week the user never rearranged behaves exactly as an old
   workspace does. **The cross-week case does not arise in this unit:** the timeline's axis **is** the
   visible week ("the seven day segments together are the whole axis"), so a block cannot be dragged out
   of it. And a rank is only honoured **inside the week it was made in**: the stored rank records the
   week as well as the position, so an item that changes week by any other route (an inspector edit) is
   un-ranked in its new week and joins it by the derived order among that week's un-ranked items — a
   rank is never silently carried into a week it does not describe.
9. **The 011.3 ghost shows the landing ROW** when the vertical component is active (the human's ruling:
   the ghost shows the landing time **and** the landing row), and it keeps showing the landing time.
10. **No other surface's order changes.** The table view, the week agenda and the month grid keep their
    own ordering — the human's request was about the timeline's rows.
11. **Evidence.** Each claim is pinned by an e2e pin and proven **red** by a recorded, reverted mutation;
    the persistence claim is proven by a **reload** in the same pin, not by an in-memory assertion.

*RED/TDD plan.* RED first: the pins fail because the order is derived from the time and nothing persists
→ GREEN: an optional rank field on the item, a sort that prefers it, and the two reorder gestures →
REFACTOR: the reorder operation writes the affected week's ranks in one pass so no intermediate state is
observable.

*Non-goals.* No `schemaVersion` bump and no migration; no change to the item model's existing fields, and
no change to any persisted value except the new optional field; no change to the derived order for
workspaces that never reorder; no change to slice 011's accepted items 1–14; no new view, no new
dependency; 011.3's landing ghost does not gain a row indication before 011.4 (item 9 above).

## Post-acceptance ruling — the current day at the left edge, as far as the axis reaches (2026-10-26)

011's accepted text says, in two places, that the axis "is scrolled so the current day is at the left
edge of the viewport on load" — **011.1's scope** ("**The view opens on today.** The axis is scrolled so
the current day is at the left edge of the viewport on load.") and **Contract Gate decision 2** (the
same sentence, with the mainstream-Gantt note). **That promise is geometrically UNSATISFIABLE on the last
day of the visible week**, and the human ruled on 2026-10-26 how it is to be read (questionnaire
`ask_cb260b61986b376207d2a678`, option A; the human's "统一" and "同意" on the same day).

**The derivation, so the ruling rests on a proof.** The axis is the 120 px fixed label column plus the
seven equal day segments (`--timeline-label-width: 120px`, `--timeline-day-width: 384px`,
`--timeline-axis-width: 2688px` in `web/app/globals.css`), so its scroll width is 2808 px; the
scrollport (`.timeline-body`, the rowgroup) shows 660 px of it, so the largest reachable `scrollLeft`
is 2808 − 660 = **2148 px**. The current day's segment starts at `index × 384 px` from the axis's left
edge, and the implementation asks for exactly that (`body.scrollLeft = (index >= 0 ? index : 0) *
axis.dayWidthPx` in `web/app/components/timeline-view.tsx`) — the browser then clamps it. On **Sunday**
(the last day of the visible week) the request is 6 × 384 = **2304 px** against a reachable 2148 px, so
the axis stops **156 px** short and the current day's segment starts at 544 px instead of the label
column's right edge at 388 px. On Monday to Saturday the request is at most 1920 px and the clamp never
fires. The promise is therefore true on six days of the week and **false on the seventh** — the e2e
pin "011.1 timeline: the view opens on the current day" fails on that day with `Expected 388 /
Received 544 / difference 156`.

**The ruling.** The human's decision is that the promise is read as:

> **The axis opens scrolled so the current day is at the left edge of the viewport, AS FAR AS THE AXIS
> CAN REACH. On the last day of the visible week the axis is at its maximum scroll and the current day
> is the LAST visible segment.**

**Nothing is narrowed.** The Objective Acceptance block is byte-identical to the accepted text — its
md5 stays `2e9716f74f2d2810beab49f757b0aa4c` — and **it needs no ruling**: its own item 3 says only
"the view opens scrolled to the current day", which is TRUE on every day of the week, the clamped one
included. The unsatisfiable phrase lives in the two SCOPE sentences quoted above; **they are left
exactly as accepted** and this ruling supplies their reading, the house's pattern for a closed unit's
text (the same one 011.2's snap-step ruling uses: "this section annotates 011.2's scope, it does not
change a criterion"). No criterion is edited and no acceptance item is waived.

**What it does not change.** The product's behaviour, the axis's geometry (the 120 px label column, the
seven equal day segments, the 8 px tier grid), the bar floor, the edge handles, the drag, the resize, the
tier, and 011's accepted items 1–14. The product already scrolls as far as the axis can — the ruling
makes the TRUTH LAYER say so, and makes the PIN express it.

**Where it is executed.** Unit **011.5** below — a bounded unit of this slice, and deliberately **not**
part of the verification-hygiene unit: that contract's acceptance item 12 expects exactly one archived
truth proposal per unit, and its acceptance item 13 requires the full Playwright suite to be green on
its final tree. 011.5 therefore executes **before** the hygiene unit's Goal Gate — that unit's item 13
is unmet until the suite is green again.

## Unit 011.5 — the current day at the left edge, as far as the axis reaches (CONTRACTED 2026-10-26)

*Scope.* The truth layer's clause about the axis's initial scroll is corrected to the ruled reading, and
the e2e pin that asserts it is rewritten so that its expectation is **derived from the surface under
test** instead of from a geometry the axis cannot always reach.

**No product source changes in this unit.** The product already scrolls as far as the axis can, so this
is a **truth-and-pin** unit: the behavior promise becomes TRUE for every day of the week, and the pin
stops failing every Sunday.

*Objective Acceptance.*

1. **The truth layer says what the product does on every day.** The scenario "The axis scrolls
   horizontally" says the view opens scrolled so the current day starts at the RIGHT EDGE of the fixed
   label column **as far as the axis can reach** — that column covers the axis's own left edge, so the
   current day is the first segment the user can see — and, on the last day of the visible week, the
   axis is at its maximum scroll and the current day is the **last** visible segment. No truth scenario
   is weakened or deleted, and the change rides **one** archived change proposal on the house's archive
   route.
2. **The pin derives its expectation from the surface.** The e2e test "011.1 timeline: the view opens on
   the current day" computes the expected `scrollLeft` from the surface under test — the current day's
   index in the visible week, the day segment's width read from the DOM, the scrollport's own
   `scrollWidth` and `clientWidth` — and asserts `scrollLeft === min(desired, maxScroll)`.
3. **The pin is not weakened into a tautology.** Whenever the desired scroll is **reachable**, the pin
   ALSO asserts the old exact geometry: the current day's left edge is exactly at the label column's
   right edge. On every day but the last of the visible week that is the whole geometry, so the old
   promise stays pinned; on the clamped day the pin asserts the clamp instead.
4. **The current day stays visible.** The pin asserts that the current day's segment lies inside the
   scrollport's visible area in every case — the view opens **on** the current day, which is the
   promise's plain sense, and a scroll that overshot would break it.
5. **The pin's discriminating power is proven, and the browser's CLAMP decides which mutation bites.**
   Two recorded, reverted mutations are needed, because the clamp masks one of them. **(A)** the axis's
   requested scroll target moved by one pixel — red at the assertion on every day whose desired scroll
   is **reachable**, and MASKED on the last day of the visible week, where the clamp swallows the
   change; **(B)** the axis not scrolling at all — red at the assertion on the clamped day, and masked
   only on the first day of the week, where the desired scroll is 0 anyway. Between them the pin is red
   on every day of the week, and **each mutation is proven on the day that exposes it**: **A is proven on a
   day whose desired scroll is reachable**, so that the clamp does not mask it, and **B is proven on the
   clamped day** (the last day of the visible week), so that the request to scroll is what turns the pin
   red. Neither proof stands in for the other.
6. **The pin's title is unchanged.** "011.1 timeline: the view opens on the current day" keeps its title,
   so 011.1's closed ledger rows that cite it by title keep resolving.
7. **Nothing else moves.** No product source changes; the axis's geometry — the 120 px label column, the
   seven equal day segments, the 8 px tier grid — is untouched; the bar floor, the handles, the drag, the
   resize and the tier are untouched; 011's accepted items 1–14 and the Objective Acceptance block
   (md5 `2e9716f74f2d2810beab49f757b0aa4c`) are untouched.
8. **The gates are green on the final tree**, including on the last day of the visible week — the point
   of the unit. `openspec validate --specs` passes; the truth file's diff against its pre-change state
   is exactly the intended lines; the 002 baseline PNGs stay byte-identical; **3210 is untouched** — the human's UAT dev
   server's OBSERVED state is recorded as measured (2026-10-27 and again 2026-10-29: 3210 not listening, PID 53795 gone —
   the host rebooted 2026-10-26 21:40 and again 2026-10-27 16:07), and the run must NOT start, stop or restart it; 3211 is
   free before and after every Playwright run.
   *(**The human ratified this reading on 2026-11-16** (questionnaire `ask_ee68bd70ef6f1f6956cb2d69`) — the re-worded clause is the human's ruling and the backing is on record; it is the same 3210 question the verification-hygiene contract's post-acceptance ruling carries, recorded there outside that contract's Objective Acceptance block. Post-acceptance clarification, 2026-10-27 (re-measured 2026-10-29): the clause's literal "3210 is PID 53795" reading became
   UNSATISFIABLE when the host rebooted and the user's UAT server did not come back — no implementation could satisfy it, and
   satisfying it would have required touching the human's server, which this unit forbids. Its INTENT — the human's UAT server
   is never touched by this line — is preserved and is in fact STRONGER under the observed-state reading, which forbids
   starting or stopping it as well as altering it. This is the same clarification the verification-hygiene contract applies to
   its own item 13, recorded there outside that contract's Objective Acceptance block; **this contract's Objective Acceptance
   block is likewise untouched — its md5 stays `2e9716f74f2d2810beab49f757b0aa4c`.)*

*RED/TDD plan.* This unit changes no behavior, so there is no behavior RED to observe. The RED it does
have is **the suite itself**: before the unit, the full suite is RED on the last day of the visible week
(the pin asserts a geometry the axis cannot reach — `Expected 388 / Received 544 / difference 156` on
2026-10-25, a Sunday). The unit's GREEN is the ruled reading, and the pin's discriminating power is then
proven by the **two** mutations in item 5 — A on a day whose desired scroll is reachable, B on the clamped
day.

> **Orchestrator note (2026-10-26, added after this unit's second incremental Reviewer; amended 2026-10-27 and
> re-measured 2026-10-29).** Item 8 is **NOT narrowed** — it stands as accepted, with ONE post-acceptance
> CLARIFICATION of an unsatisfiable phrase inside it (the "3210 is PID 53795" clause, which the host's reboots
> made literally unsatisfiable; the clause's intent — the human's UAT server is never touched — is preserved and is
> STRONGER under the observed-state reading). **The human ratified this reading on 2026-11-16** (questionnaire
> `ask_ee68bd70ef6f1f6956cb2d69`) — the re-worded clause is the human's ruling and the backing is on record; it is
> the same 3210 question the verification-hygiene contract's post-acceptance ruling carries. No criterion was
> relaxed and the Objective Acceptance block is untouched (md5 `2e9716f74f2d2810beab49f757b0aa4c`). What follows is a fact about the CALENDAR, not about the
> criterion. **The suite's red is DATE-DEPENDENT, and on 2026-10-26 … 2026-10-31 there is a SECOND,
> INDEPENDENT red** on the tree: the e2e test "004.UAT month: the drag overlay matches the month chip's
> size", a date-boundary defect in a CLOSED slice's pin (it drops onto `today + 7` = 2026-11-02 while
> October's grid ends at 2026-11-01). This unit does **not** remove it and it is outside this unit's scope,
> so item 8's suite gate cannot be OBSERVED green on those dates until that pin is fixed in its own bounded
> unit — **CONTRACTED as VH.3** in the verification-hygiene unit (the human's order, 2026-10-26, on a
> lightweight contract, as a known bug fix). On any other date, and after that pin
> is fixed, item 8 is this unit's gate as written. The proof days are **CONSTRUCTED, not waited for**: the
> client derives BOTH the visible week and "today" from the BROWSER clock, so a `page.clock.install` BEFORE
> the navigation shifts them together (Playwright 1.61.1; the repo already uses it in
> `web/e2e/focus-timer.spec.ts`), and the test's own date source must be made to agree with the mocked
> browser date.

*Non-goals.* No product source change; no change to the axis's geometry, the tick design, the bar floor
or the handles; no change to 011's accepted items 1–14 and no change to the Objective Acceptance block; no
new view, no new dependency, no `schemaVersion` bump; no re-capture of the 002 baseline PNGs; nothing
from `docs/prd/`.

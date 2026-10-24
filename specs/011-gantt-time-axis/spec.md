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

## The human's 2026-10-24 request — units 011.3 and 011.4 (DRAFT, not yet contracted)

> **Orchestrator note (2026-10-24).** Slice 9 (011) was CLOSED at its Goal Gate on 2026-10-23.
> The human has since asked for **two more units on this slice**, so the slice is **REOPENED** by
> that request, and its Goal Gate is re-decided after the new units close. The Objective Acceptance
> block above (items 1–14) is **untouched** — its md5 stays
> `2e9716f74f2d2810beab49f757b0aa4c` — and the new units' criteria live in their OWN sections
> below, never inside that block. **Nothing in these two units has been executed**: no contract
> acceptance, no product write, no truth-layer change and no acceptance evidence.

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

**Unit 011.3 (proposed) — the timeline's landing ghost.** DRAFT: its scope and criteria are drafted
at the Contract Gate that follows.
**Unit 011.4 (proposed) — a user-controlled, persisted row order.** DRAFT: its scope and criteria are
drafted at the Contract Gate that follows.

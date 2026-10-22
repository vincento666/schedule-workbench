# Current Loop

project: schedule-workbench
mode: Open Loop
shape: Goal
readiness_level: L1
contract: specs/011-gantt-time-axis/spec.md
contract_anchor: Accepted Scope
parent_contract: specs/010-week-start-reachability/spec.md
parent_contract_anchor: Accepted Scope
current_unit: 011.0
state: CONTRACT_DRAFT
# The machine-readable verdicts for the closed unit, so the push gate can read
# them. `status` is the field the write guard reads (`loop/hooks/pretool.sh`,
# require_open_write_surface). The house had only ever written `state`, so the
# guard refused EVERY product-source write ("CURRENT status does not authorize
# product writes") and the check was inert. The two fields answer different
# questions: `state` is this pointer's progress vocabulary, `status` is the
# machine authorization the hook expects. `status`, `checker`, `reviewer` and
# `review_fingerprint` are all stripped from the diff fingerprint, so writing
# them never invalidates a reviewed surface.
# `status: draft` is the value that CLOSES the product write surface: the
# guard's allow-list is contracted|active|implementing|closed-loop|repairing
# (`loop/hooks/pretool.sh:293-296`), so anything else — `draft` here — blocks
# every product-source write. 011 has no accepted contract yet, so the surface
# is closed on purpose. `checker`, `reviewer` and `review_fingerprint` are
# ABSENT for the same reason: 011 has no verdict and no reviewed surface yet.
status: draft
verifier: loop/VERIFIERS.md
verifier_anchor: 011-gantt-time-axis
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: (1) The timeline's horizontal axis is ONE continuous wall-clock axis over the
  visible week: the seven days are equal, adjacent segments of it (no gutter), and a bar's width is
  its duration's share of the week — a 60-minute bar is 1/168 of the axis width — independent of the
  day it sits on; the 006.UAT R4 56px readability floor is REVERSED (its reason moved to the left
  column), so a bar's width is its duration. (2) The tier is switchable between 1h / 30min / 15min
  (default 30min); it is the drag/resize snapping grid AND the zoom, with a constant 8 CSS px grid
  step (1h -> the week is 1344px, 30min -> 2688px, 15min -> 5376px); NO time tick marks and no tick
  labels are drawn - the week dates are the axis's only markers. (3) The axis scrolls horizontally
  (scroll width > client width at the 30min and 15min tiers), the seven segments are exactly equal,
  the header's dates scroll in lockstep with the rows, and the view opens on the current day.
  (4) The row label shows the item's title and NO date and NO time; the
  column is at least 120 CSS px and stays fixed while the axis scrolls; a bar's accessible name and
  tooltip carry its time range. (5) Dragging a timed bar moves its start instant to follow the
  pointer, snapped to the tier, with the duration preserved, persisted and undoable; the target is
  resolved by pointer hit-testing against the axis, never from a stale overlay; a date-level item's
  drag stays day-granular. (6) A timed item — including a `time_block` — exposes edge handles; an
  edge drag moves that edge along the wall clock, snapped to the tier, with a one-tick minimum
  duration and the model's bounds respected; a date-level item keeps its day-granularity resize.
  (7) A multi-day span renders as ONE bar from its start instant to its end instant, clipped to the
  visible week, with squared continuation ends, and dragging it shifts both endpoints by the same
  wall-clock delta. (8) The tier is view-local: not in `workspace.json`, not in the schema, not
  surviving a reload. (9) No schema change, no `schemaVersion` bump, no new dependency, no new
  view, no change to the item model, the wall-clock predicates, the week-start rule, the matrix, the
  month grid, the table view or the week agenda. (10) The captured default view is unchanged and the
  002 baseline PNGs stay byte-identical. (11) The `timeline-view` truth layer carries the delivered
  behavior through archived change proposals and `openspec validate --specs` passes. (12) root
  vitest + 3 typechecks + full playwright + `.next-gate` build pass, `git diff --exit-code` and
  `git diff --cached --exit-code` are exit 0, `web/next-env.d.ts` still imports `./.next/dev`, 3210
  untouched and 3211 free. (13) The timeline keeps its region/grid roles and its seven day
  columnheaders' accessible names, every bar's accessible name carries its time range, the tier
  control has an accessible name and is keyboard-operable, and the timeline's axe scan stays
  clean. (14) Every new string comes from `strings.ts` in zh-CN.
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: Slice 9 (011) only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: d62e514
merge_target: main
frozen_scope: per the DRAFT 011 contract; 011.1 (read/geometry: one continuous wall-clock axis over
  the visible week, equal adjacent day segments, the tier as an undrawn snapping grid plus zoom with
  a constant 8px grid step, the
  horizontal scroll, the title row label, the bar's time range in its accessible name) and 011.2
  (interaction: wall-clock drag with the duration preserved, tick-granular edge resize, handles on
  timed blocks including `time_block`, undo + persistence) plus their pins; no schema change and no
  `schemaVersion` bump; no new dependency; no new view; no change to the item model, the wall-clock
  predicates, the week-start rule, the matrix, the month grid, the table view or the week agenda; no
  change to the row set, the row order, the week navigation or the empty state; the tick tier is
  view-local and is NOT persisted; no re-capture of the 002 baseline PNGs (the capture asserts the
  matrix grid and never opens the timeline); no drawn time ticks or tick labels; no virtualization of
  the axis; no fit-to-viewport mode; no day-scoped axis level; no cross-midnight `time_block`; no
  pinch-zoom or axis-drag panning; no change to the week
  agenda's own 06:00–24:00 axis; nothing from `docs/prd/` (another line's live, unaccepted PRD
  drafts — 010's contract forbade touching them and the human ruled on 2026-10-21 to keep them);
  no OpenSpec backfill of slices 001–007; no mobile/AI/sync/deploy/push.
evidence_location: specs/011-gantt-time-axis/tasks.md
goal_gate: **WAITING_HUMAN — the 011 Contract Gate (2026-10-22).** Slice 010 closed on 2026-10-21 as
  **SATISFIED WITH ONE CLAUSE WAIVED BY THE HUMAN** (acceptance item 9's tree-empty clause waived,
  NOT met; the rest of item 9 verified: root vitest 32 files / 212 tests, three typechecks exit 0,
  the full Playwright suite 284 passed, `build:gate` exit 0, `openspec validate --specs` 4 passed,
  the 002 baseline PNGs byte-identical, 3210 = PID 53795 untouched and 3211 free). That verdict, its
  evidence and its waivers live in `specs/010-week-start-reachability/tasks.md` and in
  `loop/VERIFIERS.md`'s 010 section; this pointer carries only the one-line state. **011 is a
  supplement to 010, not a reopening of it:** 010's frozen scope excludes view changes and its
  verdict was reached under that freeze, so 011 is a new slice with `parent_contract` pointing at
  010's contract for provenance, and it does not touch 010's contract, verdict, ledger or baseline.
  The human's own 2026-10-22 statements are 011's intent source (the timeline's vertical axis mixes
  a date and a time, there is no unified coordinate system, and the time scale should ride the
  horizontal axis that carries the week dates, with multiple granularities for adjusting blocks), and
  the two behavioral forks are settled by questionnaire `ask_439ae8183b007857c9b3b336`: **挂钟拖拽**
  (the time follows the pointer, the duration does not change) and **1h / 30min / 15min with 30min as
  the default**. The contract is drafted at `specs/011-gantt-time-axis/spec.md` (status: draft) with
  its ledger at `specs/011-gantt-time-axis/tasks.md` and its gate set drafted in
  `loop/VERIFIERS.md`'s 011 section; **nothing has been executed**: there is no builder output, no
  checker verdict, no reviewer audit, and the product write surface is closed (`status: draft`).
  **The Contract Gate was opened on 2026-10-22 and ALL FOUR of its decisions are the human's and
  settled:** the vertical axis carries the item's title (left column >=120px and sticky); the view
  opens scrolled to the current day; 011 carries NO tree-empty clause in acceptance item 12 (the
  same condition that made the human waive 010's item 9); and **the ticks are a DRAG grid, not a
  ruler** ("我不需要可视的刻度，只要可拖拽的刻度即可") - no time tick marks and no tick labels are drawn,
  and the tier is the snapping grid AND the zoom, with a constant 8 CSS pixel grid step. That last
  answer dissolved the geometric conflict the first draft was built around (the label-legibility
  constraint is gone), and the researched mainstream answer behind it is recorded in the contract's
  "How mainstream products divide the ticks" section (layered timescale, zoom = time per pixel, tick
  spacing decoupled from label frequency, sub-hour precision as an editing precision, coarse-view +
  day-view division of labour). **On acceptance:** the contract's `status` becomes `accepted` with
  `accepted_on`, the ledger's 011.0 row records the acceptance, the 011 section of
  `loop/VERIFIERS.md` turns ACTIVE, and `base` advances to the acceptance commit in the pointer
  commit that follows it (the 010 precedent: a commit cannot contain its own hash).
next: **The next bounded action is the human's Contract Gate on 011 — accept the drafted contract or
  amend it.** The human asked for this work directly ("先解决这个作为010的补充规格"), the
  questionnaire settled the two behavioral forks, and a second questionnaire
  (`ask_642c37d616c69eb973f9291b`) settled three of the four gate decisions; what remains is **one**
  decision — the horizontal space strategy — which was re-opened after the human asked how mainstream
  products divide their ticks (the researched answer is in the contract). **Direction 2
  (team-project-workbench) comes AFTER 011**, per the human's ordering on 2026-10-22: it needs its own
  product-intent conversation and its own Contract Gate, and its PRD proposal
  (`docs/prd/2026-10-20-team-project-workbench-prd.md`) is still an unaccepted proposal in another
  line's untracked directory, which this line must not touch. Until the human accepts, this line
  writes NOTHING to the product source: the write guard is closed (`status: draft`).

A pin is only a pin if it stays true after the calendar moves. 008.4's first draft passed today and went
red in January 2027 because its dates were computed from "last day of month + 1" instead of read out of
the grid that actually rendered; derive dates from the surface under test, or freeze the clock in the
test, and prove the time-dependence with a frozen-clock run rather than reasoning about it. Related: a
red that comes from a compile error is not evidence — check what actually failed.

Two standing constraints learned in 008.1 that carry into every later unit: a gate that leaves
tracked files modified has failed even when every test passes; and unit tests asserting "if called,
it works" are not a substitute for a gate-level assertion that it is called at all.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.

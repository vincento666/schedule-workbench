# Current Loop

project: schedule-workbench
mode: Open Loop
shape: Goal
readiness_level: L1
contract: specs/011-gantt-time-axis/spec.md
contract_anchor: Accepted Scope
parent_contract: specs/010-week-start-reachability/spec.md
parent_contract_anchor: Accepted Scope
current_unit: 011.2
state: SLICE_011_CLOSED
# The machine-readable verdicts for the closed unit, so the push gate can read
# them. `status` is the field the write guard reads (`loop/hooks/pretool.sh`,
# require_open_write_surface). The house had only ever written `state`, so the
# guard refused EVERY product-source write ("CURRENT status does not authorize
# product writes") and the check was inert. The two fields answer different
# questions: `state` is this pointer's progress vocabulary, `status` is the
# machine authorization the hook expects. `status`, `checker`, `reviewer` and
# `review_fingerprint` are all stripped from the diff fingerprint, so writing
# them never invalidates a reviewed surface.
# `status: draft` was the value that CLOSED the product write surface while 011's contract
# was unaccepted: the guard's allow-list is
# contracted|active|implementing|closed-loop|repairing
# (`loop/hooks/pretool.sh:293-296`), so anything else blocked every
# product-source write. The contract was ACCEPTED on 2026-10-23, so the status is
# now `contracted` and the surface is open. `checker`, `reviewer` and
# `review_fingerprint` stay ABSENT until a unit has a verdict and a reviewed
# surface — the guard blocks a write while a stale fingerprint is present, so
# they must be cleared at every unit transition.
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
  drag stays day-granular; and a timed item that SPANS MULTIPLE DAYS is the carve-out - it shifts as a
  whole by WHOLE DAYS, preserving its length in days AND its time of day (the human's ruling of
  2026-10-23, questionnaire ask_8308b58da10214a31fdaeace). (6) A timed item — including a `time_block` — exposes edge handles; an
  edge drag moves that edge along the wall clock, snapped to the tier, with a one-tick minimum
  duration and the model's bounds respected; a date-level item keeps its day-granularity resize.
  (7) A multi-day span renders as ONE bar from its start instant to its end instant, clipped to the
  visible week, with squared continuation ends, and dragging it shifts both endpoints by the same
  wall-clock delta - for a timed multi-day span that delta is a whole-day delta, so its time of day is
  preserved too, and its exact times stay editable through the tier-granular edge handles. (8) The tier is view-local: not in `workspace.json`, not in the schema, not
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
base: ad5007d
merge_target: main
frozen_scope: **SLICE 9 (011) IS CLOSED AND ITS SCOPE IS SPENT** (per the ACCEPTED 011 contract, 2026-10-23, as revised) — 011.1 is CLOSED and its scope is
  spent (read/geometry: one continuous wall-clock axis over
  the visible week, equal adjacent day segments, the tier as an undrawn snapping grid plus zoom with
  a constant 8px grid step, the
  horizontal scroll, the title row label, the bar's time range in its accessible name); 011.2 is the
  OPEN unit (interaction: wall-clock drag with the duration preserved, the snap step following the
  CURRENTLY SELECTED TIER per the human's post-acceptance ruling, tier-granular edge resize, handles on
  timed blocks including `time_block`, undo + persistence, AND the deferred F-1 ARIA repair —
  `role="rowgroup"` on `.timeline-body` with the empty state moved out — carried by an orchestrator note
  in the contract and surfaced to the human) plus their pins; no schema change and no
  `schemaVersion` bump; no new dependency; no new view; no change to the item model, the wall-clock
  predicates, the week-start rule, the matrix, the month grid, the table view or the week agenda; no
  change to the row set, the row order, the week navigation or the empty state (the F-1 repair moves
  the empty state's DOM position, it does not change the empty state itself); the tick tier is
  view-local and is NOT persisted; no re-capture of the 002 baseline PNGs (the capture asserts the
  matrix grid and never opens the timeline); no drawn time ticks or tick labels; no virtualization of
  the axis; no fit-to-viewport mode; no day-scoped axis level; no cross-midnight `time_block`; no
  pinch-zoom or axis-drag panning; no change to the week
  agenda's own 06:00–24:00 axis; nothing from `docs/prd/` (another line's live, unaccepted PRD
  drafts — 010's contract forbade touching them and the human ruled on 2026-10-21 to keep them);
  no OpenSpec backfill of slices 001–007; no mobile/AI/sync/deploy/push.
evidence_location: specs/011-gantt-time-axis/tasks.md
goal_gate: **SLICE 9 (011 Gantt Time Axis) SATISFIED AND CLOSED (2026-10-23) — UNIT 011.2 SATISFIED WITH TWO
  HUMAN WAIVERS.** 011.2 was the slice's LAST unit, so the slice closes with it. The unit's inputs: the
  candidate (BUILT `acf74e4`, REPAIRED `f6a4c53` and `f100638` — the truth layer and the ledger only, **zero
  product code**: `git diff acf74e4 HEAD -- web/ tests/ packages/ src/` is 0 bytes); the Checker evidence
  (three independent rounds, each SATISFIED_CANDIDATE — round 1's single Major was a genuine conflict
  between two of the contract's own clauses, closed by the HUMAN'S RULING with no code change; rounds 2 and
  3 returned 0 Major, and round 2 MEASURED the ruled behaviour on the real UI); the Reviewer trust review
  (the main audit **PASS WITH FINDINGS**, risk medium, 7 findings, over `3ca9191` -> `847166e`, plus TWO
  incremental reviews over the post-audit surface, risk low, whose findings are all dispositioned); and the
  limits (`max_attempts: 3` per failing behavior — three Checker rounds and two repair rounds used; the TTL
  is the turn; the budget "Slice 9 (011) only" HELD: no schema change, no `schemaVersion` bump, no new
  dependency, no new view, no change to the item model, the wall-clock predicates, the week-start rule, the
  matrix, the month grid, the table view or the week agenda, the tier view-local and unpersisted, no drawn
  ticks, the 002 baseline byte-identical). **Acceptance items 1-14 are MET and were never narrowed** — the
  Objective Acceptance block is byte-identical (`2e9716f74f2d2810beab49f757b0aa4c`) from `ddaf555` onward,
  and both human rulings are recorded as a post-acceptance RULING and a post-acceptance WAIVER, never as a
  change to a criterion. **TWO WAIVERS (2026-10-23, questionnaire `ask_46540e78a0d137e7074c076e`, option a
  on both):** (a) the narrowest bar's 2 CSS px grab affordance is **WAIVED, NOT MET** — the necessary
  consequence of acceptance item 6, which REQUIRES the edge handles and is itself MET; the affordance is
  deferred to a later unit; (b) the house rule that a diff fingerprint never lives in the evidence file is
  **WAIVED for 011.1's two closed rows only**. **The gates on the final tree:** root vitest 32 files / 217
  tests, three typechecks exit 0, the full Playwright suite 296 passed, `build:gate` exit 0,
  `openspec validate --specs` 4 passed, the write isolation clean for every path the unit owns, no stray
  artifacts, the distDir restored, the 002 baseline byte-identical, 3210 = PID 53795 untouched, 3211 free
  before and after every run. **For provenance:** slice 010 closed on 2026-10-21 as SATISFIED WITH ONE
  CLAUSE WAIVED BY THE HUMAN, and 011 was a SUPPLEMENT to 010, not a reopening of it. The accepted contract
  is `specs/011-gantt-time-axis/spec.md` (`status: accepted`, `accepted_on: 2026-10-23`) and is now CLOSED
  with its verdict; its ledger is `specs/011-gantt-time-axis/tasks.md`; the 011 section of
  `loop/VERIFIERS.md` is ACTIVE for the closed slice.
next: **The Product Re-entry Review for slice 9's close is DELIVERED (`.omx/drafts/2026-10-23-slice-011-product-reentry.md`, committed `ad5007d`); the next bounded action is the HUMAN'S SELECTION among its three candidates, then Direction 2's product-intent conversation.** Slice 9 (011) is CLOSED at
  its Goal Gate (see `goal_gate`), and **no product write is authorized** — the product write surface is
  CLOSED (`status: draft`) until a new contract is accepted. The review recommends **Direction 2
  (team-project-workbench)** as the next line, with the recorded hygiene debt (the 010 review's candidates
  A and B, and 011's own leftovers) taken FIRST as a small unit and NOT mixed into Direction 2's first slice
  — one contract must not carry two success predicates — and it recommends AGAINST treating the PRD's own
  slice numbering (`011-014`) as still valid: `specs/011-gantt-time-axis` is slice 9's, so the materialization
  has to be `012-015`. **The human's ordering is already on record (2026-10-22): Direction 2
  (team-project-workbench) comes after 011.** It needs its own product-intent conversation and its own
  Contract Gate — it is NOT a continuation of 011's contract and it does not inherit 011's scope. Its PRD
  proposal (`docs/prd/2026-10-20-team-project-workbench-prd.md`) is still an unaccepted proposal in another
  line's untracked directory, which this line must not touch; the human's product-intent conversation decides
  whether this line adopts that draft or writes its own, and who owns that file's numbering correction.
  **Also on the
  backlog for the next slice, from the closures just made:** the narrowest bar's grab affordance (the 2px
  strip the human WAIVED as a consequence of acceptance item 6), an empty-timeline axe scan, a standing e2e
  pin for a timed multi-day span's edge resize, the truth layer's wording for a date-level item that has only
  one edge handle, and the Active Lessons prune rule (the section is at 22505 B against the 24000 B cap).
  **The human's ruling, in one line:** a timed item that spans multiple days shifts as a whole by whole days
  (its length in days and its time of day are unchanged, 007.2's behavior); acceptance item 5 governs a
  SINGLE-DAY timed bar and item 7 governs EVERY multi-day span; a timed span's exact times stay editable
  through the tier-granular edge handles.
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

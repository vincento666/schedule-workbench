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
state: UNIT_011_2_CHECKER_ROUND_3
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
status: closed-loop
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
base: 3ca9191
merge_target: main
frozen_scope: per the ACCEPTED 011 contract (2026-10-23, as revised) — 011.1 is CLOSED and its scope is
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
goal_gate: **UNIT 011.1 SATISFIED (2026-10-23) — the slice CONTINUE with unit 011.2.** The unit's Goal Gate
  inputs: the candidate (BUILT `af13a4f`, REPAIRED `7461fe6`, the contract annotation `ddaf555`, the human's
  snap ruling written back and the Checker's round-2 Minors disposed of `632acd8`, and the closure write);
  the Checker evidence (round 1 SATISFIED_CANDIDATE with 2 Major / 5 Minor → the repair round closed exactly
  those → **round 2 ALL GREEN**, F-1…F-7 each re-derived by the Checker itself); the Reviewer trust review
  (**PASS**, risk medium, over `f4e7bf6` → `632acd8`, fingerprint
  `24c35a4d66ddb6fac6a726a8e4aeb163cd5f1085fc67c69048148c4b72875a31`, plus the closure's **incremental
  Reviewer PASS**, risk low, over `632acd8` → the working tree, fingerprint
  `0a689774545fb93d9e294df6fc67c525af37ff7a1571f6adef593b2cf772e37a`); and the limits (two Checker rounds
  against `max_attempts: 3` per failing behavior, TTL = the current turn, budget = "Slice 9 (011) only" —
  respected: no schema change, no `schemaVersion` bump, no new dependency, no new view, no change to the item
  model, the wall-clock predicates, the week-start rule, the matrix, the month grid, the table view or the
  week agenda; the tier stayed view-local and unpersisted; no drawn ticks; the 002 baseline PNGs
  byte-identical). The gates on the final tree: root vitest 32 files / 206 tests, three typechecks exit 0, the
  full Playwright suite 293 passed, `build:gate` exit 0, `openspec validate --specs` 4 passed, no stray
  artifacts, the distDir restored, 3210 = PID 53795 untouched and 3211 free. **The SLICE is not closed — 011.2
  remains.** The earlier slice-level decision, for provenance:
  **CONTINUE — 011's contract was ACCEPTED by the human on 2026-10-23 (as revised), and the
  slice enters the Closed Loop for unit 011.1.** Slice 010 closed on 2026-10-21 as **SATISFIED WITH
  ONE CLAUSE WAIVED BY THE HUMAN** (acceptance item 9's tree-empty clause waived, NOT met; the rest
  of item 9 verified: root vitest 32 files / 212 tests, three typechecks exit 0, the full Playwright
  suite 284 passed, `build:gate` exit 0, `openspec validate --specs` 4 passed, the 002 baseline PNGs
  byte-identical, 3210 = PID 53795 untouched and 3211 free). That verdict, its evidence and its
  waivers live in `specs/010-week-start-reachability/tasks.md` and in `loop/VERIFIERS.md`'s 010
  section. **011 is a supplement to 010, not a reopening of it:** 010's frozen scope excludes view
  changes and its verdict was reached under that freeze, so 011 carries `parent_contract` pointing at
  010's contract for provenance and does not touch 010's contract, verdict, ledger or baseline. The
  human's own 2026-10-22 statements are 011's intent source, and ALL FOUR Contract Gate decisions
  are the human's and settled: the vertical axis carries the item's title (left column >=120px and
  sticky), the view opens scrolled to the current day, 011 carries NO tree-empty clause in
  acceptance item 12 (the same condition that made the human waive 010's item 9), and **the ticks
  are a DRAG grid rather than a drawn ruler** ("我不需要可视的刻度，只要可拖拽的刻度即可") — no time
  tick marks and no tick labels are drawn, the tier is the snapping grid AND the zoom with a
  constant 8 CSS pixel grid step (1h -> the week is 1344px, 30min -> 2688px, 15min -> 5376px), and
  the 006.UAT R4 56px readability floor is REVERSED because its reason moved to the left column, so
  a bar's width is its duration. The researched mainstream answer behind that decision is recorded
  in the contract's "How mainstream products divide the ticks" section (layered timescale, zoom = time
  per pixel, tick spacing decoupled from label frequency, sub-hour precision as an editing
  precision, coarse-view + day-view division of labour). **The accepted contract is
  `specs/011-gantt-time-axis/spec.md` (`status: accepted`, `accepted_on: 2026-10-23`); its ledger is
  `specs/011-gantt-time-axis/tasks.md`; the 011 section of `loop/VERIFIERS.md` is ACTIVE.** The
  slice's unit order is 011.1 (read/geometry — a pure presentation change: the continuous axis, the
  one geometry function, the title row label, the tier control and its scale ladder) then 011.2
  (interaction — the wall-clock drag, the grid-granular edge resize, the handles on timed blocks).
  **On completion of each unit:** Builder -> Checker -> Reviewer, with the ledger carrying the
  evidence; the Builder may not approve its own completion.
  **UNIT 011.2 (2026-10-23): the first independent Checker round returned SATISFIED_CANDIDATE with
  ONE Major (F-1) and FOUR Minors (F-2...F-5) — the unit is in its REPAIR round, NOT closed.** The
  Checker re-derived every gate itself (root vitest 32 files / 217 tests, three typechecks exit 0,
  Playwright 296 passed, `build:gate` exit 0, `openspec validate --specs` 4 passed, the distDir
  restored, the 002 baseline byte-identical, 3210 = PID 53795 untouched, 3211 free) and re-derived
  BOTH RED logs and SIX mutations, two of which it added itself: M4 (the undo stack no longer
  pushes) reddens `timeline-view.spec.ts:1000` and M5 (the server write skipped) reddens `:982`, so
  the undo pin and the persistence pin each bear load alone; M6 (the grid step 8 -> 16px) leaves
  011.2's e2e pins green, because they derive their drop x from live geometry — the pins that
  depend on 8px are 011.1's. **The human ruled on F-1 and F-3 on 2026-10-23** (questionnaire
  `ask_8308b58da10214a31fdaeace`, option a on both): a timed item that spans multiple days shifts as
  a whole BY WHOLE DAYS (acceptance item 7 governs every multi-day span, item 5 governs a
  single-day timed bar), and the empty-timeline axe violation is DEFERRED out of 011.2. The
  Orchestrator's ruling is written into the contract's "Post-acceptance ruling — the multi-day span
  carve-out (2026-10-23)" section; the Objective Acceptance items 1-14 are byte-identical
  (`2e9716f74f2d2810beab49f757b0aa4c`) and **011.2's product code does not change**.
next: **Independent Checker, THIRD round — a targeted re-verification of the repaired surface.** The
  second repair round landed as `f100638`: the truth layer's two DATE-LEVEL resize scenarios are now
  scoped (so they no longer contradict 011.2's own "A timed span's edge resize is tick-granular"),
  the ledger's round-1 row carries the pipe-free md5 command, and the new row records all five
  dispositions. The Orchestrator's own dispositions rode in `1598205` (the `success_predicate` items
  5 and 7 now carry the ruled reading; the house's ledger-pipe convention settled) and a stale
  `web/e2e/timeline-view.spec.ts:933` pointer in `loop/TODO.md` was corrected to `:927-928`. The
  Checker must prove, for itself: (1) the truth layer's scoping diff is EXACTLY the two scenarios
  (`git diff 1598205 HEAD -- openspec/specs/timeline-view/spec.md`), that the `## Purpose` is
  byte-identical, that the archived delta's "Span interaction" requirement is byte-identical to the
  truth file's, that 011.2 still has exactly ONE archived proposal, that `openspec validate --specs`
  passes 4 and `openspec list` is empty; (2) the scoped wording is TRUE of the delivered behavior
  (a date-level item's edge resize is day-granular; a timed item's is tick-granular; a timed span
  never shrinks to one day) and that it no longer contradicts any sibling scenario; (3) the
  acceptance items 1-14 are still byte-identical (`2e9716f74f2d2810beab49f757b0aa4c`); (4) the
  ledger's pipe-free command is RUNNABLE and hashes byte-identically to the pipe form, that every
  table row is 5 fields / 4 pipes with no literal pipe inside a cell, that the five dispositions are
  recorded accurately, and that no fingerprint was added; (5) the product code is still untouched
  since `acf74e4`; and (6) the full gate set, independently, with 3210 = PID 53795 untouched and
  3211 free before and after. Then the Reviewer trust audit over the whole unit (`3ca9191` -> the
  closure), the Compound Gate, the incremental Reviewer and the Goal Gate.
  **The human's ruling, in one line:** a timed item that spans multiple days shifts as a whole by
  whole days (its length in days and its time of day are unchanged, 007.2's behavior); acceptance
  item 5 governs a SINGLE-DAY timed bar and item 7 governs EVERY multi-day span; a timed span's
  exact times stay editable through the tier-granular edge handles.
  **Direction 2 (team-project-workbench) comes AFTER 011**, per the human's ordering
  on 2026-10-22: it needs its own product-intent conversation and its own Contract Gate, and its PRD
  proposal (`docs/prd/2026-10-20-team-project-workbench-prd.md`) is still an unaccepted proposal in
  another line's untracked directory, which this line must not touch.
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

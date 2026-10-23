# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** Slice 9 (**011 Gantt Time Axis**) under
  `specs/011-gantt-time-axis/spec.md` — **ACCEPTED by the human on 2026-10-23, as revised.** State:
  **UNIT 011.1 SATISFIED AND CLOSED; the slice CONTINUE with unit 011.2.** The product write surface is
  open (`loop/CURRENT.md` `status: contracted`) and the 011 section of `loop/VERIFIERS.md` is ACTIVE. The
  accepted form is the one whose ticks are a DRAG grid and not a drawn ruler and whose 56px readability
  floor is reversed; all four Contract Gate decisions are the human's and settled, and a fifth
  post-acceptance question (011.2's snap step) was ruled on 2026-10-23.
- **What 011 is for.** The timeline (Gantt) view had two time axes that did not agree: the row axis
  carried a time (`rowLabel` → `HH:mm` / `M/D`) and the column axis was seven separate cells with 4px
  gutters, so a bar's width was not its duration. 011 gives the view **one continuous wall-clock axis**
  over the visible week: equal adjacent day segments, an undrawn tiered snapping grid, a title-bearing
  vertical axis, and drag/resize on the same coordinate system the user reads.
- **What 011.1 delivered (independently verified).** One continuous wall-clock axis over the visible week
  (seven equal, adjacent segments, the gutter gone); the tier (1h / 30min / 15min, default 30min) as BOTH
  an undrawn snapping grid AND the zoom, with a constant 8 CSS px grid step (1344 / 2688 / 5376 px weeks);
  the row label carrying the item's title (>=120px, sticky) instead of a mixed date/time; the bar's time
  range in its accessible name and tooltip; the 56px floor reversed to 16px, with its measured bound
  annotated in the contract (a bar below the floor is stretched; a bar at or above it is exact); the tier
  view-local and unpersisted; the truth layer rebuilt through an archived change proposal.
- **The verdict chain (all four roles, in order).** Builder `af13a4f` → Checker round 1
  **SATISFIED_CANDIDATE** (2 Major / 5 Minor) → repair `7461fe6` → contract annotation `ddaf555` →
  the human's snap ruling written back and the Checker's round-2 Minors disposed of `632acd8` → Checker
  round 2 **ALL GREEN** (F-1…F-7 all CLOSED, each re-derived by the Checker itself) → Reviewer trust
  audit **PASS** (risk medium, over `f4e7bf6` → `632acd8`, fingerprint
  `24c35a4d66ddb6fac6a726a8e4aeb163cd5f1085fc67c69048148c4b72875a31`) → Compound Gate (2 Active Lessons
  promoted, 3 harness gaps routed to `loop/TODO.md`, 1 candidate held) → closure write → incremental
  Reviewer **PASS** (risk low, over `632acd8` → the working tree, fingerprint
  `0a689774545fb93d9e294df6fc67c525af37ff7a1571f6adef593b2cf772e37a`) → **Goal Gate: the unit SATISFIED**.
  Evidence: `specs/011-gantt-time-axis/tasks.md`.
- **Governing decisions (the human's).** 挂钟拖拽 — a drag moves the START instant with the DURATION
  preserved; three tiers 1h / 30min / 15min, default 30min, the tier drives both the snap grid and the
  scale; the vertical axis carries the item's title; the view opens on today; **no tree-empty clause** in
  011's acceptance (the same condition that made the human waive 010's item 9); the ticks are a drag grid
  and NOT a drawn ruler ("我不需要可视的刻度，只要可拖拽的刻度即可"); and — post-acceptance — **the snap
  step follows the currently selected tier** (1h → whole hours, 30min → half hours, 15min → quarter hours),
  which coincides with the constant 8px grid step by construction.
- **Remaining problems, risks and gates.** (1) **F-1 (medium, deferred to 011.2):** 011.1 moved the header
  row inside `.timeline-body`, so the ARIA chain is `columnheader → row → div[roleless] → grid`; under
  strict ARIA ownership the generic wrapper breaks the columnheaders' grid ancestry, while axe walks past
  a roleless parent and the repo's gate reads only serious/critical violations, so no gate sees it. The fix
  is `role="rowgroup"` on `.timeline-body` with the empty state moved out — it was added to 011.2's scope by
  an orchestrator note AFTER the human's acceptance, and **the human confirmed the placement on 2026-10-23**
  (questionnaire `ask_05c0669435175d4e93dc4087`: fold it INTO 011.2), so the repair is 011.2's work. (2) The
  strings-provenance residual: a component that hardcodes the very same literal as `strings.ts` is not
  distinguishable — a Candidate Inbox entry, not a criterion. (3) A tier switch re-anchors the scroll on
  today — recorded as the delivered behavior. (4) 011 carries NO tree-empty clause; the always-applicable
  write-isolation forms are the gate, and another line's untracked `docs/` stays untouched.
- **Harness facts on record (updated 2026-10-23).** The context pack's total budget was raised
  64000 → 96000 B and the Active Lessons cap 16000 → 24000 B: all four role packs measured 63895–63901 B
  against the old default (99.8% full) and with the old default ALL FOUR now fail ("context pack is 65219
  bytes; budget is 64000") — the 2026-10-21 failure was one record away. The Active Lessons section had
  reached ~15965 B against the old 16000 B cap, i.e. the next lesson would have been SILENTLY TRUNCATED.
  The underlying bound is still unset and stays a deferred row in `loop/TODO.md`. The `split_scope`
  manifest defect (the git pathspecs match nothing) also stays deferred. `loop/spec-flow.md`'s PRD-storage
  convention was written back on 2026-10-22.
- **Process notes.** Fingerprints are handoff-carried and are NOT written into the evidence file — a
  recorded fingerprint is not evidence, and a reviewer's own recomputation can disagree with the
  dispatcher's. Gate commands get an explicit `set -o pipefail`, an untruncated log, and
  `PATH="/opt/homebrew/bin:$PATH"`; `cmd | tail && echo OK` takes tail's exit code and is banned. One
  Orchestrator per worktree writes `CURRENT.md` / `STATE.md` / `VERIFIERS.md` / learning artifacts. A
  background child turn can end WITHOUT its verdict while reporting `succeeded` — the Orchestrator must
  check for the report block itself, not the task's status flag.
- **Evidence location:** `specs/011-gantt-time-axis/tasks.md` (the 011.1 row, the Reviewer trust audit row,
  the Compound Gate row, the closure incremental Reviewer row and the Goal Gate row).
- **Next bounded action:** **execute unit 011.2** under the accepted contract — the Builder preflights and
  invokes the `tdd` skill, produces an observable RED (the drop target still resolves to a date, the edge
  handles are day-granular, a `time_block` has no handles), implements the GREEN (the drop target resolves
  to an instant, the drag moves the start instant with the duration preserved and snaps to the selected
  tier, the edge resize is tier-granular, timed blocks gain handles, the F-1 ARIA repair rides along), and
  collects the evidence; then the independent Checker and the Reviewer.

Replace this checkpoint rather than appending a progress log.

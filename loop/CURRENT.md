# Current Loop

project: schedule-workbench
mode: Open Loop
shape: Goal
readiness_level: L1
contract: specs/verification-hygiene/spec.md
contract_anchor: Accepted Scope
current_unit: VH.1
state: UNIT_VH_1_REPAIR_ROUND_2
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
# product-source write. 011's contract was ACCEPTED on 2026-10-23 and the
# verification-hygiene contract on 2026-10-24, so the status is now
# `contracted` and the surface is open for this unit's units. `checker`,
# `reviewer` and
# `review_fingerprint` stay ABSENT until a unit has a verdict and a reviewed
# surface — the guard blocks a write while a stale fingerprint is present, so
# they must be cleared at every unit transition.
status: contracted
verifier: loop/VERIFIERS.md
verifier_anchor: verification-hygiene
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: (1) The truth layer's promises about the rollover dispositions, the settings
  surface and the timeline's edges are PINNED — an outside click does not dismiss the rollover
  dialog, 改期明天 moves a spanning item's end with it, 标记完成 preserves the item's dates, and a
  timed multi-day span's edge resize is tier-granular — each pin proven red by a recorded, reverted
  mutation, and the truth layer's date-level edge-resize scenario names the DATE-LEVEL SPAN case.
  (2) The Active Lessons prune rule is written, and no Active Lesson is deleted. (3) The settings
  surface gives each field its own error element, so committing one field does not clear the other
  field's visible error. (4) The a11y gate scans the EMPTY timeline, and its serious
  `scrollable-region-focusable` violation is gone while the populated scan stays green. (5) The tier
  control answers the FIRST click after a dnd-kit drag ends. (6) The settings surface's option
  lookup is type-safe, with no unchecked `Object.entries` downcast. (7) The controlled-revert path
  is reproduced and fixed, or refuted with recorded evidence. (8) Every behavior this unit changes is
  carried in `openspec/specs/` through exactly one archived change proposal per unit, and no truth
  scenario is weakened or deleted. (9) The gates are green on the final tree: root vitest, the three
  typechecks, the full Playwright suite, `build:gate`, `openspec validate --specs`, the tracked write
  isolation, `git diff --exit-code` and `git diff --cached --exit-code` exit 0, the 002 baseline
  byte-identical, 3210 = PID 53795 untouched and 3211 free before and after every Playwright run.
  (10) Nothing in the contract's Deferred and Non-goals lists is touched: the waived grab
  affordance, the two waived 011.1 fingerprint rows, the `nested-interactive` finding, the four
  refactor candidates, the Active Lessons' first prune, and every Direction 2 behavior. (11) Every
  new user-visible string comes from `strings.ts` in zh-CN. The Objective Acceptance block is not
  edited after acceptance; its md5 is recorded at acceptance and any later change is a recorded
  ruling or waiver, never a narrowing.

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: the verification-hygiene change unit only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: af3264f
merge_target: main
frozen_scope: per the DRAFT verification-hygiene contract (`specs/verification-hygiene/spec.md`,
  2026-10-24): **VH.1** pins what the truth layer already promises and changes NO product source —
  the rollover dialog's outside click, 改期明天 on a spanning item, 标记完成's preserved dates, and a
  timed multi-day span's tier-granular edge resize (each mutation-proven red), plus the truth
  layer's date-level SPAN wording and the Active Lessons prune rule (no lesson deleted); **VH.2**
  fixes four recorded defects and settles one question — the settings surface's per-field error
  element, the empty timeline's axe scan and its `scrollable-region-focusable` violation, the tier
  control's first click after a drag, the unchecked `Object.entries` downcast, and the
  controlled-revert path reproduced or refuted. **The change unit takes NO slice number** — the
  numbers 001–011 and 012–015 belong to slices. NOT in this unit: the waived narrowest bar's grab
  affordance (the human's 2026-10-23 waiver), the two waived 011.1 fingerprint rows, the
  `nested-interactive` a11y finding, the four deferred engineering candidates, the Active Lessons'
  first prune, any Direction 2 behavior, no new view, no new dependency, no schema change and no
  `schemaVersion` bump, no change to the item model, the rollover's dispositions, the settings
  surface's two settings, the week-start rule, the wall-clock predicates, the matrix, the month grid,
  the table view or the week agenda, no change to 011's accepted 16px bar floor or to the 011.2
  handles, no re-capture of the 002 baseline PNGs, and nothing from `docs/prd/` (another line's
  untracked PRD drafts — the human ruled on 2026-10-21 to keep them, and again on 2026-10-24 that
  this line does not touch that file); no mobile/AI/sync/deploy/push, and no push of any kind.

evidence_location: specs/verification-hygiene/tasks.md
goal_gate: **OPEN — the verification-hygiene contract was ACCEPTED on 2026-10-24 (as drafted) and
  unit VH.1 is open.** The human accepted it in questionnaire `ask_de73b64763a43d627f9fa7ae`
  (option a on the scope question, option a on the prune-rule question: the Active Lessons prune work
  is the RULE only, and no Active Lesson is deleted in this unit). The Objective Acceptance block (16
  items) was not edited, narrowed or reordered at acceptance, and its md5 is
  `a52af65cd42023ae2dd4e50a1e0c20d5`; any later change is a recorded ruling or waiver, never a
  narrowing. The unit's evidence lives in `specs/verification-hygiene/tasks.md`; its gate set is in
  `loop/VERIFIERS.md`'s verification-hygiene section. **For provenance:** slice 9 (011 Gantt Time
  Axis) closed on 2026-10-23 as SATISFIED WITH TWO HUMAN WAIVERS (unit 011.2 SATISFIED WITH TWO
  HUMAN WAIVERS; acceptance items 1–14 MET and never narrowed, the Objective Acceptance block
  byte-identical at `2e9716f74f2d2810beab49f757b0aa4c`); that verdict, its evidence and its waivers
  live in `specs/011-gantt-time-axis/tasks.md` and in `loop/VERIFIERS.md`'s 011 section. Direction 2
  (team-project-workbench) is accepted as product intent and ordered AFTER this unit (questionnaire
  `ask_30f385d083882597f507623d`): its T1–T4 materialize as `specs/012-*` … `specs/015-*`, the PRD
  file stays untouched in another line's untracked `docs/prd/`, and Direction 2 returns to Open Loop
  with its own alignment and its own Contract Gate once this unit closes. **The write surface is
  open for this unit's two units** (`status: contracted`); the Reviewer audits that nothing outside
  the unit's scope changed.

next: **VH.1's repair round 2.** The incremental Reviewer over the post-repair surface
  (base `af3264f` → the working tree) returned **PASS — risk medium, 0 blocker, 3 medium
  + 3 low**, and every finding is dispositioned in the ledger's new row. The Reviewer
  recomputed the diff fingerprint with its own implementation of the house's algorithm and
  it MATCHED, re-derived all three mutation REDs in an out-of-tree copy (port 3212, the
  unmutated baseline green FIRST), and re-ran every gate (32 files / 217 tests, three
  typechecks exit 0, 300 Playwright passed, build:gate exit 0, openspec 4 passed, the 002
  baseline byte-identical, 3210 = PID 53795 untouched, 3211 free before and after every
  run). **Two findings are Builder work and are open in this round:** **N-1** the bounded
  settle window produces a REPRODUCIBLE FALSE GREEN (a write delayed 400 ms is missed:
  three reads at t=0/159/320 ms all saw the old value, 1.5 s later the item had changed),
  and **N-2** the compared field set does not carry `version`/`updatedAt`, which EVERY
  write bumps — so a write touching only `estimatedMinutes` was invisible and the pin
  reported GREEN on a demonstrably written item. The pin must therefore assert "no item
  was written" in a way a delayed or field-only write cannot defeat, and the accept
  reason must state the window as a BOUNDED PROBE rather than as what makes the negative
  proposition true. **The other four findings are Orchestrator record corrections and are
  already applied:** the four stale `file:line` references (the repair round's 59-line
  insertion re-staled the three `rollover.spec.ts` ones, and the VH.0 row's `:927-928` was
  never corrected — now `:542`, `:584`, `:213-242`, `:942`, each verified by the test's
  TITLE and the cited code's content), the M-2 precondition's items and strictness
  convention (the pixel arithmetic itself was re-derived and confirmed; the
  `STEP >= 3` precondition could NOT be falsified), the size figure's convention
  (`23873 B` is the raw byte interval; the harness's own cap comparison is 23871 B), and
  the helper's real footprint (33 call sites across 12 tests). **The verdict fields are
  CLEARED for this repair round** — the Orchestrator invalidates prior verdicts before a
  new write, and the write guard refuses a write while a `review_fingerprint` is present.
  After the repair: the **incremental Reviewer** audits the post-repair surface, then the
  **Compound Gate** — whose first constraint is still the Active Lessons overflow (the
  section measures 23873 B against the 24000 B cap, so the unit's real lessons need the
  human's order on the first prune, which the Orchestrator has put to the human) — then
  the Goal Gate. Then VH.2, then the two units the human added to slice 011 (011.3 the
  landing ghost, 011.4 the user-controlled persisted row order). No push, no deploy.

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

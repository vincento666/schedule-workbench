# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/011-gantt-time-axis/spec.md
contract_anchor: The human's 2026-10-24 request — units 011.3 and 011.4 (CONTRACTED 2026-10-26)
current_unit: 011.3
state: UNIT_011_3_CLOSED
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
# The reviewed surface's fingerprint. Written LAST, because `review_fingerprint` is stripped from the
# fingerprint's own byte stream — writing it cannot change the value it records. While it is present the
# house's write guard FREEZES product-source writes (`loop/hooks/pretool.sh`), which is the correct state
# for a unit that waits at a human gate: any product write now means a new round, and the documented way
# to open one is to clear `checker`, `reviewer` and this field first.
# It records the CLOSING TREE's fingerprint — the working tree as it stood when the closing rounds
# audited it. The other line's UNTRACKED `docs/prd/*` was inside the fingerprint's path stream at
# that moment, so the value is NOT reproducible from the commit alone: a reader who drops those
# untracked files computes a different one.
checker: SATISFIED_CANDIDATE 2026-11-18 (unit 011.3's independent Checker, round 4 — risk medium, 0 Blocker / 0 Major / 0 medium / 1 low; its decisive gate was re-run ALONE — the FULL Playwright suite 314 collected / 314 passed / 0 failed, exit 0 — and its one low finding, a record-level cross-row pointer that resolved one row off, is closed in the ledger row it sits in, together with two more instances of the same class found by the Orchestrator's mechanical sweep)
reviewer: PASS WITH FINDINGS 2026-11-18 (unit 011.3's trust audits: the FULL audit returned PASS — risk medium, six findings, all non-blocker — and its incremental audit over repair round 3's changed lines returned PASS with two new low findings, I-1 (the label's filled-accent identity, the HUMAN's to settle; questionnaire `ask_4c3b8a299ffe5468e9706a80` is OPEN) and I-2 (the WCAG 2.0 versus 2.1 threshold constants, which change nothing on this palette). F-6 stays OPEN and is NOT claimed closed. THIS CLOSING WRITE — the Goal Gate row, the pointer, the checkpoint, the verifier note and the learning writes — was audited by the incremental Reviewer over the changed lines alone: PASS WITH FINDINGS, risk low, 0 Blocker / 0 Major / 0 medium / 2 low, both EVIDENCE/RECORD defects in the closing record's wording (a blanket "all purely additive" contradicted by `workspace.tsx`'s +33/−1, and an over-broad tree disclosure); both are dispositioned in the ledger row and the pointer. Per the human's 2026-11-05 ruling a PASS closes the chain and its findings are recorded, not re-audited, so the audited tree and the committed tree differ only by those two dispositions)
review_fingerprint: 72d1abe3168cecef9f33ba8dfbf64304e04508678a5e713ff030daa1a3604389
verifier: loop/VERIFIERS.md
verifier_anchor: 011-gantt-time-axis
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: (1) While a TIMED block is dragged as a WHOLE BAR inside the timeline, a **ghost** shows where it would
  land if the pointer were released now, carrying a **VISIBLE `HH:mm–HH:mm` label** (a visible text node — not a tooltip, not a
  `title` attribute, not an `aria-label`), because the axis draws no tick marks and no tick labels and the label is therefore the
  only place the exact landing minute can be read. (2) The ghost's placement comes from the SAME resolution the drop uses
  (`resolveTimelineTarget` + `timelineDragResult` with the currently selected tier) and NEVER from dnd-kit's `over`, so the ghost's
  label and the committed item's `startsAt`/`endsAt` agree BY CONSTRUCTION — a pin proves it by dragging, reading the label,
  dropping, and asserting the committed times equal the label. (3) The ghost is NOT a bar: it does not change the number of
  rendered bars, it carries `aria-hidden="true"` and its own `data-testid`, and it is gone when the drag ends — on a drop AND on a
  cancel (Esc / pointer-up outside). (4) The ghost writes NOTHING while the pointer moves; the only write happens at the drop. (5) A
  date-level bar (no `startsAt`) gets NO timed landing ghost; within the timed bars a same-day `time_block` is dragged along the wall
  clock and snapped to the tier, while a multi-day timed span shifts as a WHOLE, so its ghost shows the landing DAY while the label
  keeps the span's own time range — the ghost must not imply that a span's time of day moves. (6) NO new copy: the label is a format
  of the item's own two times, and every string that exists stays zh-CN in `strings.ts`. (7) Evidence: each claim is pinned by an e2e
  pin, and each pin is proven red by a recorded, reverted mutation that turns it red AT THE ASSERTION — not at a compile error and
  not at a timeout. (8) The truth layer carries the delivered behavior through EXACTLY ONE archived change proposal, with no scenario
  weakened or deleted, and `openspec validate --specs` passes.

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: unit 011.3 only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: fd6de4f
merge_target: main
frozen_scope: unit 011.3 ONLY — the timeline's landing ghost for a timed block's whole-bar drag. IN: the e2e pin(s) and the
  product source the ghost needs (`web/app/components/timeline-view.tsx`, `web/app/prototype/workspace.tsx`, and the shared
  `timeline-layout.ts` resolution), plus EXACTLY ONE archived change proposal carrying the new behavior into
  `openspec/specs/timeline-view/spec.md` (011's acceptance item 11) and the ledger rows for this unit. NOT in this unit: 011.4's
  user-controlled persisted row order (the human's second request; contracted, not started — it follows 011.3), the landing ROW
  indication (011.4's item 9), a landing ghost for date-level bars, for the edge-resize gesture or for the week grid, any change to
  the axis's ticks, the 16px bar floor or the resize handles, 011's accepted items 1–14, the Objective Acceptance blocks (md5
  `a52af65cd42023ae2dd4e50a1e0c20d5` and `2e9716f74f2d2810beab49f757b0aa4c`), the 002 baseline PNGs, any `schemaVersion` bump, any new
  dependency or view, anything from `docs/prd/` (another line's untracked directory — read-only, never modified, staged or
  committed), and any push or deploy of any kind.

evidence_location: specs/011-gantt-time-axis/tasks.md
goal_gate: **Unit 011.3's Goal Gate is SATISFIED (2026-11-18) — all seven objective acceptance items are PROVED on the
  closing tree, and the unit is CLOSED.** The candidate is the working tree over base `fd6de4f`: four product files and one
  pin file, additive except for one import line in `workspace.tsx` reformatted from one line to four (+33/−1), and the pin file
  `web/e2e/timeline-view.spec.ts` at +627/−0 — so no pre-existing assertion was
  deleted or weakened), plus EXACTLY ONE archived change proposal carrying the behavior into
  `openspec/specs/timeline-view/spec.md` (+21/−0; no scenario weakened or deleted). **The independent Checker's round 4 returned
  ALL GREEN / SATISFIED_CANDIDATE** (risk medium; 0 Blocker / 0 Major / 0 medium / 1 low — the low one a RECORD-level pointer
  defect, closed in the ledger row it sits in) after re-running the decisive gate ALONE: the FULL Playwright suite
  **314 collected / 314 passed / 0 failed**, exit 0, plus the 8 focused 011.3 pins, the whole `e2e/timeline-view.spec.ts` file
  (42), the a11y timeline pins (2), the three typechecks, `build:gate`, `openspec validate --specs`, the stray-artifact and
  distDir gates, the 002 baseline PNGs, the SEVEN product/ledger anchor md5s, and BOTH Objective Acceptance blocks byte-identical
  (`2e9716f74f2d2810beab49f757b0aa4c` and `a52af65cd42023ae2dd4e50a1e0c20d5`). **The independent Reviewer's trust audit returned
  PASS** (risk medium; six findings, all non-blocker) and its incremental audit over repair round 3's changed lines returned
  **PASS** with two new low findings: **I-1** — the label's filled-accent identity is a product trade-off that is the HUMAN's
  to settle (the questionnaire `ask_4c3b8a299ffe5468e9706a80` is OPEN; the solid alternative measures 4.79:1 light / 7.06:1
  dark, so it is not adopted and the surface-fill + accent-ring scheme stands), and **I-2** — the WCAG 2.0 versus 2.1
  threshold constants, which do not change the verdict on this palette and were not changed. **F-6 stays OPEN and is NOT
  claimed closed**: a hypothetical future `pointer-events:none` overlay painting above the label would still evade the
  hit-test criterion. **The F-1 fix is PINNED, not prose**: the label's own computed styles measure 16.8300:1 (light) and
  15.6264:1 (dark), opaque in both, and the pin proves the theme really switched by asserting the two readings differ; the
  Reviewer's suggested fix was measured and rejected (1.99:1 light, 1:1 dark). **Nothing is waived and no criterion is
  narrowed.** The per-round verdicts and the evidence each role re-derived are in the commit message that closes this unit.

next: **Unit 011.4 — the user-controlled, persisted row order** (contracted 2026-10-26 in `specs/011-gantt-time-axis/spec.md`'s
  section "The human's 2026-10-24 request — units 011.3 and 011.4"). The human's second request: the user can reorder the
  timeline's rows and the order persists. Its acceptance items, its RED/TDD plan and its non-goals are in that contract
  section — read them before writing anything. **Next bounded action:** open the pointer's transition INTO 011.4 —
  `current_unit: 011.4`, `state: UNIT_011_4_BUILDER`, `base` → this unit's closing commit, and the three verdict fields
  CLEARED, which is what unfreezes the product write surface — then run the house's TDD preflight and dispatch the Builder.
  **011.3's landing-ROW indication belongs to 011.4** and was NOT delivered by 011.3; 011.4 must not assume it exists.
  Direction 2's T1 follows 011.4. No push, no deploy.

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

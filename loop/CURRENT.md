# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/verification-hygiene/spec.md
contract_anchor: Accepted Scope
current_unit: verification-hygiene
state: UNIT_VH_GOAL_GATE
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
checker: SATISFIED_CANDIDATE 2026-11-14 (the verification-hygiene unit's independent Checker, round 2 — risk low, 0 Blocker / 0 Major / 0 medium / 0 low; it confirmed that the previous round's Major and its two lows are all disposed of — the rewritten paragraph now states the reading as PENDING THE HUMAN'S CONFIRMATION and no record in the tree claims the human has given it, the landing facts are anchored to the commits `f032ec1` and `353aee2`, and the tree is named the COMMITTED tree rather than a forward-looking "final tree" — and it re-measured every measurable clause of acceptance item 13 itself and reproduced the diff fingerprint with its own independent implementation of the house algorithm; the measured figures and the tree they were measured on are in `specs/verification-hygiene/tasks.md`'s row for this unit's Goal Gate; it did NOT rule on the 3210 reading, did not declare item 13 met and did not declare any waiver)
reviewer: PASS WITH FINDINGS 2026-11-14 (the verification-hygiene unit's independent Reviewer trust audit of the record surface — risk low, 0 Blocker / 1 Major / 3 medium / 3 low; it found the pointer's success_predicate asserting "item 13 is met" while omitting the 3210 clause, a local overclaim contradicting its own clause (3) — the Checker's tree-wide scan attributed to a surface it had not measured, a line anchor in 011's closed ledger row staled by this write, the gate measurements written in seven places instead of one, a countable misstatement about the tracked modifications, and two pre-existing line anchors that no longer resolve; a narrow delta round over the changed lines alone then audited the dispositions and returned PASS WITH FINDINGS with one medium and one low, both wording-level — a line number in the new note that this write's own insertions had already moved, and an outdated phrase naming the scanned surface — and both are dispositioned in this commit. It did NOT rule on the 3210 reading, did not declare item 13 met, did not declare the unit closed and did not declare any waiver. A PASS ends the chain under the human's 2026-11-05 ruling, so its findings are recorded, not re-audited)
review_fingerprint: 51c646a7bc9f5799272c70826fccf273b17c8fab7a43ca2ebab02c9a0cf20ead
verifier: loop/VERIFIERS.md
verifier_anchor: verification-hygiene
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: (1) Every behavior VH.1, VH.2 (including its VH.2b controlled-revert question) and VH.3 pinned or fixed
  has landed with its own RED→GREEN cycle, Checker round and Reviewer — VH.1 SATISFIED at its Goal Gate on 2026-10-24, VH.2
  built and independently audited (its Goal Gate waits on this unit's acceptance item 13), VH.3 SATISFIED (built, checked and
  reviewed on 2026-11-10, committed as `f032ec1` on 2026-11-14) — and every truth-layer change rode exactly ONE archived change
  proposal per unit, with no scenario weakened or deleted. (2) **Every MEASURABLE clause of** the unit's acceptance item 13 is
  met on the unit's COMMITTED tree — the full Playwright suite green, root vitest, the three typechecks, `build:gate`, `openspec
  validate --specs`, the tracked write isolation clean, no stray artifact, `web/next-env.d.ts` still importing `./.next/dev`, the
  002 baseline PNGs byte-identical, and 3211 free before and after every Playwright run; the measured figures and the tree they
  were measured on are in `specs/verification-hygiene/tasks.md`'s row for this unit's Goal Gate (measured 2026-11-14 on the tree at
  `353aee2`); and (3) the ONE clause that cannot be MEASURED on this host — "3210 is PID 53795 and untouched", whose clarified
  reading is PENDING THE HUMAN'S CONFIRMATION — is carried by the post-acceptance ruling OUTSIDE the Objective Acceptance block,
  so until the human backs it, item 13 is recorded UNMET, not waived. (4) The Objective Acceptance block is never edited: md5
  `a52af65cd42023ae2dd4e50a1e0c20d5` (and 011's `2e9716f74f2d2810beab49f757b0aa4c`).

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: the verification-hygiene unit's Goal Gate only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 353aee2
merge_target: main
frozen_scope: the verification-hygiene unit's own Goal Gate on its COMMITTED tree: the post-acceptance ruling's stale
  sentence rewritten, the unit's gate measurement recorded in `specs/verification-hygiene/tasks.md`, and the pointer
  transition into this unit. NOT in this write: any product source change (`src`, `packages`, `web/app`), any e2e pin, any
  truth-layer file, the Objective Acceptance block (md5 `a52af65cd42023ae2dd4e50a1e0c20d5`), 011's block (md5
  `2e9716f74f2d2810beab49f757b0aa4c`), the 002 baseline PNGs, anything from `docs/prd/` (another line's untracked directory —
  read-only, never modified, staged or committed), the 3210 clause's ruling itself (the human's to give), 011.3 and 011.4
  (contracted, not started), and any push or deploy of any kind.

evidence_location: specs/verification-hygiene/tasks.md
goal_gate: **The verification-hygiene unit's Goal Gate is WAITING_HUMAN (2026-11-14).** The candidate is this unit's own
  record write — the post-acceptance ruling's stale sentence rewritten (the VH.3 conjunct is satisfied and 011.5 has landed,
  so the condition that is actually outstanding is the 3210 phrase), the unit's gate measurement in
  `specs/verification-hygiene/tasks.md`, and the pointer transition into this unit. The independent Checker's round 1 returned
  **NOT_SATISFIED** (risk medium: 0 Blocker / 1 Major / 0 medium / 2 low): its Major was that the rewritten paragraph called
  the Orchestrator's reading "the human's ruling" while FOUR places in the tree said PENDING THE HUMAN'S CONFIRMATION, and
  the paragraph still asked what happened "if the human declines this reading" — it ruled that deleting the claim returns the
  candidate to "every measurable clause SATISFIED_CANDIDATE"; its two lows were a landing date for VH.3 that `git log` does
  not support and a forward-looking "this unit's final tree" for a tree that was not yet committed. All three were dispositioned
  in the same paragraph. The independent Checker's round 2 returned **SATISFIED_CANDIDATE** (risk low: 0 Blocker / 0 Major / 0
  medium / 0 low) after re-measuring every measurable clause of item 13 itself and re-deriving the fingerprint independently.
  **Every MEASURABLE clause of item 13 is MET** on the committed tree at `353aee2` (the measured figures and the tree they were
  measured on are in the ledger row named above); the ONE outstanding clause is the 3210
  phrase, whose clarified reading is PENDING THE HUMAN'S CONFIRMATION. Item 13 is therefore recorded **UNMET, not waived**, and
  the unit is NOT closed. **Nothing is waived and no criterion is narrowed.**
next: **The human's ruling on the 3210 clause** — the ONE sub-clause of this unit's acceptance item 13 that no
  implementation could satisfy, because the human's UAT dev server on 3210 has been down since the host rebooted and the
  only way to make the literal PID check hold would be to start that server with that exact PID, which this line must never
  do. The Orchestrator's submission is the observed-state reading — the service's observed state is recorded as measured, and
  the run must not start, stop or restart it — which preserves the clause's intent and is STRONGER than the literal PID
  check; it is recorded in `specs/verification-hygiene/spec.md` as a post-acceptance ruling OUTSIDE the Objective Acceptance
  block and is **PENDING THE HUMAN'S CONFIRMATION**. If the human backs it, item 13 is MET and this unit closes with a
  recorded RULING (not a waiver) — the pointer then moves to 011.3 / 011.4 (contracted, not started) and then Direction 2's
  T1. If the human declines it, the clause stands as written and item 13 is recorded **WAIVED, not met**, the 008 pattern,
  and the unit closes that way. Until the answer arrives, item 13 is recorded **UNMET** and this unit's Goal Gate is
  **WAITING_HUMAN**. No push, no deploy.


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

# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/verification-hygiene/spec.md
contract_anchor: Accepted Scope
current_unit: verification-hygiene
state: UNIT_VH_CLOSED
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
checker: SATISFIED_CANDIDATE 2026-11-14 (the verification-hygiene unit's independent Checker, round 2 — risk low, 0 Blocker / 0 Major / 0 medium / 0 low; it confirmed that the previous round's Major and its two lows are all disposed of — ON THE TREE IT MEASURED (the contract rewrite as the only tracked modification), the rewritten paragraph stated the reading as PENDING THE HUMAN'S CONFIRMATION and no record in that tree claimed the human had given it, the landing facts were anchored to the commits `f032ec1` and `353aee2`, and the tree was named the COMMITTED tree rather than a forward-looking "final tree" — and it re-measured every measurable clause of acceptance item 13 itself and reproduced the diff fingerprint with its own independent implementation of the house algorithm; the measured figures and the tree they were measured on are in `specs/verification-hygiene/tasks.md`'s rows for this unit's Goal Gate (its gate measurement and its Goal Gate verdict); it did NOT rule on the 3210 reading, did not declare item 13 met and did not declare any waiver. **The human ratified that reading on 2026-11-16** — see `goal_gate`. **This verdict covers the surface it measured**, the record surface BEFORE this unit's closure write; for the closure surface itself see the `reviewer` field)
reviewer: PASS WITH FINDINGS 2026-11-16 (the verification-hygiene unit's CLOSURE write — the human's ratification recorded across the clause's landing spots and the unit's Goal Gate verdict. Three rounds: the first returned BLOCK (risk medium, 0 Blocker / 1 Major / 2 medium / 3 low) on the RECORD HYGIENE alone — the supersession lists omitted rows that still carried a live status, the verifier excerpt's status line still read in the present tense, and the ledger claimed a fingerprint equality that was false when written; the narrow delta over the dispositions then returned PASS WITH FINDINGS (risk medium, 0/0/2/2), whose two mediums were the same supersession list and the same status line, and the final narrow confirmation returned PASS WITH FINDINGS (risk low, 0/0/0/3) — one cited row title that differed by a word, one pointer still in the singular, and one row the earlier rounds had missed. ALL are dispositioned in this commit: the supersession lists now name every affected row by TITLE, the verifier section is marked closed and moved to the past tense, the fingerprint sentence now says WHICH fingerprint it is, VH.3's criterion is restored byte-identically with the clarification moved into a new post-acceptance ruling section, and the pointers are pluralised. It did NOT rule on the 3210 reading's merits — the human did that on 2026-11-16 — did not declare any waiver, and did not re-adjudicate the closed units' own verdicts. A PASS ends the chain under the human's 2026-11-05 ruling, so the findings are recorded, not re-audited)
review_fingerprint: a22dc70a59da80c870c80f2d26bc101f3c0d9fe77566e665e6ad5145df48f38c
verifier: loop/VERIFIERS.md
verifier_anchor: verification-hygiene
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: (1) Every behavior VH.1, VH.2 (including its VH.2b controlled-revert question) and VH.3 pinned or fixed
  has landed with its own RED→GREEN cycle, Checker round and Reviewer — VH.1 SATISFIED at its Goal Gate on 2026-10-24, VH.2
  built and independently audited (its Goal Gate waited on this unit's acceptance item 13), VH.3 SATISFIED (built, checked and
  reviewed on 2026-11-10, committed as `f032ec1` on 2026-11-14) — and every truth-layer change rode exactly ONE archived change
  proposal per unit, with no scenario weakened or deleted. (2) **Every MEASURABLE clause of** the unit's acceptance item 13 is
  met on the unit's COMMITTED tree — the full Playwright suite green, root vitest, the three typechecks, `build:gate`, `openspec
  validate --specs`, the tracked write isolation clean, no stray artifact, `web/next-env.d.ts` still importing `./.next/dev`, the
  002 baseline PNGs byte-identical, 3211 free before and after every Playwright run, and the `git diff --exit-code` clause met on
  the POST-COMMIT tree; the measured figures and the tree they were measured on are in `specs/verification-hygiene/tasks.md`'s rows
  for this unit's Goal Gate (its gate measurement and its Goal Gate verdict). (3) The ONE clause that could not be MEASURED on this host — "3210 is PID 53795 and untouched" — is
  carried by the post-acceptance ruling OUTSIDE the Objective Acceptance block, and **the human ratified it on 2026-11-16**
  (questionnaire `ask_ee68bd70ef6f1f6956cb2d69`): the clause carries the observed-state reading, so it is satisfied, and item 13 is
  **MET — under the human's ruling, not waived**. (4) The Objective Acceptance block is never edited: md5
  `a52af65cd42023ae2dd4e50a1e0c20d5` (and 011's `2e9716f74f2d2810beab49f757b0aa4c`).

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: the verification-hygiene unit's closure only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 00ef2de
merge_target: main
frozen_scope: the verification-hygiene unit's CLOSURE write: the human's 2026-11-16 ratification of the 3210 reading recorded
  across the clause's landing spots (the hygiene contract's post-acceptance ruling and its VH.3 note, 011's contract's matching
  note, the pointer, the verifier excerpt, the TODO row), the unit's Goal Gate verdict and the post-commit measurement in
  `specs/verification-hygiene/tasks.md`, the pointer's transition to the closed state, and the transition note in 011's ledger.
  NOT in this write: any product source change (`src`, `packages`, `web/app`), any e2e pin, any truth-layer file, the Objective
  Acceptance blocks (md5 `a52af65cd42023ae2dd4e50a1e0c20d5` and `2e9716f74f2d2810beab49f757b0aa4c`), the 002 baseline PNGs,
  anything from `docs/prd/` (another line's untracked directory — read-only, never modified, staged or committed), 011.3 and 011.4
  (contracted, not started — the pointer moves to them in the WORKING TREE when their work opens, which clears the three verdict
  fields and unfreezes the product write surface), and any push or deploy of any kind.

evidence_location: specs/verification-hygiene/tasks.md
goal_gate: **The verification-hygiene unit's Goal Gate is SATISFIED (2026-11-16) — acceptance item 13 is MET and the unit is
  CLOSED.** The human ratified the observed-state reading of the "3210 is PID 53795" clause on 2026-11-16 (questionnaire
  `ask_ee68bd70ef6f1f6956cb2d69`, option a), so the clause — which no implementation could ever satisfy literally, because the
  human's UAT dev server has been down since the host rebooted and the only way to satisfy it would be to start that server with
  that exact PID — carries the STRONGER observed-state reading: the service's observed state is recorded as measured, and the run
  must not start, stop or restart it. **Item 13 is MET under the human's ruling, not waived, and no criterion is narrowed.** The
  independent Checker's round 1 returned **NOT_SATISFIED** (risk medium: 0 Blocker / 1 Major / 0 medium / 2 low) — its Major was
  that the rewritten paragraph called the Orchestrator's reading "the human's ruling" while FOUR places in the tree said PENDING
  THE HUMAN'S CONFIRMATION, and the paragraph still asked what would happen "if the human declines this reading"; it ruled that
  deleting the claim returns the candidate to "every measurable clause SATISFIED_CANDIDATE". Its round 2 returned
  **SATISFIED_CANDIDATE** (risk low: 0 Blocker / 0 Major / 0 medium / 0 low) after re-measuring every measurable clause of item 13
  itself and re-deriving the fingerprint independently. The independent Reviewer's trust audit returned **PASS WITH FINDINGS**
  (risk low: 0 Blocker / 1 Major / 3 medium / 3 low) and its narrow delta round over the changed lines alone returned PASS WITH
  FINDINGS (one medium and one low, both wording-level); all of those findings were dispositioned in this unit's record write. The
  post-commit measurement on the committed tree at `00ef2de` (2026-11-16): `git diff --exit-code` and
  `git diff --cached --exit-code` both exit 0 with ZERO tracked modifications, so the item 13 clause worded for the POST-COMMIT
  tree is met; both acceptance blocks are byte-identical; 3210 was observed only (no listener, PID 53795 absent) and never
  started, stopped or restarted. **Nothing is waived and no criterion is narrowed.** The per-round verdicts and the evidence each
  role re-derived are in the commit message that closes this unit.
next: **Unit 011.3 — the timeline's landing ghost** (contracted 2026-10-26, in `specs/011-gantt-time-axis/spec.md`'s section "The
  human's 2026-10-24 request — units 011.3 and 011.4"). While a TIMED block is dragged as a whole bar inside the timeline, a ghost
  shows where it would land, carrying a VISIBLE `HH:mm–HH:mm` label; the ghost's placement comes from the SAME resolution the drop
  uses (`resolveTimelineTarget` + `timelineDragResult` with the selected tier), never from dnd-kit's `over`, so preview and commit
  agree by construction; it writes nothing; a date-level bar gets no timed ghost; no new copy. Seven objective acceptance items,
  a RED→GREEN plan (the pin is red because the ghost does not exist) and a non-goal list are in that section. **Next bounded
  action:** open the pointer's transition INTO 011.3 in the working tree — `contract` → `specs/011-gantt-time-axis/spec.md`,
  `contract_anchor` → that section, `current_unit: 011.3`, `state: UNIT_011_3_BUILDER`, `base` → this unit's closing commit, and
  the three verdict fields CLEARED, which is what unfreezes the product write surface for 011.3's Builder — then run the house's
  TDD preflight and dispatch the Builder. 011.4 follows 011.3, and Direction 2's T1 follows them. No push, no deploy.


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

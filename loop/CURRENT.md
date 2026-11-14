# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/verification-hygiene/spec.md
contract_anchor: VH.3 — The month grid's date-boundary pin: derive the target from the grid (CONTRACTED 2026-10-26)
current_unit: VH.3
state: UNIT_VH_3_CLOSED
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
checker: SATISFIED_CANDIDATE 2026-11-10 (VH.3's independent Checker — risk low, 0 Blocker / 0 Major / 0 medium / 1 low; it proved the discriminating power with its OWN mutation on the height axis, ran its OWN 36-day frozen-clock sweep plus the short-month dates the Builder had not covered, re-ran the full gate set itself, and audited the ledger row's numbers; its single low finding — the `git diff --exit-code` clause is worded for the post-commit tree — was ruled by the Reviewer a legitimate deferral rather than a narrowing, and is to be measured on the committed tree at the hygiene unit's Goal Gate)
reviewer: PASS WITH FINDINGS 2026-11-10 (VH.3's independent Reviewer trust audit — risk low, 0 Blocker / 0 Major / 0 medium / 3 low; and the closing write's incremental Reviewer — risk low, 0 Blocker / 0 Major / 2 medium / 2 low, over the closing surface, whose four findings were dispositioned in this commit; and the narrow delta Reviewer over those dispositions — risk low, 0 Blocker / 0 Major / 0 medium / 2 low). The per-round verdicts, their findings and the evidence each re-derived are in this commit's message; the fingerprint below is the CLOSING TREE, which the two closing rounds audited, not the pin's own surface.
review_fingerprint: e1b4c699cf93ba2d45951d3875bed8859b02f631f4d252653d37ed50d645b9f6
verifier: loop/VERIFIERS.md
verifier_anchor: verification-hygiene
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: (1) The e2e test "004.UAT month: the drag overlay matches the month chip's size" derives its drop target
  FROM THE SURFACE UNDER TEST — a cell that exists in the rendered month grid — instead of computing it as `today + 7`, so the
  pin holds on EVERY day of the month; the month grid's geometry, the chip sizes and the drag overlay are untouched.
  (2) The pin's discriminating power is proven by a recorded, reverted mutation that turns it red AT ITS ASSERTION, not at a
  locator timeout, and the pin's TITLE is unchanged, so slice 004's closed ledger rows that cite it by title keep resolving.
  (3) NO product source changes and NO archived truth proposal: this unit changes a TEST, not a behavior.
  (4) The gates are green on the final tree — root vitest, the three typechecks, the FULL Playwright suite green on EVERY day
  of the month, `build:gate`, `openspec validate --specs`, the tracked write isolation, `git diff --exit-code` and
  `git diff --cached --exit-code` exit 0, the 002 baseline byte-identical, **3210 untouched** — the human's UAT dev
  server's OBSERVED state is recorded as measured (2026-10-27: 3210 not listening, PID 53795 gone, the host rebooted
  2026-10-26 21:40 and 2026-10-27 16:07), and the run must NOT start, stop or restart it — and 3211 free before and after every Playwright run.
  (5) The hygiene contract's Objective Acceptance block is NOT edited: its md5 stays `a52af65cd42023ae2dd4e50a1e0c20d5`, no
  criterion is waived or narrowed, and acceptance item 13 becomes satisfiable only when this unit AND 011.5 have both landed.

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: the VH.3 unit only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 23e8f5d
merge_target: main
frozen_scope: per the CONTRACTED unit VH.3 in `specs/verification-hygiene/spec.md` (2026-10-26, the human's order on
  questionnaire `ask_d09db36491b8bc2bc118a3e6`): the e2e test "004.UAT month: the drag overlay matches the month chip's
  size" derives its drop target from the rendered month grid instead of from `today + 7`. NOT in this unit: any product
  source change (the month grid is correct — it shows one month), any change to the grid's geometry, the chip sizes or the
  drag overlay, any other e2e pin, any truth-layer file or archived change proposal (this unit changes a TEST, not a
  behavior), the hygiene contract's Objective Acceptance block, slice 004's closed evidence rows, the 002 baseline PNGs,
  011.5 and 011.3 and 011.4 (contracted, not started), anything from `docs/prd/`, and no push or deploy of any kind.

evidence_location: specs/verification-hygiene/tasks.md
goal_gate: **VH.3 is SATISFIED (2026-11-10); the verification-hygiene unit's acceptance item 13 stays UNMET.** The unit's own
  Goal Gate was decided on 2026-11-10 over the candidate, the Checker's evidence, the Reviewer's trust audit and the limits:
  the candidate is the pin's rewrite in `web/e2e/month-calendar.spec.ts` plus the ledger row; the independent Checker
  returned **SATISFIED_CANDIDATE** (risk low: 0 Blocker / 0 Major / 0 medium / 1 low) after proving the discriminating power
  with its OWN mutation on the other axis, running its OWN 36-day sweep plus the short-month dates the Builder had not
  covered, and re-running the full gate set; the independent Reviewer returned **PASS WITH FINDINGS** (risk low: 0 Blocker /
  0 Major / 0 medium / 3 low) after reproducing the fingerprint, the RED, the date-independence evidence and the gates
  itself, and ruling the fix genuine rather than a cover-up. The three low findings were dispositioned in the closing commit
  and are recorded, not re-audited — the human's 2026-11-05 ruling ends the chain on a PASS. **The HYGIENE unit is NOT
  closed**: its acceptance item 13 requires the full suite green on ITS final tree AND the 011.1 pin date-independent, and
  the 011.1 pin is still red on the last day of the visible week — so **011.5 must land first**, and item 13 stays **UNMET,
  not waived**. The `git diff --exit-code` clause is worded for the POST-COMMIT tree (a unit's own uncommitted change makes
  it exit 1 by construction): the Reviewer ruled that a legitimate deferral of the evaluation moment, NOT a narrowing,
  and it is to be measured on the committed tree at the hygiene unit's Goal Gate — and if it proves unsatisfiable there, it
  is recorded as **WAIVED by the human, not met**.
next: **011.5's Builder**, after this commit closes VH.3 — the truth-and-pin correction of 011's promise (the human's
  2026-10-26 ruling: "the current day is at the left edge of the viewport" is read as "as far as the axis can reach"). Its
  contract and its two mutations A/B are in `specs/011-gantt-time-axis/spec.md`; its evidence ledger is
  `specs/011-gantt-time-axis/tasks.md`. At that transition the pointer moves: `base` to this commit, `current_unit` to
  011.5, `state` to `UNIT_011_5_BUILDER`, and the three verdict fields are cleared again (that clearing is
  fingerprint-neutral, proven for the VH.3 transition). **011.5 runs BEFORE the hygiene unit's Goal Gate**, because that
  unit's acceptance item 13 requires the FULL Playwright suite to be green on its final tree and the 011.1 pin is still
  date-dependent. No product source change: the truth layer's wording is corrected and the old pin's expectation is
  derived from the surface under test (`scrollLeft === min(desired, maxScroll)`). No push, no deploy.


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

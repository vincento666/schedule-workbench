# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/verification-hygiene/spec.md
contract_anchor: VH.3 — The month grid's date-boundary pin: derive the target from the grid (CONTRACTED 2026-10-26)
current_unit: VH.3
state: UNIT_VH_3_BUILDER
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
checker: not-applicable — this write surface is RECORDS ONLY (no product source, no test, no truth-layer file); there is no Builder/Checker pair to run. The gate that applies here is the incremental Reviewer's, and it returned **PASS (risk low)** over this surface's diff fingerprint `9d26cc5578e75ae9200f4fa6eddf6e0eb06101af4a52dbbc0f46fdecdcf91529` at base `0f07d75` (the chain over this surface ran three rounds: the first audited a surface that the Orchestrator's own check then changed, so it was cancelled without a verdict; the second returned PASS (risk low) with two low findings on the archive's pointer wording; the third audited the corrected pointers and returned PASS (risk low) with no further findings, and both earlier findings were withdrawn). Each of the three verdict fields must stay on ONE line: a value spanning two lines changes the `current-basis` hash and invalidates the fingerprint.
reviewer: PASS (risk low) — the incremental Reviewer over this write surface, base `0f07d75`, diff fingerprint `9d26cc5578e75ae9200f4fa6eddf6e0eb06101af4a52dbbc0f46fdecdcf91529` (reproduced independently from scratch and matched, with a negative control confirming that `base` participates in the hash, and the previous audited tree reconstructed exactly to prove that only the two corrected pointer lines moved). It audited the human's 2026-11-05 drain of the lessons file: the `## Active Lessons` section pruned from 28 blocks / 23649 B to 22 blocks / 22944 B against the same 24000 B cap (the pack renders it untruncated, and the cap compares characters, so the headroom is 1056 B / 1188 characters), the `## Candidate Inbox` emptied of its 18 entries, and the one-line pointers for everything that left moved to `loop/LESSONS-ARCHIVE.md` — a file no Loop reads and not a gate. It confirmed that NO RULE WAS LOST (every block that left the Active section has a carrier named in the archive, and every archive pointer resolves by content), that the five merges read as part of their hosts, that the prune rule moved to `loop/README.md` complete and contradicting no other clause, and the standing invariants: both acceptance-block md5s unchanged and byte-identical to base, `openspec validate --specs` 4 passed / 0 failed, the new ledger row's table invariants, 3210 untouched with 3211 free. The 3210 clause's re-wording remains **PENDING THE HUMAN'S CONFIRMATION** — item 13 stays UNMET and no criterion is waived.
review_fingerprint: 9d26cc5578e75ae9200f4fa6eddf6e0eb06101af4a52dbbc0f46fdecdcf91529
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
base: 0f07d75
merge_target: main
frozen_scope: per the CONTRACTED unit VH.3 in `specs/verification-hygiene/spec.md` (2026-10-26, the human's order on
  questionnaire `ask_d09db36491b8bc2bc118a3e6`): the e2e test "004.UAT month: the drag overlay matches the month chip's
  size" derives its drop target from the rendered month grid instead of from `today + 7`. NOT in this unit: any product
  source change (the month grid is correct — it shows one month), any change to the grid's geometry, the chip sizes or the
  drag overlay, any other e2e pin, any truth-layer file or archived change proposal (this unit changes a TEST, not a
  behavior), the hygiene contract's Objective Acceptance block, slice 004's closed evidence rows, the 002 baseline PNGs,
  011.5 and 011.3 and 011.4 (contracted, not started), anything from `docs/prd/`, and no push or deploy of any kind.

evidence_location: specs/verification-hygiene/tasks.md
goal_gate: **011.1 and 011.2 are SATISFIED (011.2's slice closure carried TWO human waivers, recorded 2026-10-23); 011.5 is
  CONTRACTED and OPEN; the verification-hygiene unit's VH.1 is SATISFIED, VH.2 is reviewed with its Goal Gate WAITING, and
  VH.3 is CONTRACTED and OPEN.** The human's 2026-10-26 ruling (questionnaire `ask_cb260b61986b376207d2a678`, and the
  human's "统一" and "同意" on the same day) settled 011's promise that "the current day is at the left edge of the
  viewport" by reading it as "as far as the axis can reach", and put the correction in a separate bounded unit of THAT slice.
  A second ruling the same day (`ask_d09db36491b8bc2bc118a3e6`, "按你的") opened **VH.3** here: the month grid's
  date-boundary pin is a known bug fix on a lightweight contract, recorded as a scope extension of THIS unit and not a
  narrowing — the Objective Acceptance block is untouched and its md5 is `a52af65cd42023ae2dd4e50a1e0c20d5`.
  **No waiver is claimed anywhere**: the hygiene unit's item 13 is recorded as UNMET, and it becomes met only when the full
  suite is green on that unit's final tree. The suite's red is DATE-DEPENDENT and there are TWO of them: on 2026-10-26 the
  011.1 pin was GREEN (the client derives both the visible week and "today" from the BROWSER clock, so on a Monday the
  desired scroll is 0 and nothing is clamped) and the red was the month-calendar pin, red on 2026-10-26 … 2026-10-31 and
  green from 2026-11-01. **VH.3 closes the second red; 011.5 closes the first.** Until both land, item 13 stays UNMET.
  **VH.3's own Goal Gate** is decided after its Checker and its Reviewer, against the Contract Gate deliverables the house
  names: the contract, the hygiene section in `loop/VERIFIERS.md`, this unit's evidence ledger, and NO archived truth
  proposal (it changes a test, not a behavior).
next: **VH.3's Builder.** The unit's contract, its five objective acceptance items, its RED/TDD plan and its non-goals are
  in `specs/verification-hygiene/spec.md` ("VH.3 — The month grid's date-boundary pin: derive the target from the grid");
  the evidence ledger is `specs/verification-hygiene/tasks.md`. **What the Builder must do**, in the house's order: preflight
  and invoke the unique `tdd` method skill; rewrite the e2e test "004.UAT month: the drag overlay matches the month chip's
  size" so its drop target is read out of the RENDERED month grid — a cell that is actually there — instead of computed as
  `today + 7`, keeping the pin's TITLE; prove the pin's discriminating power with a recorded, reverted mutation to the
  overlay's size, so the pin goes red AT ITS ASSERTION and not at a locator timeout; and run the full gate set green on the
  final tree — the FULL Playwright suite green on EVERY day of the month, which is the point of the unit. **The RED is
  already observable**: the suite is red right now at this pin's LOCATOR TIMEOUT — re-measured 2026-10-27 (a Tuesday)
  as 306 collected / 305 passed / 1 failed, with the missing target `today + 7` = **2026-11-03** outside October's grid
  (which ends 2026-11-01) — and it is a timeout, NOT an assertion failure. **Discipline**: no product source changes; no
  truth-layer file and no archived change proposal; the ledger row written with exactly four pipe characters and no
  fingerprint; every mutation reverted byte-identically; **3210 untouched** — the human's UAT dev server's observed state
  is recorded as measured (2026-10-27 and again 2026-10-29: 3210 not listening, PID 53795 gone, the host rebooted twice) and the
  run must NOT start, stop or restart it — and 3211 free before and after every Playwright run. **After VH.3 closes**, the pointer returns to
  011.5 — the truth-and-pin correction — and only after 011.5 closes can the hygiene unit's item 13 be re-decided. No push,
  no deploy.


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

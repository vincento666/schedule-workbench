# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/011-gantt-time-axis/spec.md
contract_anchor: Unit 011.5 — the current day at the left edge, as far as the axis reaches (CONTRACTED 2026-10-26)
current_unit: 011.5
state: UNIT_011_5_CLOSED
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
checker: SATISFIED_CANDIDATE 2026-11-14 (011.5's independent Checker — risk medium, 0 Blocker / 0 Major / 2 medium / 3 low; it re-derived the geometry from the source (label column 120 px, seven 384 px segments, scrollWidth 2808 / clientWidth 660 → maxScroll 2148, the Sunday's desired 2304 clamped to 2148 → the historical 156 px overhang), reproduced the RED and both mutations, added a mutation of its own that is red on BOTH a reachable and a clamped day, re-ran every gate, and audited the ledger row; its two medium findings — the ledger's false scope statement and its headline overclaim, and the seam's undisclosed valid range — were dispositioned in the closing commit)
reviewer: PASS WITH FINDINGS 2026-11-14 (011.5's independent Reviewer trust audit — risk low, 0 Blocker / 0 Major / 0 medium / 5 low; the diff fingerprint reproduced independently, the truth-layer diff confirmed to be ONE hunk in ONE scenario, the archived proposal audited, and the frozen-Sunday evidence ruled honest with acceptance item 8 met on it; its five lows were dispositioned in the closing commit — (1) an under-specified fingerprint equation in the recovery checkpoint, (2) two stale status sentences in the verifier excerpt, (3) two wrong scenario counts in the new archived proposal, (4) two count nouns in the ledger row, and (5) the stale sentence in the hygiene contract's post-acceptance ruling, which is DEFERRED to the hygiene unit's re-decision with a named landing spot. A PASS ends the chain under the human's 2026-11-05 ruling, so these are recorded, not re-audited)
review_fingerprint: 68c93ba3c231cf08f412439f8cfabb5551d39ef5326a1dc945221e46f33d382b
verifier: loop/VERIFIERS.md
verifier_anchor: 011-gantt-time-axis
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: (1) The truth layer's scenario "The axis scrolls horizontally" says the view opens scrolled so the current day
  starts at the RIGHT EDGE of the fixed label column **as far as the axis can reach**, and on the last day of the visible week the axis
  is at its maximum scroll and the current day is the LAST visible segment; no scenario is weakened or deleted, and the change rides
  ONE archived change proposal. (2) The pin "011.1 timeline: the view opens on the current day" computes the expected `scrollLeft`
  from the surface under test and asserts `scrollLeft === min(desired, maxScroll)`. (3) It is NOT a tautology: whenever the desired
  scroll is reachable it ALSO asserts the old exact geometry. (4) The current day's segment lies inside the scrollport's visible area
  in every case. (5) TWO recorded, reverted mutations prove the discriminating power — (A) the requested scroll target moved by one
  pixel, proven on a day whose desired scroll is reachable, and (B) the axis not scrolling at all, proven on the clamped day. (6) The
  pin's TITLE is unchanged. (7) No product source changes and nothing else moves. (8) The gates are green on the final tree, including
  on the last day of the visible week; **3210 untouched** — observed state recorded as measured, the run must NOT start, stop or
  restart it — and 3211 free before and after every Playwright run; 011's Objective Acceptance block stays byte-identical (md5
  `2e9716f74f2d2810beab49f757b0aa4c`).

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: the 011.5 unit only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: f032ec1
merge_target: main
frozen_scope: per the CONTRACTED unit 011.5 in `specs/011-gantt-time-axis/spec.md` (2026-10-26, the human's ruling on questionnaire
  `ask_cb260b61986b376207d2a678`): the truth layer's clause about the axis's initial scroll is corrected to the ruled reading and the
  e2e test "011.1 timeline: the view opens on the current day" derives its expectation from the surface under test, with TWO
  recorded, reverted mutations proving its discriminating power. NOT in this unit: any product source change (the product already
  scrolls as far as the axis can), any change to the axis's geometry (the 120 px label column, the seven equal day segments, the
  8 px tier grid), the bar floor, the handles, the drag, the resize or the tier; any other e2e pin; the weakening or deletion of
  any truth scenario (the change rides exactly ONE archived change proposal); 011's Objective Acceptance block; the 002 baseline
  PNGs; VH.3 and the verification-hygiene unit's own acceptance block; 011.3 and 011.4 (contracted, not started); anything from
  `docs/prd/`; and no push or deploy of any kind.

evidence_location: specs/011-gantt-time-axis/tasks.md
goal_gate: **011.5 is SATISFIED (2026-11-14): its eight objective acceptance items are met, and VH.3 (2026-11-10) has
  closed the other date-dependent red — so the verification-hygiene unit's acceptance item 13 is now RE-DECIDABLE, and that
  re-decision is the next bounded action.** The candidate was the truth layer's corrected scenario plus its ONE archived
  proposal, the rewritten pin, and the ledger row; the independent Checker returned **SATISFIED_CANDIDATE** (risk medium: 0
  Blocker / 0 Major / 2 medium / 3 low) after re-deriving the geometry from the source, reproducing the RED and both mutations,
  and adding a mutation of its own that is red on BOTH a reachable and a clamped day; the independent Reviewer returned **PASS
  WITH FINDINGS** (risk low: 0 Blocker / 0 Major / 0 medium / 5 low) after reproducing the fingerprint, the truth-layer diff and
  the archived proposal, and ruling the frozen-Sunday evidence honest with acceptance item 8 met on it. Their findings were
  dispositioned in the closing commit; a PASS ends the chain under the human's 2026-11-05 ruling, so they are recorded, not
  re-audited. **Nothing is waived**: the hygiene unit's item 13 is NOT declared met here — it is re-measured on the committed
  tree by the hygiene unit's own Goal Gate — and the 3210 clause's re-wording stays **PENDING THE HUMAN'S CONFIRMATION** in
  both contracts.
next: **The verification-hygiene unit's Goal Gate** — now that VH.3 and 011.5 have both landed, item 13's clause is
  re-measured on the COMMITTED tree: the full Playwright suite green, `git diff --exit-code` and `git diff --cached --exit-code`
  exit 0, the truth layer's scenario consistent with the product, the 002 baseline byte-identical, and 3210 recorded as observed
  without being touched. That pass also fixes the ONE stale sentence the Reviewer named: `specs/verification-hygiene/spec.md`'s
  "## Post-acceptance ruling — the '3210 is PID 53795' phrase in acceptance item 13 (2026-10-27)" section still reads "Item 13
  remains UNMET until VH.3 and 011.5 have both landed and the full suite is green on this unit's final tree" — the VH.3 conjunct
  is satisfied and 011.5 lands in the closing commit, so the sentence is rewritten to the condition that is actually outstanding.
  It sits OUTSIDE the contract's Objective Acceptance block (that block starts at line 285; the stale sentence is at line 218), so
  the fix does not touch the md5 `a52af65cd42023ae2dd4e50a1e0c20d5`. **Then**, if item 13 is met, the hygiene unit closes and the
  pointer moves to 011.3 / 011.4 (contracted, not started) and Direction 2. No push, no deploy.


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

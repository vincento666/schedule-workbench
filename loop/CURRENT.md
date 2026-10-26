# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/011-gantt-time-axis/spec.md
contract_anchor: Unit 011.5 — the current day at the left edge, as far as the axis reaches
current_unit: 011.5
state: UNIT_011_5_BUILDER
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
review_fingerprint: 2ff3cb7473fc2ced744f90ee7b086cb99ea6cc648d35fef506767d0b2baf1397
reviewer: PASS WITH FINDINGS 2026-10-26 (the prelude's incremental Reviewer round 1 over the 011.5 contract materialization, the Active Lessons' first prune and the pointer switch — risk medium, 12 findings, all dispositioned); PASS WITH FINDINGS 2026-10-26 (round 2 over the same surface after those dispositions — risk medium, 12 further findings, all dispositioned); PASS WITH FINDINGS 2026-10-26 (round 3 over the corrected surface — risk low, 4 findings, all CLOSED); PASS WITH FINDINGS 2026-10-26 (round 4, the delta review over those four edits — risk low, all four CLOSED, and 3 residual LOW precision items DISCLOSED AND DEFERRED to the next write: one "one to two characters" over-hedge in `loop/TODO.md`, one C-locale parenthetical label in `loop/TODO.md`, and one mixed-unit pre-prune parenthetical in the hygiene ledger's prune row — each errs on the CONSERVATIVE side and none touches a gate, a number a decision consumes, an acceptance criterion, the fingerprint or the measured sizes). **These are the PRELUDE's reviews; unit 011.5 itself has no Checker and no Reviewer yet.**
verifier: loop/VERIFIERS.md
verifier_anchor: 011-gantt-time-axis
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: (1) The truth layer's scenario "The axis scrolls horizontally" says the view opens scrolled so the current day
  starts at the RIGHT EDGE of the fixed label column AS FAR AS THE AXIS CAN REACH, and that on the last day of the
  visible week the axis is at its maximum scroll and the current day is the LAST visible segment — the human's
  2026-10-26 ruling, carried by ONE archived change proposal, with no truth scenario weakened or deleted.
  (2) The e2e test "011.1 timeline: the view opens on the current day" derives its expectation FROM THE SURFACE
  under test — the current day's index in the visible week, the day segment's width read from the DOM, the
  scrollport's own `scrollWidth` and `clientWidth` — and asserts `scrollLeft === min(desired, maxScroll)`.
  (3) Whenever the desired scroll is reachable, that pin ALSO asserts the old exact geometry (the current day's
  left edge exactly at the label column's right edge), and it asserts the current day stays visible — so the pin
  is not weakened into a tautology.
  (4) The pin's discriminating power is proven by TWO recorded, reverted mutations, because the browser's CLAMP
  masks one of them: (A) the axis's requested scroll target moved by one pixel — red at the assertion on every day
  whose desired scroll is reachable, MASKED on the last day of the visible week; (B) the axis not scrolling at all
  — red at the assertion on the clamped day, masked only on the first day of the week. Between them the pin is red
  on every day of the week, and the proof is run on a day whose desired scroll is reachable. The pin's TITLE is
  unchanged, so 011.1's closed ledger rows that cite it by title keep resolving.
  (5) NO product source changes: the axis's geometry (the 120 px label column, the seven equal day segments, the
  8 px tier grid), the tick design, the bar floor, the edge handles, the drag, the resize and the tier are all
  untouched.
  (6) The gates are green on the final tree: root vitest, the three typechecks, the FULL Playwright suite (green
  INCLUDING on a Sunday — the point of the unit), `build:gate`, `openspec validate --specs`, the tracked write
  isolation, `git diff --exit-code` and `git diff --cached --exit-code` exit 0, the 002 baseline byte-identical,
  3210 = PID 53795 untouched and 3211 free before and after every Playwright run.
  (7) 011's Objective Acceptance block is NOT edited: its md5 stays `2e9716f74f2d2810beab49f757b0aa4c`, no
  criterion is waived, and 011's accepted items 1–14 are untouched.

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: the 011.5 unit only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 338e2d7
merge_target: main
frozen_scope: per the CONTRACTED unit 011.5 in `specs/011-gantt-time-axis/spec.md` (2026-10-26): the truth layer's
  "The axis scrolls horizontally" clause is corrected to the human's ruled reading, and the e2e test "011.1
  timeline: the view opens on the current day" is rewritten so its expectation is derived from the surface under
  test. NOT in this unit: any product source change (the product already scrolls as far as the axis can), any
  change to the axis's geometry (the 120 px label column, the seven equal day segments, the 8 px tier grid), the
  tick design, the 16 px bar floor, the edge handles, the drag, the resize, the tier control, 011's accepted
  items 1–14, the Objective Acceptance block, the 002 baseline PNGs, the verification-hygiene unit's own surface,
  011.3 and 011.4 (contracted, not started), anything from `docs/prd/`, and no push or deploy of any kind.

evidence_location: specs/011-gantt-time-axis/tasks.md
goal_gate: **011.1 and 011.2 are SATISFIED (011.2's slice closure carried TWO human waivers, recorded 2026-10-23);
  011.5 is CONTRACTED and OPEN; the verification-hygiene unit's VH.1 is SATISFIED and its VH.2's Goal Gate is
  WAITING on this unit.** The human's 2026-10-26 ruling (questionnaire `ask_cb260b61986b376207d2a678`, and the
  human's "统一" and "同意" on the same day) settled 011's promise that "the current day is at the left edge of
  the viewport" by reading it as "as far as the axis can reach", and put the correction in a separate bounded
  unit of THIS slice rather than in the hygiene unit. The reason is in the contract's own ruling section: the
  hygiene contract's acceptance item 12 expects exactly one archived truth proposal per unit, and its acceptance
  item 13 requires the full Playwright suite to be green on its final tree. **011.5 is one of the things that
  unblock the hygiene unit**: ON VH.2's FINAL TREE (measured 2026-10-25, a Sunday) the suite was red on the last
  day of the visible week (`Expected 388 / Received 544 / difference 156`), and the Reviewer of that unit PROVED
  the failure pre-dates it (identical numbers on the pre-repair file AND on the unit's base file). **No waiver is
  claimed anywhere**: the hygiene unit's item 13 is recorded as UNMET, and it becomes met when the suite is green
  on the hygiene unit's final tree. Measured on 2026-10-26 there are **TWO** independent reds — see the
  date-dependence paragraph below.
  **011.5's own Goal Gate** is decided after its Checker and its Reviewer, against the Contract Gate
  deliverables the house names: the contract, the 011 section in `loop/VERIFIERS.md`, this unit's evidence
  ledger, and exactly ONE archived OpenSpec change proposal.
  **The hygiene unit's own Goal Gate reads WAITING_HUMAN — acceptance item 13 is NOT met, and every red on it is a
  CLOSED unit's pin that pre-dates this unit.**
  The verification-hygiene contract was ACCEPTED as drafted on 2026-10-24 (questionnaire
  `ask_de73b64763a43d627f9fa7ae`); its Objective Acceptance block (16 items) was not edited, narrowed or reordered at
  acceptance, and its md5 is `a52af65cd42023ae2dd4e50a1e0c20d5`.
  **VH.1's chain** — Builder `e48218c` → Checker round 1 **SATISFIED_CANDIDATE** → the human's post-acceptance RULING
  on VH.1.2's unsatisfiable phrase (`ask_204c2a21d344ac8bff3b0b48`, which relaxed nothing) → Reviewer trust audit
  **PASS WITH FINDINGS** → repair rounds `585bcfc` / `98ba0c6` / `fbe39cd` with three incremental Reviewers, all
  dispositioned at `330b5a6` → the Compound Gate's eight Candidate Inbox entries → the learning write's incremental
  Reviewer **PASS WITH FINDINGS**, dispositioned at `51c6520`. The disclosed Active Lessons overflow did not block it:
  acceptance item 6 requires the prune RULE to exist and no Active Lesson to be deleted — both true ON VH.1's FINAL
  TREE, where no Active Lesson was deleted or edited (the unit only ADDED the prune rule, and the section grew
  22505 B to 23873 B against the 24000 B cap) — and acceptance item 15 puts the first application of the prune rule
  OUT of this unit.
  **VH.2's chain** — Builder `937cece` (four fixes, each with an observable RED; the controlled-revert path REFUTED
  with recorded evidence; ONE archived truth proposal `2026-10-24-verification-hygiene-vh2`) → Checker round 1
  **SATISFIED_CANDIDATE** (risk medium, 2 medium + 4 low, dispositioned at `578e358`) → repair round `b38a25c` (the
  tier commit narrowed to a real ACTIVATION, two new pins) → Reviewer trust audit **PASS WITH FINDINGS** (risk medium,
  1 Major + 2 medium + 3 low), five findings dispositioned in this pointer's ledger and the sixth OPEN on the human.
  **The blocking finding (F6).** The full suite on **VH.2's final tree, measured 2026-10-25 (a Sunday)**, was
  **306 collected / 305 passed / 1 failed**, and the red was the e2e test "011.1 timeline: the view opens on the
  current day" (`Expected 388 / Received 544 / difference 156`) — a CLOSED unit's pin. The Reviewer PROVED the failure pre-dates this unit (identical numbers with the
  pre-repair product file AND with the pre-VH.2 base file) and MEASURED its mechanism (scrollWidth 2808, clientWidth
  660, maxScrollLeft 2148, a desired scroll of 2304 for a Sunday and an overhang of exactly 156): 011's promise that
  "the current day is at the left edge of the viewport" is geometrically UNSATISFIABLE when today is the LAST visible
  day. It is not fixable inside VH.2 without reopening a closed unit's contract, truth layer and pin, so it needed a
  human RULING against 011's contract (questionnaire `ask_9d5328e87be55ac00847547d`). **That ruling landed on
  2026-10-26** (questionnaire `ask_cb260b61986b376207d2a678`) and it is a READING, not a waiver: item 13 is still
  UNMET, and it becomes met only when 011.5 lands and the suite is green again.
  **The Compound Gate's mandatory scan for VH.2 is done**: three new reusable signals went to the Candidate Inbox
  (on VH.2's final tree the Active Lessons section was UNTOUCHED at 23873 B — nothing promoted, nothing deleted,
  nothing truncated), one 2026-10-21 inbox candidate is marked PARTLY FALSIFIED with the correction beside it, and
  two recurring signals were routed to `loop/TODO.md` as harness-capability backlog. That learning write has now
  been reviewed by an
  INCREMENTAL REVIEWER, who returned **PASS WITH FINDINGS** (risk low, 1 medium + 4 low — a stale claim of MET-ness
  in the rewritten checkpoint, a wrong acceptance-item citation, two inaccuracies in the react-dom parenthetical, and
  a questionnaire count that contradicted this ledger) and re-derived every load-bearing number itself, including
  the full Playwright suite (306 collected / 305 passed / 1 failed). All five are dispositioned.
  **The suite's red is DATE-DEPENDENT, and 2026-10-26 changed WHICH red it is.** The 011.1 pin's red
  (`Expected 388 / Received 544 / difference 156`) needs today to be the LAST day of the visible week — the client
  derives BOTH the visible week and "today" from the BROWSER clock, and the browser clamps the requested scroll to
  the axis's maximum. On 2026-10-26 (a Monday) the current day is the week's FIRST day, the desired scroll is 0 and
  the old exact geometry HOLDS, so that pin is **GREEN**. Measured on 2026-10-26 the full suite is **306 collected /
  305 passed / 1 failed** with a DIFFERENT red: the e2e test "004.UAT month: the drag overlay matches the month
  chip's size", which drops onto `today + 7` = 2026-11-02 while October's grid ends at 2026-11-01 — a
  date-boundary defect in a CLOSED slice's pin, red on 2026-10-26 … 2026-10-31 and green from 2026-11-01. It
  pre-dates this write set and **011.5 does not remove it**, so item 13 stays UNMET on today's tree for TWO
  independent reasons, and it becomes satisfiable only when BOTH date-dependent pins are made date-independent. That
  second pin is recorded here and in both ledgers; it needs a bounded unit of its own, which is **NOT yet contracted**.
next: **011.5's Builder.** The unit's contract, its eight objective acceptance items, its RED/TDD plan and its
  non-goals are in `specs/011-gantt-time-axis/spec.md` ("Unit 011.5 — the current day at the left edge, as far
  as the axis reaches"); the evidence ledger is `specs/011-gantt-time-axis/tasks.md`. **What the Builder must
  do**, in the house's order: preflight and invoke the unique `tdd` method skill; rewrite the e2e test "011.1
  timeline: the view opens on the current day" so its expectation is derived from the surface under test (the
  current day's index, the day segment's width read from the DOM, the scrollport's own `scrollWidth` and
  `clientWidth`), keeping the old exact geometry whenever the desired scroll is reachable, keeping the current
  day's visibility, and keeping the pin's TITLE; prove the pin's discriminating power with TWO recorded, reverted
  mutations, because the browser's clamp masks one of them — (A) the axis's requested scroll target moved by one
  pixel, red at the assertion on every day whose desired scroll is reachable and MASKED on the clamped day;
  (B) the axis not scrolling at all, red at the assertion on the clamped day and masked only on the first day of
  the week — with the proof run on a day whose desired scroll is reachable; correct the truth layer's "The axis
  scrolls horizontally" clause to the ruled reading through
  **ONE** archived change proposal on the house's archive route (revert the truth file to its pre-change state
  FIRST, and re-measure the route's version-dependent edges instead of carrying an old version's trap forward as
  fact); and run the full gate set green on the final tree — the FULL Playwright suite, green **including on a
  Sunday**, which is the point of the unit. **Discipline**: the unit changes NO product source, so there is no
  behavior RED to observe — the RED is the suite itself on the last day of the visible week, and **the Builder must
  CONSTRUCT that day**: the client derives BOTH the visible week and "today" from the BROWSER clock, so a
  `page.clock.install` BEFORE the navigation shifts both together (Playwright 1.61.1; the repo already uses it in
  `web/e2e/focus-timer.spec.ts`), and the test's own date source (the Node clock) must be made to AGREE with the
  mocked browser date or the pin asserts on a day the row is not in. Mutation A is provable on any reachable day;
  mutation B is provable only on the clamped day, so the Sunday run is what carries it. Every mutation reverted
  byte-identically; the ledger row written with exactly four pipe characters and no fingerprint; 3210 =
  PID 53795 untouched and 3211 free before and after every Playwright run. **Note for the plan**: the suite cannot
  be green on 2026-10-26 … 2026-10-31 even after 011.5 lands, because of the second, independent date-boundary
  red in "004.UAT month: the drag overlay matches the month chip's size" — a CLOSED slice's pin, recorded above
  and still needing a bounded unit of its own, which is **NOT yet contracted**. **After 011.5 closes**, the pointer
  returns to the verification-hygiene contract for VH.2's Goal Gate, and the order continues 011.3 (the landing
  ghost) → 011.4 (the user-controlled, persisted row order) → Direction 2 T1. No push, no deploy.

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

# Current Loop

project: schedule-workbench
mode: Open Loop
shape: Goal
readiness_level: L1
contract: specs/verification-hygiene/spec.md
contract_anchor: Accepted Scope
current_unit: VH.2
state: UNIT_VH_2_WAITING_HUMAN
checker: SATISFIED_CANDIDATE 2026-10-24 (VH.2 Checker round 1 — risk medium, 2 medium + 4 low, all dispositioned at 578e358)
reviewer: PASS WITH FINDINGS 2026-10-25 (VH.2 Reviewer trust audit — risk medium, 1 Major + 2 medium + 3 low; five findings dispositioned, the sixth OPEN on a human ruling) and PASS WITH FINDINGS 2026-10-25 (the learning write's incremental Reviewer — risk low, 1 medium + 4 low, all dispositioned)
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
review_fingerprint: 545806c1ffa27983cb1fcdc90c948226d4e87e2cc97d9b2458bf8b480dbd6a58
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
goal_gate: **VH.1 is SATISFIED (closed 2026-10-24). VH.2 has passed its Checker and its Reviewer, and its Goal Gate is
  WAITING_HUMAN — acceptance item 13 is NOT met, and the single red is a CLOSED unit's pin that predates this unit.**
  The verification-hygiene contract was ACCEPTED as drafted on 2026-10-24 (questionnaire
  `ask_de73b64763a43d627f9fa7ae`); its Objective Acceptance block (16 items) was not edited, narrowed or reordered at
  acceptance, and its md5 is `a52af65cd42023ae2dd4e50a1e0c20d5`.
  **VH.1's chain** — Builder `e48218c` → Checker round 1 **SATISFIED_CANDIDATE** → the human's post-acceptance RULING
  on VH.1.2's unsatisfiable phrase (`ask_204c2a21d344ac8bff3b0b48`, which relaxed nothing) → Reviewer trust audit
  **PASS WITH FINDINGS** → repair rounds `585bcfc` / `98ba0c6` / `fbe39cd` with three incremental Reviewers, all
  dispositioned at `330b5a6` → the Compound Gate's eight Candidate Inbox entries → the learning write's incremental
  Reviewer **PASS WITH FINDINGS**, dispositioned at `51c6520`. The disclosed Active Lessons overflow does not block it:
  acceptance item 6 requires the prune RULE to exist and no Active Lesson to be deleted (both true — the section is
  byte-identical at 23873 B against the 24000 B cap), and acceptance item 15 puts the first application of the prune
  rule OUT of this unit.
  **VH.2's chain** — Builder `937cece` (four fixes, each with an observable RED; the controlled-revert path REFUTED
  with recorded evidence; ONE archived truth proposal `2026-10-24-verification-hygiene-vh2`) → Checker round 1
  **SATISFIED_CANDIDATE** (risk medium, 2 medium + 4 low, dispositioned at `578e358`) → repair round `b38a25c` (the
  tier commit narrowed to a real ACTIVATION, two new pins) → Reviewer trust audit **PASS WITH FINDINGS** (risk medium,
  1 Major + 2 medium + 3 low), five findings dispositioned in this pointer's ledger and the sixth OPEN on the human.
  **The blocking finding (F6).** The full suite on the final tree is **306 collected / 305 passed / 1 failed**, and the
  red is the e2e test "011.1 timeline: the view opens on the current day" (`Expected 388 / Received 544 / difference
  156`) — a CLOSED unit's pin. The Reviewer PROVED the failure pre-dates this unit (identical numbers with the
  pre-repair product file AND with the pre-VH.2 base file) and MEASURED its mechanism (scrollWidth 2808, clientWidth
  660, maxScrollLeft 2148, a desired scroll of 2304 for a Sunday and an overhang of exactly 156): 011's promise that
  "the current day is at the left edge of the viewport" is geometrically UNSATISFIABLE when today is the LAST visible
  day. It is not fixable inside VH.2 without reopening a closed unit's contract, truth layer and pin, so it needs a
  human RULING against 011's contract (questionnaire `ask_9d5328e87be55ac00847547d`, pending). Until that ruling lands,
  item 13 is unmet and this unit's Goal Gate cannot record it as met.
  **The Compound Gate's mandatory scan for VH.2 is done**: three new reusable signals went to the Candidate Inbox
  (the Active Lessons section is byte-identical at 23873 B — nothing promoted, nothing deleted, nothing truncated),
  one 2026-10-21 inbox candidate is marked PARTLY FALSIFIED with the correction beside it, and two recurring signals
  were routed to `loop/TODO.md` as harness-capability backlog. That learning write has now been reviewed by an
  INCREMENTAL REVIEWER, who returned **PASS WITH FINDINGS** (risk low, 1 medium + 4 low — a stale claim of MET-ness
  in the rewritten checkpoint, a wrong acceptance-item citation, two inaccuracies in the react-dom parenthetical, and
  a questionnaire count that contradicted this ledger) and re-derived every load-bearing number itself, including
  the full Playwright suite (306 collected / 305 passed / 1 failed). All five are dispositioned.
next: **WAITING ON THE HUMAN — one ruling unblocks this unit, and it is about 011's contract, not this unit's.** The
  pending question (`ask_9d5328e87be55ac00847547d`) asks how 011's promise that "the current day is at the left edge
  of the viewport" is to be read when the geometry cannot satisfy it: **(A) READ IT** as "as far left as the axis can
  reach" — no product change, the truth layer's wording is corrected through the archive route and the old pin derives
  its expectation from the surface under test (`scrollLeft === min(desired, maxScroll)`, which degenerates to the
  original exact geometry on Monday to Saturday) — **recommended**; **(B) FIX THE PRODUCT** by giving the axis trailing
  scroll space, which collides with the accepted scenario "the seven day segments together are the whole axis" and so
  needs its own ruling and exceeds this contract's authority; or **(C) RECORD A WAIVER**, which leaves the suite red,
  leaves item 13 unmet and leaves the unit open. The question also asks whether the change belongs to THIS unit or to a
  separate bounded unit — this contract authorizes product-source writes for its four fixes only, and its acceptance
  item 12 expects exactly ONE archived truth proposal per unit, so folding 011's truth correction in here would collide
  with that item. **Everything that does not depend on the ruling is already done**: the Reviewer's six findings are
  dispositioned (the ledger's stale mechanism description, its unbound gate counts and the repair row's over-broad "no
  `loop/` file changed" are corrected; the `data-tier-option` namespacing cost and the recurring "a count without a
  tree label" signal are backlog rows in `loop/TODO.md`), and the Compound Gate's mandatory scan wrote three new
  reusable signals to the Candidate Inbox (nothing promoted, nothing deleted, nothing truncated — the Active Lessons
  section is byte-identical at 23873 B) and marked one 2026-10-21 inbox candidate partly falsified. The next actor
  after the ruling is the incremental Reviewer over that learning write, then this unit's Goal Gate. Behind it, in
  order: **011.3** (the landing ghost) and **011.4** (the user-controlled, persisted row order) — the human's
  2026-10-24 request, whose Contract Gate still has two decisions open — and then Direction 2's T1. No push, no deploy.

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

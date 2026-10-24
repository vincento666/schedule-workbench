# Current Loop

project: schedule-workbench
mode: Open Loop
shape: Goal
readiness_level: L1
contract: specs/verification-hygiene/spec.md
contract_anchor: Accepted Scope
current_unit: VH.2
state: UNIT_VH_2_BUILDER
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
goal_gate: **VH.1 is SATISFIED — the unit's first unit closed at its Goal Gate on 2026-10-24, and the
  unit continues with VH.2.** The verification-hygiene contract was ACCEPTED as drafted on 2026-10-24
  (questionnaire `ask_de73b64763a43d627f9fa7ae`); its Objective Acceptance block (16 items) was not
  edited, narrowed or reordered at acceptance, and its md5 is `a52af65cd42023ae2dd4e50a1e0c20d5`.
  **The evidence chain.** Builder `e48218c` — four e2e pins, each proven RED by a recorded, reverted
  mutation, plus the truth layer's date-level SPAN wording through the archive route, plus the Active
  Lessons prune rule at `f10c196` (the contract's VH.1.6). The independent Checker's round 1 returned
  **SATISFIED_CANDIDATE** (0 Major in the candidate's own surface + 6 Minor, all dispositioned). The human
  ratified a **post-acceptance RULING** on VH.1.2's unsatisfiable phrase
  (`ask_204c2a21d344ac8bff3b0b48`), which relaxed nothing. The Reviewer's trust audit returned **PASS WITH
  FINDINGS** (0 Major + 6 Minor) and repair round 1 `585bcfc` closed its two actionable findings. The first
  incremental Reviewer returned **PASS** (risk medium, 3 medium + 3 low) and repair round 2 `98ba0c6`
  closed a reproducible FALSE GREEN and a compared field set that missed every write's `version`/`updatedAt`
  bump. The second incremental Reviewer returned **PASS** (risk medium, 1 medium + 5 low) and repair round 3
  `fbe39cd` closed the prototype-chain guard and documented the request-log assertion's coupling. The third
  incremental Reviewer returned **PASS** (risk medium, 2 medium + 3 low), all dispositioned at `330b5a6`. The
  Compound Gate's mandatory scan found **eight reusable signals**; all eight went to the Candidate Inbox
  with **nothing deleted, nothing promoted and nothing truncated**, and the incremental Reviewer over that
  write returned **PASS WITH FINDINGS** (risk low, 1 medium + 6 low), all dispositioned at `51c6520`.
  **The disclosed limit, and why it does not block.** The Active Lessons section measures 23873 B against
  the harness's 24000 B cap (23871 characters by the house's own C-locale comparison, 23726 under
  `LC_ALL=en_US.UTF-8`, 23872 B printed) — 127 B of headroom — so it cannot take a new lesson under any
  convention; the eight new lessons therefore live in the Candidate Inbox, which the context pack does not
  include and which therefore cannot truncate. **The contract itself defers this**: acceptance item 6
  requires the prune RULE to exist and **no Active Lesson to be deleted** (both true — the section is
  byte-identical), and acceptance item 15 puts "the Active Lessons' first application of the prune rule"
  OUT of this unit. The first prune and the promotion of the eight lessons remain the human's pending
  decisions (questionnaires `ask_0cf2219e510c16902e0d8366` and `ask_3ea47816607f3c8ba4616231`, re-surfaced
  on 2026-10-24 with the measured scopes). **The unit's remaining work is VH.2**, and its write surface is
  open: `status: contracted`, and the `review_fingerprint` is CLEARED so the guard allows product-source
  writes again.
next: **VH.2 is OPEN — the next actor is VH.2's Builder.** VH.1 closed SATISFIED at its Goal Gate on
  2026-10-24 (see `goal_gate`). **VH.2's scope is exactly the contract's VH.2 and VH.2b sections** — four
  bounded fixes, each with a RED before it, plus the controlled-revert question settled by REPRODUCTION:
  (VH.2.1) the settings surface gives each field its own error element, so a successful commit of one
  field does not clear the other field's visible error; (VH.2.2) the a11y gate scans the EMPTY timeline and
  the serious `scrollable-region-focusable` violation is gone while the populated scan stays green;
  (VH.2.3) the tier control answers the FIRST click after a dnd-kit drag ends; (VH.2.4) the unchecked
  `Object.entries` downcast is gone and the lookup is type-safe; (VH.2b) the controlled-revert path is
  reproduced and fixed, or refuted with recorded evidence. **Every behavior VH.2 changes is carried in
  `openspec/specs/` through exactly ONE archived change proposal** — the house's archive route, revert the
  truth file first — and no truth scenario may be weakened or deleted. **The facts the Orchestrator re-read
  in the source before dispatching the Builder**: the settings popover holds ONE `error` state and renders
  ONE `role="alert"` paragraph for both fields; `WEEK_START_OPTIONS` is `Object.entries(...)` cast to
  `[WeekStart, string][]` without a check, while `WeekStart` is `"monday" | "sunday"`; the timeline axe scan
  seeds a `time_block` before scanning, so it only ever scans a POPULATED timeline; the tier buttons bind
  `onClick` and nothing handles dnd-kit's post-drag click suppression; and `adapter.updateWeekStart` awaits
  an UNGUARDED `fetch`, so a transport failure rejects past the popover's `void` call — leaving `setError`
  unrun, no re-render, and the CONTROLLED `<select>` showing the user's un-committed value — while a SECOND
  consecutive identical refusal calls `setError` with the same string and React's `useState` eager bailout
  skips the re-render, with the same visible consequence. Those are two candidate reproductions; the Builder
  must prove or refute them, not assume them. **Discipline**: RED first and an OBSERVABLE RED (a compile
  error or a timeout is not evidence), each pin mutation-proven and reverted byte-identically, `tdd` invoked
  for every behavior change, one archived truth proposal, the ledger row written with exactly four pipe
  characters and no fingerprint, and the full gate set green on the final tree — with **3210 = PID 53795
  untouched** and **3211 free before and after every Playwright run**. No push, no deploy.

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

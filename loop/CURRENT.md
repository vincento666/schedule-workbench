# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/012-team-dimension-model/spec.md
contract_anchor: Unit 012.1 — the team dimension, modelled but not enforced
current_unit: 012.1
state: UNIT_012_1_CLOSED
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
# The machine-readable verdicts for the closed unit 012.1, so the push gate can read them.
checker: ALL GREEN / SATISFIED_CANDIDATE (round 3, 2026-12-12; risk Minor; 0 Blocker / 0 Major / 2 Minor / 1 Informational)
reviewer: PASS (2026-12-12; risk medium; GOAL_TRUST PASS; review context standard; independent-lenses-unavailable; 7 low findings, no blocker)
# The reviewed surface's fingerprint. Written LAST, because `review_fingerprint` is stripped from the
# fingerprint's own byte stream — writing it cannot change the value it records. While it is present the
# house's write guard FREEZES product-source writes (`loop/hooks/pretool.sh`), which is the correct state
# for a unit that waits at a human gate: any product write now means a new round, and the documented way
# to open one is to clear `checker`, `reviewer` and this field first.
# It records the CLOSING TREE's fingerprint — the working tree as it stood when the closing rounds
# audited it. The other line's UNTRACKED `docs/prd/*` was inside the fingerprint's path stream at
# that moment, so the value is NOT reproducible from the commit alone: a reader who drops those
# untracked files computes a different one.
review_fingerprint: baf764fb707ea71bc348fd4cb479660a975b5b5371a1b535e9eba4d07e39b465
verifier: loop/VERIFIERS.md
verifier_anchor: 012-team-dimension-model
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: (1) The workspace carries an OPTIONAL `members[]` (each member: `id`, `name`, `role` in `admin` / `member` / `guest`, and an optional `agent` flag); the field's ABSENCE means the team dimension is off; `schemaVersion` stays 1 and no migration exists. (2) The item carries an OPTIONAL `assigneeId`; an item WITHOUT one renders byte-identically in every existing view (the matrix, the calendar, the table, the timeline, the week agenda, the month grid). (3) The four default stages (待办 / 进行中 / 待评审 / 完成) are seeded ONCE and the seed is IDEMPOTENT — a second seed adds no duplicate stage and overwrites no stage the human renamed, recoloured, reordered or deleted. (4) The team dimension turns on ONLY through ONE explicit action on the EXISTING settings surface, which writes the first member and the four default stages in one pass; opening a workspace that never turned it on writes NOTHING. (5) A member id is unique within its workspace, and an item's `assigneeId` must reference a member that EXISTS — a dangling reference is rejected and the write does not land. (6) The team dimension is removable: removing the last member leaves no `members` field, and the seeded stages are left alone (a stage is removed with the existing `deleteStage`). (7) NOTHING is enforced: `role` and `agent` are STORED and never CONSULTED — no login, no session, no auth middleware, no cross-device sync, and no behaviour depends on a role; “project-level visibility” (Jira-style project+issue two-layer permissions) is out of scope. (8) The truth layer carries it in ONE spec source (the existing `workspace-settings` capability) through EXACTLY ONE archived change proposal, with no scenario weakened or deleted. (9) Every claim is pinned (an e2e pin, or a core unit test where the claim is service-level) and proven red by a recorded, reverted mutation that fails AT THE ASSERTION.

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: unit 012.1 only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 021e4a1
merge_target: main
frozen_scope: unit 012.1 ONLY — the team dimension, modelled but not enforced. IN: the e2e pin(s) and the core unit test(s) the team's model needs; the product source the model needs (`packages/core/src/domain/workspace.ts`'s optional `members[]` with its member type and role enum, `packages/core/src/domain/item.ts`'s optional `assigneeId` with its input-schema entry, the workspace write path's handling of the member array, the item route's carry-forward of `assigneeId` on every other write (the 011.4 `timelineRank` precedent — without it every item edit would strip the field), the service layer's member-uniqueness and assignee-referential rules, the idempotent default-stage seed, and the ONE explicit action on the EXISTING settings surface that turns the dimension on), plus EXACTLY ONE archived change proposal carrying the team dimension into `openspec/specs/workspace-settings/` and the ledger rows for this unit. NOT in this unit: the board view and its swimlanes (T2), the CLI / skill, the Agent identity and the first AI workflow (T3), the capability-items and self-assessments model and the metrics (T4), any permission enforcement, login, session, auth middleware or cross-device sync, any `schemaVersion` bump or migration, any change to an existing field's meaning or to how an item without an `assigneeId` renders, any new stage-ordering mechanism, any new view or dependency, anything from `docs/prd/` (another line's untracked directory — read-only, never modified, staged or committed), and any push or deploy of any kind.

evidence_location: specs/012-team-dimension-model/tasks.md
goal_gate: **Unit 012.1's Goal Gate is SATISFIED (2026-12-12) — all nine objective acceptance items are PROVED on the closing tree; the human's WAIVED delete-all path stays WAIVED, NOT MET, and the contract's acceptance text is byte-unchanged.**
  **The candidate.** The working tree over base `021e4a1` (branch `main`, one worktree, no remote, nothing pushed): the Builder's round 2 delivered the pins, the product source, EXACTLY ONE archived change proposal (`workspace-settings-team-dimension`) and the unit's ledger row.
  **The Checker's evidence.** Round 1 ran EVERY gate itself and all were GREEN: root suite **35 files / 234 tests**, three typechecks, the focused spec **11 passed**, `a11y.spec.ts` **13 passed**, the FULL Playwright suite **334 passed** run ALONE, `build:gate`, `openspec validate --specs` **4/4**, distDir restored, the 002 baseline byte-identical. The handoff fingerprint MATCHED. The seven "restored byte-identically" md5s all MATCHED. The contrast pair was re-measured independently (`.popover-primary` white on `#6ea8ff` = **2.412:1**; `.popover-team-enable` `#1d1d1f` on `#6ea8ff` = **6.979:1**). M8 and M9 were reproduced out of tree, plus a week-agenda variant. Verdict **FAILED / REPAIRABLE_FAILURE**, risk **Major**, **0 Blocker / 3 Major / 4 Minor / 3 Informational** — **no gate failed and no acceptance item substantively failed; the failure is in the TRUTHFULNESS OF THE EVIDENCE RECORD and the FALSIFIABLE RANGE OF THE PINS.**
  **The three Majors.** **F1** — the pins' stated reason for reaching the new exports through a dynamic LOOKUP ("a static import of a missing export fails at collection") is FALSE: against the real `@schedule-workbench/core` and the real vitest config a static import collects normally and reds AT THE ASSERTION, so the lookup is unnecessary, and its real cost is that `as unknown as Record<string, unknown>` blinds `pnpm run typecheck` to drift between the pins' declared signatures and the real exports. **F2** — the surface pins' header and the ledger both CLAIM an assertion that the server's `today` agrees with the frozen browser clock before any surface is read; the actual assertion is `workspace.version === 1`, `/api/state` returns `today` and the repository already has the precedent, so a drift would fail at a LOCATOR TIMEOUT rather than at an assertion. **F3** — the negative scan's `role-read` / `agent-read` rules match `/\.role\b/` and `/\.agent\b/`, which lets a DESTRUCTURING read through entirely; the Builder changed `addMember` to destructure in order to satisfy the scan and called the form "stricter", which is the opposite in the destructuring direction, and T3 (the Agent identity) is exactly where `const { agent } = member` would appear.
  **The Minors.** **F4** the scan's `PRODUCT_ROOTS` omits the repository's third detected source root `src/` (`src/cli/main.ts` is a real product surface writing through the same `putItem` funnel), so item 1's "anywhere in the repository" and item 7's "anywhere in the app" are not falsifiable there; **F5** the six surface pins are five independent surfaces (the calendar and the month grid are the same `月日历` DOM, differing only in locator), so the ledger's "the six pins discriminate per surface" over-generalizes from M9 — coverage is substantively established (the Checker proved the week-agenda path discriminates), only the wording and the count are wrong; **F6** "the seeded stages are left alone" compares stage IDS only, so a `removeMember` that renamed or recoloured a stage would still pass; **F7** `FIX-a11y-contrast.txt` was named as the preserved original failure but contains only the POST-fix pass log, so the original failure survives as prose only.
  **Why CONTINUE and not SATISFIED.** The house does not narrow a claim to make a unit pass, and these three Majors are claims the record makes that the tree does not support. Each is repairable WITHOUT weakening anything: switch the pins to static imports and re-prove the RED against the final pin file, add the server-`today` agreement assertion and prove it is not vacuous, and make the scan catch a destructuring consult (proven by a recorded mutation). **The contract's acceptance text stays byte-unchanged and the human's WAIVED delete-all path stays WAIVED, NOT MET** — the Checker confirmed that both item-3 pins carry an explicit NOT-COVERED note, that the ledger lists the path in its disclosed gaps, and that the waiver's "what still holds" three clauses are each pinned.
  **The limits of that first decision.** `max_attempts: 3 per failing behavior` — that dispatch was repair round 1; nothing is waived beyond the human's own ruling and no criterion is narrowed.
  **Round 2 (2026-12-12) — ALL GREEN / SATISFIED_CANDIDATE, risk Minor, 0 Blocker / 0 Major / 3 Minor / 2 Informational.** The Checker re-ran every gate itself: root suite **35 files / 235 tests**, three typechecks, focused **11 passed**, `a11y.spec.ts` **13 passed**, the FULL Playwright suite **334 passed** alone, `build:gate`, `openspec validate --specs` 4/4, distDir restored, 002 baseline byte-identical; fingerprint MATCHED. It confirmed **F1, F3, F4, F5, F6 and F7 are genuinely closed** (M13 and M15 reproduced out of tree against the real scan and the real pins), that the RED re-proof corresponds to the **FINAL** pin files (the recorded assertion line numbers match the current files one by one), that the contract's acceptance text is byte-unchanged, that the truth file was NOT re-archived (md5 `4c5ebe967636be0de253d51b1c8bbd0a`), that the archive count is exactly one, and that all nine acceptance items hold on the measured tree — item 3's two pins still carry their explicit `NOT COVERED — the post-acceptance waiver of 2026-12-10` note.
  **Why CONTINUE again.** Three Minors remain and one of them is a claim the Checker's own experiment FALSIFIED. **N2** — the F2 repair's wording *"asserted BEFORE any surface is looked at"* is false: `expect(state.today)` is written AFTER the surface navigation helper, so a server day one day LATER turns five of the six surface pins into 30-second **locator timeouts** (the matrix pin still reds at the assertion); the Checker verified out of tree that moving the assertion ahead of the navigation makes all six red at the assertion in ~80 ms each. The house does not accept a locator timeout as evidence, so the pin's failure mode under a later drift is repaired rather than explained away. **N1** — the scan's allow-list is by SYMBOL, so any binding merely NAMED `memberInput` reads `.role` / `.agent` for free (reproduced against the real scan); `memberInput` is now a product symbol and T3 is the unit that will read `agent`. **N3** — the durable ledger row still omits the disclosure that the manifest pin measures the e2e sandbox root and not the human's UAT workspace. **N4** (Informational) — the row says `M16` where the evidence on disk is `R-M16`.
  **Round 3 (2026-12-12, narrow) — ALL GREEN / SATISFIED_CANDIDATE, risk Minor, 0 Blocker / 0 Major / 2 Minor / 1 Informational.** The Checker re-ran every gate itself (root **35 files / 236 tests**, three typechecks, focused **11 passed**, the FULL Playwright suite **334 passed** alone, `build:gate`, `openspec validate --specs` 4/4, distDir restored, 002 baseline byte-identical) and verified **N2 by code, not by wording**: all six surface pins now take the snapshot and assert the server's `today` BEFORE the navigation, and its own out-of-tree M18 turned a server day one day LATER into **six reds AT THE ASSERTION** (58–88 ms, zero locator timeouts) — the direct before/after counterpart of its round-2 measurement (five 30-second timeouts). **N1 is CLOSED, not merely disclosed**: it hit the REAL scan and the REAL boundary pin out of tree, and M19 (dot form), M19b (destructuring form) and a second `addMember` declaration each red at an assertion; the span can only UNDER-estimate the function body, so it can never swallow a read outside it. It confirmed the RED re-proof corresponds to the FINAL pins again, the contract's acceptance text is byte-unchanged, the truth file was NOT re-archived (md5 `4c5ebe967636be0de253d51b1c8bbd0a`), exactly ONE archived proposal exists, and the Builder's self-correction of its round-1 carry-forward log (a filtered single-test run that hid a second red; `R2-M7` shows both).
  **The Reviewer's trust audit — PASS, risk medium, GOAL_TRUST PASS, review context standard, `independent-lenses-unavailable` (the security, test-adequacy and maintainability lenses run sequentially in one unified pass), seven low findings and no blocker.** It independently verified the core's REPLACE semantics and that the item route's `assigneeId` carry-forward is load-bearing, that the referential rule runs inside `putItem` before the write and the route maps a ZodError to 400, that the turn-on writes once (version +1), that `schemaVersion` stays 1 with no migration anywhere in the repository, that exactly one archived proposal exists, that the product diff touches no item-rendering path, and that nothing in the product consults `role` or `agent` (its own grep over all three source roots). It reproduced R3-N1's span truncation itself and measured the orphaning path itself. **It did NOT re-run the full Checker suite** (that is not its role): the gate numbers above are read from the Checker's round-3 logs.
  **What the closing write changed, and why nothing in the tree changed.** The Reviewer's two non-blocker items are RECORD corrections and were made in the ledger: the meta-sentence claiming that no copy of the old wording survives is replaced by a true statement (the pin header and gap (5) now describe the assertion as PRECEDING the surface lookup, which IS true of the final pins), and R3-N1 is added as disclosed gap (12). Its five follow-ups are DISCLOSED rather than repaired: the one-way referential rule (gap 13, carried to T3), the uncalled and unpinned `setMembers` export (gap 14), the changed 400 error text (gap 15), the span docstring that disagrees with its code (gap 16) and the fourth `.popover-primary` call site (gap 8). **No product source and no pin changed in the closing write**, so no new RED proof and no additional repair round was required.
  **The limits.** `max_attempts: 3 per failing behavior` was never reached — two repair rounds were used. Nothing is waived beyond the human's own ruling of 2026-12-10, and no criterion was narrowed to make the unit pass. The unit's durable record is the ledger rows 「012.1 the team dimension, modelled but not enforced — the unit's candidate (REPAIR ROUND 2)」 and 「012.1 … — the unit's Goal Gate」 plus the closing commit's message.


next: **Unit 012.1 — the team dimension, modelled but not enforced — is CLOSED at the Goal Gate, COMMITTED on
  `main`, and post-commit VERIFIED (2026-12-12).** Its nine objective acceptance items, its RED/TDD plan,
  its non-goals, its deferred list and the human's three Contract Gate decisions (DECIDED-1 to DECIDED-3,
  `ask_5d273e486152c3adcc71ae49`) are in `specs/012-team-dimension-model/spec.md`; the whole chain is
  recorded in this file's `goal_gate` field and in the ledger rows 「012.1 the team dimension, modelled
  but not enforced — the unit's candidate (REPAIR ROUND 2)」 and 「012.1 … — the unit's Goal Gate」. **Next
  bounded action:** propose the **T2 contract** (the board view and its swimlanes) and take it to the
  human's Contract Gate — no unit is opened until the human accepts a contract. The disclosed gaps (1) to
  (16) stay disclosed; the human's WAIVED delete-all path stays WAIVED, NOT MET; the contract's acceptance
  text is byte-unchanged. **3210 只观测** (never start, stop or restart it); **3211 must be free before and
  after every Playwright run, and the e2e gates run SERIALLY** — a concurrent e2e run in this worktree
  rebuilds the shared `.next-e2e` and the victim fails in bulk with `ECONNREFUSED ::1:3211`, which reads
  like a mass product defect. No push, no deploy.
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

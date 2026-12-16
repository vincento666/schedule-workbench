# Loop pointer history

The pre-refactor pointer, verbatim, as it stood at base `4ea11d1` (2026-12-12). `loop/CURRENT.md` now
carries the machine fields and the next action; the narrative that left it is here, and so is the
pre-refactor `loop/STATE.md`. Nothing in this file is read by a Loop.

## `loop/CURRENT.md` at base `4ea11d1` (verbatim)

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

## `loop/STATE.md` at base `4ea11d1` (verbatim)

# Loop Recovery Snapshot

## Current Checkpoint
- **Objective/contract:** unit **012.1 — the team dimension, modelled but not enforced** (contracted 2026-11-20 in
  `specs/012-team-dimension-model/spec.md`, `status: accepted`, `accepted_on: 2026-11-20`). The unit is
  **CLOSED at the Goal Gate (SATISFIED 2026-12-12)** and its candidate is on the working tree over base
  `021e4a1`, **not yet committed** (`state: UNIT_012_1_CLOSED`). **Unit 011.4 is CLOSED** (SATISFIED
  2026-11-20, committed as `021e4a1`) and 011.3 is CLOSED (SATISFIED 2026-11-18, committed as `97ffa4b`);
  the verification-hygiene unit remains CLOSED. Machine status, verdicts, fingerprint and the next action
  live in `loop/CURRENT.md`, which wins over this checkpoint.
- **Direction 2's shape is the human's ruling of 2026-10-24** (recorded in `loop/TODO.md`): the
  team-project-workbench PRD is Direction 2's product intent, T1 to T4 materialize as `specs/012-*` to
  `specs/015-*`, and the PRD FILE stays exactly where it is — another line's untracked `docs/prd/`
  directory, READ-ONLY, never modified, staged or committed, with this line correcting nothing in it.
  012 is T1; **T2 (the board view), T3 (the CLI / Agent identity) and T4 (metrics) are NOT opened by this
  unit**.
- **012.1's contract — nine objective acceptance items, all PROVED on the closing tree.** (1) the optional
  `members[]` with `schemaVersion` still 1 and no migration; (2) the optional `assigneeId`, an item without
  one rendering byte-identically in every existing view; (3) the four default stages seeded once and
  idempotently; (4) the one explicit turn-on action writing the first member and the four stages in one
  pass, and opening a workspace that never turned it on writing NOTHING; (5) member-id uniqueness and the
  dangling-`assigneeId` rejection that does not land the write; (6) removing the last member leaves no
  `members` field and leaves the seeded stages alone; (7) NOTHING enforced — `role` and `agent` stored and
  never consulted; (8) ONE spec source through EXACTLY ONE archived change proposal; (9) every claim
  pinned and proven red by a recorded, reverted mutation.
- **The human's rulings that bind this unit.** The three Contract Gate decisions of 2026-11-20
  (`ask_5d273e486152c3adcc71ae49`: DECIDED-1 the turn-on writes the first member, name typed by the human
  with default 我, and the four stages in one pass; DECIDED-2 `admin` / `member` / `guest` stored and never
  consulted, project-level visibility out of scope; DECIDED-3 no stage-list versioning now — concurrent-Agent
  idempotency belongs to T3). **And the post-acceptance waiver of 2026-12-10**: the path where the human
  deletes ALL FOUR default stages, turns the dimension off and turns it on again is **WAIVED, NOT MET** —
  it is not "item 3 is met", the contract's acceptance text is byte-unchanged, and no pin claims it.
- **The chain that closed it.** Builder round 2 built the candidate → **Checker round 1 FAILED /
  REPAIRABLE_FAILURE** (every gate green; 3 Major + 4 Minor, all in the truthfulness of the evidence record
  and the pins' falsifiable range) → Goal Gate CONTINUE → Builder repair round 1 closed F1–F7 → **Checker
  round 2 ALL GREEN / SATISFIED_CANDIDATE** (risk Minor) → Goal Gate CONTINUE again → Builder repair round 2
  closed N1–N4 → **Checker round 3 (narrow) ALL GREEN / SATISFIED_CANDIDATE** (risk Minor; 0/0/2/1) →
  **Reviewer trust audit PASS** (risk medium; GOAL_TRUST PASS; seven low findings, no blocker) → **Goal Gate
  SATISFIED**. Two repair rounds were used; `max_attempts: 3 per failing behavior` was never reached.
- **What the closing write changed.** The ledger row (the Reviewer's two non-blocker record corrections plus
  five disclosed follow-ups, gaps 12 to 16), the Goal Gate row, `loop/CURRENT.md`, this checkpoint,
  `loop/VERIFIERS.md` and the learning artifacts. **No product source and no pin changed**, so no new RED
  proof was required.
- **Environment discipline.** **3210 is the human's UAT dev server: OBSERVE ONLY** — never start, stop or
  restart it; record whether a listener exists and whether PID 53795 exists. **3211 must be free before
  and after every Playwright run**, and the e2e gates run **SERIALLY**: two concurrent e2e runs in this
  worktree share the `.next-e2e` distDir and the fixed e2e port, so one run's rebuild replaces the
  chunks the other is serving and the victim fails in bulk with `ECONNREFUSED ::1:3211` — which reads
  like a mass product defect. Run e2e gates ALONE, and never judge a verdict on a run that overlapped
  another.
- **Evidence location:** `specs/012-team-dimension-model/tasks.md` — the Contract Gate row, the waiver row,
  the candidate row and the Goal Gate row. The rows for 011 are in 011's own ledger and are NOT rewritten.
- **Next bounded action:** run the house's **incremental Reviewer** over this closing write, then **commit**
  on `main` and run the post-commit verification (the full Playwright suite alone, the root suite, the three
  typechecks, `build:gate`, `openspec validate --specs`, the two Objective Acceptance md5s, and
  `git diff --exit-code` on the committed tree). No push, no deploy.

Replace this checkpoint rather than appending a progress log.

## `loop/CURRENT.md` at the main line's unit 013.1 — the text the budgets forced out (verbatim)

The main line's pointer for unit 013.1 carries three fields and two comment blocks that the refactor's
budgets do not allow: `success_predicate` (2036 B against 600 B), `next` (1214 B against 1200 B) and the
comment lines (1142 B against 600 B). Their text is preserved here verbatim; `loop/CURRENT.md` carries the
short pointers instead.

### the `status` comment block (verbatim)

# `status` is the field the write guard reads (`loop/hooks/pretool.sh`,
# require_open_write_surface). Its allow-list is
# contracted|active|implementing|closed-loop|repairing
# (`loop/hooks/pretool.sh:293-296`), so anything else blocks every product-source
# write. The human ACCEPTED 013's contract on 2026-12-12, so the surface is open
# for this contract's units. `state` is this pointer's progress vocabulary and
# answers a different question: 012.1 is closed and committed; 013.1 is built,
# independently verified and CLOSING — its Goal Gate has run and the unit is not
# yet committed.

### the `checker` / `reviewer` / `review_fingerprint` comment block (verbatim)

# `checker`, `reviewer` and `review_fingerprint` are ABSENT on purpose. They
# carried unit 012.1's closure, and the guard BLOCKS a product write while a
# stale 64-hex `review_fingerprint` is present (`loop/hooks/pretool.sh:302`), so
# every unit transition must clear all three. They return only when 013.1 has a
# verdict and a reviewed surface. 012.1's Goal Gate record is durable in
# `specs/012-team-dimension-model/tasks.md` (the row 「012.1 … — the unit's Goal
# Gate」) and in the closing commit `4ea11d1`; it is not repeated here.

### the `success_predicate` field (verbatim)

success_predicate: (1) 看板 is a tab in the EXISTING 视图切换 tablist; with it selected the matrix, calendar and table DOM are all ABSENT, the selection survives a reload through the existing `sw.view` key, every existing pin stays green and the locked 002 PNGs stay byte-identical. (2) Columns are the workspace's EXISTING `stages` in the workspace's order; adding, deleting, renaming, recolouring or reordering a stage through the EXISTING stage surface changes the columns, and the board adds no second stage list and no ordering mechanism. (3) Swimlanes are the workspace's `members`; a workspace with none degrades to 任务类型 / 项目 lanes; an item with no assignee has its own lane; and the board NEVER hides an item — an item with no `stageId` and an item whose `stageId` names a stage that no longer exists are both visible. (4) A card shows 标题 / 阶段 / 负责人 / 截止日 / 估算-实际 from the canonical record, and an absent value renders as 「无」. (5) A column header shows that column's count; there is no limit and no emphasis in this unit, no filtering, and NOTHING depends on a member's `role` or `agent` — the product consults neither in any of the four NAMED read forms 012.1's scan covers (dot, bracket, destructuring, destructuring parameter), and no dynamic-key lookup can reach a member's `role` or `agent` either. (6) A workspace with no stages shows a Chinese empty state, opening or switching to the board writes NO file and bumps NO version, and a narrow viewport stays readable and operable. (7) The board's captures live under `specs/013-board-view/screenshots/` through this unit's own capture path; the locked 002 PNGs are neither re-captured nor modified. (8) `openspec/specs/board-view/` is created through EXACTLY ONE archived change proposal; no existing capability file is touched and no existing scenario is weakened or deleted; `openspec validate --specs` is green. (9) Every claim is pinned and proven red by a recorded, reverted mutation that fails AT THE ASSERTION.

### the `next` field (verbatim)

next: **Unit 013.1 is CLOSING and NOT yet committed.** The first incremental review over this closure's record writes returned **BLOCK** (one Major: this pointer's `goal_gate` / `next` still listed the narrow Checker round and the trust audit as owed, and the ledger's closure row claimed all four of the Reviewer's Minors were closed when that one was not). Those lines are corrected here and in the ledger's 「013.1 — the incremental review of the closure writes」 row, and are re-reviewed over the changed lines alone. **Next bounded action:** that re-review; then write `checker` / `reviewer` / `review_fingerprint`; then the local commit (no push, no deploy) and the post-commit re-measurement on the committed tree. Unit 013.2 (the move plus the `wipLimit` field) opens only after 013.1 closes. **3210 只观测** (never start, stop or restart it); **3211 must be free before and after every Playwright run, and the e2e gates run SERIALLY** — a concurrent e2e run in this worktree rebuilds the shared `.next-e2e` and the victim fails in bulk with `ECONNREFUSED ::1:3211`, which reads like a mass product defect; while a Builder is running the Orchestrator runs no Playwright at all. No push, no deploy.

## `loop/STATE.md` at the main line's unit 013.1 (verbatim)

The main line's snapshot measures 8192 B against the 3000 B cap. Its text is preserved here verbatim;
`loop/STATE.md` carries the slimmed checkpoint.

# Loop Recovery Snapshot

## Current Checkpoint
- **Objective/contract:** unit **013.1 — the board view, read-only** (contract `specs/013-board-view/spec.md`,
  `status: accepted`, `accepted_on: 2026-12-12`; the human's Contract Gate was settled in ONE questionnaire
  round, `ask_afdbf4547030e4191695d635`). The unit is **BUILT and carries a Checker verdict and a Reviewer
  verdict; it is NOT yet committed.** Unit **012.1** is CLOSED (Goal Gate SATISFIED 2026-12-12) and COMMITTED
  as `4ea11d1`; 011.3, 011.4 and the verification-hygiene units remain CLOSED. Machine status, verdicts,
  fingerprint and the next action live in `loop/CURRENT.md`, which wins over this checkpoint.
- **Direction 2's shape is the human's ruling of 2026-10-24** (recorded in `loop/TODO.md`): the
  team-project-workbench PRD is Direction 2's product intent, T1 to T4 materialize as `specs/012-*` to
  `specs/015-*`, and the PRD FILE stays exactly where it is — another line's untracked `docs/prd/`
  directory, READ-ONLY, never modified, staged or committed, with this line correcting nothing in it.
  012 is T1 and is closed; **013 is T2 and is the contract now open**; T3 (the CLI / Agent identity) and
  T4 (metrics) are not opened.
- **The human's three rulings that bind 013** (2026-12-12, each taking the Orchestrator's recommendation):
  **DECIDED-1** the WIP limit is ONE optional `wipLimit` field on the stage — absent means no limit,
  `schemaVersion` stays 1, no migration; **DECIDED-2** the board gets its OWN visual baseline under
  `specs/013-board-view/screenshots/` and the locked 002 PNGs are never re-captured or modified;
  **DECIDED-3** T2 is TWO bounded units — 013.1 the read-only board, 013.2 the move plus the limit.
- **The human's three POST-ACCEPTANCE rulings** (2026-12-13, `ask_abbdd61f6cee09ea96bc0df6`, after Checker
  round 1 failed): **Ruling 1** acceptance item 7's 002 sub-clause's mutation proof is recorded as
  **WAIVED, not met** — the only mutation that would turn it red must modify the locked PNGs, which the
  contract forbids, so the impossibility is structural; nothing else is waived. **Ruling 2** acceptance
  item 5's parenthetical is CORRECTED to the four NAMED read forms plus a dynamic-key clause stated on its
  own footing — no criterion is narrowed. **Ruling 3** `actualMinutes: 0` keeps rendering 「0 分钟」; the
  difference from the table view stays a disclosed gap, not a defect to fix.
- **What 013.1 must prove** (nine acceptance items, each written so a pin can fail it): the board is a
  first-class tab with the other three views' DOM absent and the selection persisted, with every existing
  pin green and the 002 PNGs byte-identical; the columns are the workspace's existing stages in the
  workspace's order; the swimlanes are members with the PRD's degradation, and **the board never hides an
  item**; the card shows the five facts and renders an absent value as 「无」; the column header shows the
  count and NOTHING depends on `role` or `agent`; the empty state writes nothing and a narrow viewport stays
  usable; the baseline is the board's own; the truth layer carries it through EXACTLY ONE archived change
  proposal into a new `board-view` capability; and every claim is pinned and proven red by a recorded,
  reverted mutation that fails AT THE ASSERTION.
- **Measured facts the design must respect** are recorded in the contract's "Source Of Truth And
  Assumptions" section (measured on the tree at `4ea11d1`), not duplicated here: the item route is
  read-modify-write and carries every unmentioned field forward with `stageId` accepting a string or an
  explicit null; `addStage` with an explicit id that hits an EXISTING stage replaces the whole stage object,
  so a new stage field is silently dropped on that path; the workspace's global `collisionDetection`
  behaviour; the drag handlers' id-prefix dispatch; the default e2e workspace carrying no `stages` and no
  `members`; and the locked 002 baseline being two full-page PNGs from a separate capture config the
  default gate ignores.
- **Independently verified completion so far:** 012.1 (closed, `4ea11d1`) and, for 013.1: Builder round 0
  BUILT → **Checker round 1 FAILED / REPAIRABLE_FAILURE** (1 Blocker / 3 Major / 5 Minor / 4 Info) → the
  human's three rulings → Builder repair round 1 REPAIRED → **Checker round 2 ALL GREEN /
  SATISFIED_CANDIDATE** (0/0/2/2) → Builder repair round 2 re-anchored the 14 round-0 mutation proofs on
  the FINAL pin file → **Checker round 3 (narrow) ALL GREEN** (0/0/4/4; it re-ran the full Playwright suite
  itself) → **Reviewer trust audit PASS, risk MEDIUM** (0/0/4/3; it re-ran every applicable gate). The
  Reviewer's four Minors were record-lag items: three were closed in this closure's writes, and the
  fourth (`goal_gate` and `next` lagging the verdicts) was caught by the FIRST incremental review of the
  closure writes, which returned **BLOCK**; it is corrected and re-reviewed over the changed lines alone —
  see the ledger's 「013.1 — the incremental review of the closure writes」 row.
- **Remaining problems / risks / gates:**
  - The locked 002 PNGs stay byte-identical but become **non-reproducible** from the current app once the
    board tab exists. DECIDED-2 disclosed that residue; it is not hidden and no pin claims otherwise.
  - Acceptance item 7's 002 sub-clause's mutation proof stays **WAIVED, not met** (human-ruled). Its green
    rests on three independent facts: the standing `git diff --exit-code` gate on the 002 screenshots exits
    0, the two PNGs' mtime still predates this unit, and the 002 capture config and the board's capture
    config are separate files.
  - **Evidence durability was a real risk and is now mitigated:** the decisive mutation logs lived only in
    `/tmp`, which is volatile and carries no tamper-evidence. They are archived in-repo under
    `specs/013-board-view/evidence/`, byte-identical to their originals, and the per-mutation red table is
    inlined in the ledger row. The Reviewer's residual judgement stands: the archived copies are still
    unsigned, so tamper-evidence is not established — only internal consistency is.
  - **Active Lessons stands at 23756 B against the 24000 B cap on this tree — 244 B of headroom.** A prune
    is the human's order; the next Compound Gate must surface any overflow in the same turn and may never
    let it happen silently.
  - 012.1's disclosed gaps (1) to (16) stay disclosed. Gaps (2), (13) and (14) are explicitly T3's.
  - **Environment discipline.** **3210 is the human's UAT dev server: OBSERVE ONLY** — never start, stop or
    restart it; record whether a listener exists and whether PID 53795 exists. **3211 must be free before
    and after every Playwright run**, and the e2e gates run **SERIALLY**: two concurrent e2e runs in this
    worktree share the `.next-e2e` distDir and the fixed e2e port, so one run's rebuild replaces the chunks
    the other is serving and the victim fails in bulk with `ECONNREFUSED ::1:3211`, which reads like a mass
    product defect. While a Builder is running the Orchestrator runs no Playwright at all.
- **Evidence location:** `specs/013-board-view/tasks.md` — the 013.0 contract-acceptance row (which pins the
  accepted acceptance block by content: `b63b313bfa326fc7f4d743a07eee82e3`, 5032 bytes, read with
  `sed -n '/^## Objective Acceptance/,/^## RED\/TDD Plan/p' specs/013-board-view/spec.md`; after Ruling 2 it
  is `f5fc12c95301a5ecac86b35d601a2867`, 5100 bytes, and both values are recorded), the 013.0
  post-acceptance-rulings row, the 013.1 candidate row, and the repair-round rows. The archived mutation
  evidence is `specs/013-board-view/evidence/`. 012's rows are in 012's own ledger and are NOT rewritten.
- **Next bounded action:** the re-review of the changed lines after the first incremental review's BLOCK,
  then `checker` / `reviewer` / `review_fingerprint` into `loop/CURRENT.md`, then the local commit (no
  push, no deploy) and the post-commit re-measurement on the committed tree. Unit 013.2 opens only after
  013.1 closes.

Replace this checkpoint rather than appending a progress log.

## 2026-12-14 — loop/STATE.md at the slimming (verbatim)

`loop/STATE.md` was deleted on 2026-12-14; the harness keeps one pointer file (`loop/CURRENT.md`)
and one archive, and the snapshot's text is preserved here verbatim. One line of it does not hold
on the tree measured on 2026-12-14: `loop/check-loop.py` prints no warning at `74ca332`, and the
working-tree copy prints a `DeprecationWarning: invalid escape sequence \|` (not a `SyntaxWarning`),
so the copy below is left byte-identical rather than rewritten.

# Loop Recovery Snapshot

Regenerated 2026-12-14 from `loop/CURRENT.md` and 013.2's contract section and ledger; earlier snapshots are verbatim in `loop/CURRENT-HISTORY.md`. Replace this checkpoint rather than appending a log.

## Current Checkpoint
- **Objective/contract:** unit **013.2 — moving a card, and the WIP limit** (contract `specs/013-board-view/spec.md`, accepted 2026-12-12 in ONE questionnaire round, `ask_afdbf4547030e4191695d635`). It is **OPEN and UNBUILT**; unit 013.1 is CLOSED and committed as `14b0633` (no push, no deploy), re-measured green on that tree. `loop/CURRENT.md` wins over this checkpoint.
- **The human's rulings that bind 013:** DECIDED-1 the WIP limit is ONE optional `wipLimit` field on the stage; DECIDED-2 the board gets its OWN visual baseline and the locked 002 PNGs are never re-captured or modified; DECIDED-3 T2 is TWO bounded units. The three post-acceptance rulings of 2026-12-13 are in the ledger.
- **The human's rulings of 2026-12-14:** unit 013.2 opens; the two reserved items stay as written (the `## 013-board-view` verifier section repeats the Global gates table, and the 2026-12-13 archive entry measures a tree the refactor pruned); **no Active Lessons prune** — measured, ZERO lessons meet DECIDED-1, so 013.2's Compound Gate routes any lesson elsewhere and writes no Active block without asking.
- **Remaining problems / risks / gates:**
  - Active Lessons stand at 12 blocks and 21954 B of 22000; an Active write would need a human-ordered prune.
  - Item 7's 002 sub-clause's mutation proof stays **WAIVED, not met** (013.1's); the locked PNGs stay byte-identical but become non-reproducible once the board tab exists (DECIDED-2).
  - `loop/check-loop.py` raises a `SyntaxWarning` on every run including green ones; that file belongs to the closed harness unit and is NOT changed here.
  - **Environment discipline.** **3210 is the human's UAT dev server: OBSERVE ONLY**. **3211 must be free before and after every Playwright run**; the e2e gates run **SERIALLY**; while a Builder runs the Orchestrator runs no Playwright.
- **Evidence location:** `specs/013-board-view/tasks.md` and `specs/013-board-view/evidence/` (28 files, 013.1's).
- **Next bounded action:** dispatch the Builder for 013.2 round 1 — preflight, the `tdd` skill, the pins before the write, and the two mandatory mutations (one writing `assigneeId` and `timelineRank` alongside `stageId`, one making `addStage` drop the new stage field).

## 2026-12-14 — the text the CURRENT.md budgets forced out (verbatim)

`loop/CURRENT.md`'s budgets (800 B for `frozen_scope` and for `next`, 200 B for the comment lines,
3000 B for the file) forced three blocks of text out of the pointer. Each block is below verbatim;
the live file keeps a one-line pointer to this section.

### the `frozen_scope` field (verbatim)

frozen_scope: unit 013.2 ONLY — moving a card, and the WIP limit. IN: the e2e pins for this unit's eight acceptance items; the move through the EXISTING item route (`PUT /api/items/[id]`) writing ONLY `stageId`; a pointer gesture AND a keyboard equivalent whose landing is resolved against the LIVE DOM by ONE shared resolution driving both the preview and the drop, never from dnd-kit's `over`; column order changes through the EXISTING `moveStage`; ONE optional `wipLimit?: number` on the stage schema with `schemaVersion` still 1 and no migration, set and cleared by the EXISTING 阶段 surface, an absent field meaning "no limit" and rendering exactly as 013.1 rendered; over-limit emphasis; EXACTLY ONE archived change proposal adding this unit's requirements to the SAME `board-view` capability; and this unit's ledger rows. NOT in this unit: ANY second item-write path, new route or bypass of the `putItem` funnel; any ordering mechanism on the board; permissions, members, filters, search, archiving, bulk operations or a persisted card rank; a `schemaVersion` bump or a migration; any change to an existing view's rendering or to an existing field's meaning; anything from `docs/prd/` (another line's untracked directory — read-only, never modified, staged or committed); and any push or deploy of any kind.

### the `goal_gate` field (verbatim)

goal_gate: UNRESOLVED — unit 013.2 has no Goal Gate yet. Unit 013.1's Goal Gate (SATISFIED 2026-12-13; that unit is committed as `14b0633`) is durable in the 「013.1 — the unit's Goal Gate」 row of `specs/013-board-view/tasks.md` and is not restated here. Acceptance item 7's 002 sub-clause's mutation proof stays WAIVED, not met (the human's Ruling 1 of 2026-12-13) and belongs to 013.1, not to this unit.

### the `next` field (verbatim)

next: **Unit 013.1 is CLOSED and COMMITTED as `14b0633` (no push, no deploy) and re-measured green on that tree; unit 013.2 is now OPEN and unbuilt.** 013.2's scope, eight acceptance items and RED/TDD plan were accepted with 013's contract on 2026-12-12 (DECIDED-1 the ONE optional `wipLimit` field, DECIDED-2 the board's own baseline, DECIDED-3 two bounded units) and live in `specs/013-board-view/spec.md`. **Next bounded action:** dispatch the Builder for 013.2 round 1 — preflight, the `tdd` skill, the pins before the write, and the two mandatory mutations (one writing `assigneeId` and `timelineRank` alongside `stageId`, one making `addStage` drop the new stage field). **Human ruling 2026-12-14:** no prune — ZERO Active lessons meet DECIDED-1 (oldest `Last seen` 53 days), so the section stays at 21954 B of 22000 and 013.2's Compound Gate routes lessons to the rules table, `AGENTS.md`, an archive pointer or `NO-PROMOTION`, writing no Active block without asking. **3210 只观测**; **3211 free before and after every Playwright run, e2e SERIALLY**; while a Builder runs the Orchestrator runs no Playwright.

### the comment block (verbatim)

# `status` is the write guard's allow-list field (`loop/hooks/pretool.sh`).
# `state`: 013.1 is COMMITTED as `14b0633`; 013.2 is OPEN and unbuilt.
# The three verdict fields are cleared for the 013.2 transition: the guard
# freezes product writes while a verdict or a fingerprint stands.

## 2026-12-15 — the text before loop-align (verbatim)
The human instruction and the accepted contract are `specs/loop-align/spec.md`. Every file below is the complete file at `0ca8588`, before this round; no Loop reads this archive.

### `loop/CURRENT.md` at 0ca8588 (verbatim)

# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/013-board-view/spec.md
contract_anchor: Unit 013.2 — moving a card, and the WIP limit
current_unit: 013.2
state: UNIT_013_2_OPEN
# `status` is the write guard's allow-list field (`loop/hooks/pretool.sh`).
# Verdict fields cleared for 013.2: the guard freezes product writes while a
# verdict or a fingerprint stands.
status: active
verifier: loop/VERIFIERS.md
verifier_anchor: 013-board-view
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: the eight objective acceptance items of Unit 013.2 — `specs/013-board-view/spec.md` § Objective Acceptance → Unit 013.2 — acceptance is canonical

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: unit 013.2 only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 886dc1d
merge_target: main
frozen_scope: unit 013.2 ONLY — moving a card, and the WIP limit. IN: the move through the EXISTING item route (`PUT /api/items/[id]`) writing ONLY `stageId`; a pointer gesture AND a keyboard equivalent resolved against the LIVE DOM by ONE shared resolution, never from dnd-kit's `over`; ONE optional `wipLimit?: number` with `schemaVersion` still 1 and no migration. NOT in this unit: ANY second item-write path, new route or bypass of the `putItem` funnel; any ordering mechanism on the board; permissions, members, filters, search, archiving, bulk operations or a persisted card rank; any change to an existing view's rendering or to an existing field's meaning; anything from `docs/prd/`; any push or deploy. Full IN/NOT-IN list: `loop/CURRENT-HISTORY.md` § 2026-12-14.

evidence_location: specs/013-board-view/tasks.md
goal_gate: UNRESOLVED — unit 013.2 has no Goal Gate yet. Unit 013.1's Goal Gate (SATISFIED 2026-12-13; committed as `14b0633`) is durable in the 「013.1 — the unit's Goal Gate」 row of `specs/013-board-view/tasks.md`. Acceptance item 7's 002 sub-clause's mutation proof stays WAIVED, not met (the human's Ruling 1 of 2026-12-13) and belongs to 013.1.

next: **Unit 013.1 is CLOSED, COMMITTED as `14b0633` (no push, no deploy); 013.2 is OPEN, unbuilt.** Scope, acceptance, RED/TDD plan: `specs/013-board-view/spec.md`. **Next bounded action:** dispatch the Builder for 013.2 round 1 — preflight, the `tdd` skill, the pins before the write, and the two mandatory mutations (one writing `assigneeId` and `timelineRank` alongside `stageId`, one making `addStage` drop the new stage field). **Human ruling 2026-12-14:** no prune — ZERO Active lessons meet DECIDED-1, so the Compound Gate routes lessons to the rules table, `AGENTS.md`, an archive pointer or `NO-PROMOTION`; no Active block without asking. **3210 只观测**; **3211 free before and after every Playwright run, e2e SERIALLY**; while a Builder runs, the Orchestrator runs no Playwright.

## 2026-12-15 — unit 013.2 CLOSED at dc39d13 (before the loop-slim merge)
This is the state that the loop-slim merge found in `main`. The live `loop/CURRENT.md` is now the merged new-process pointer; this archive retains the old-process closure and the STATE checkpoint that the new process deletes.

### `loop/CURRENT.md` at dc39d13 (verbatim)

# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/013-board-view/spec.md
contract_anchor: Unit 013.2 — moving a card, and the WIP limit
current_unit: 013.2
state: UNIT_013_2_CLOSING
# `status` is the write guard's allow-list field (`loop/hooks/pretool.sh`).
# 013.2 is built, independently verified and CLOSING; its Goal Gate has run
# and the unit is not yet committed.
# `checker`/`reviewer`/`review_fingerprint` carry the closure and freeze product
# writes. The fingerprint is the surface the Reviewer audited; the closure
# records written after it changed no product source.
status: repairing
verifier: loop/VERIFIERS.md
verifier_anchor: 013-board-view
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: the eight objective acceptance items of Unit 013.2 — `specs/013-board-view/spec.md` § Objective Acceptance → Unit 013.2 — acceptance is canonical

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: unit 013.2 only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
checker: ALL GREEN
reviewer: PASS
review_fingerprint: a665e56aebb7a197ff9a97857845b592b1944d58c7a16d3c3c00328efe96cf34
branch: main
base: 886dc1d
merge_target: main
frozen_scope: unit 013.2 ONLY — moving a card, and the WIP limit. IN: the e2e pins for this unit's eight acceptance items; the move through the EXISTING item route (`PUT /api/items/[id]`) writing ONLY `stageId`; a pointer gesture AND a keyboard equivalent whose landing is resolved against the LIVE DOM by ONE shared resolution driving both the preview and the drop, never from dnd-kit's `over`; column order changes through the EXISTING `moveStage`; ONE optional `wipLimit?: number` on the stage schema with `schemaVersion` still 1 and no migration, set and cleared by the EXISTING 阶段 surface, an absent field meaning "no limit" and rendering exactly as 013.1 rendered; over-limit emphasis; EXACTLY ONE archived change proposal adding this unit's requirements to the SAME `board-view` capability; and this unit's ledger rows. NOT in this unit: ANY second item-write path, new route or bypass of the `putItem` funnel; any ordering mechanism on the board; permissions, members, filters, search, archiving, bulk operations or a persisted card rank; a `schemaVersion` bump or a migration; any change to an existing view's rendering or to an existing field's meaning; anything from `docs/prd/` (another line's untracked directory — read-only, never modified, staged or committed); and any push or deploy of any kind.

evidence_location: specs/013-board-view/tasks.md
goal_gate: **SATISFIED 2026-12-15 for unit 013.2** — Checker round 3 ALL GREEN / SATISFIED_CANDIDATE and Reviewer round 2 PASS (MEDIUM risk, Goal trust PASS); the Compound Gate promoted no new lesson (the host-hook gap is already deferred in `loop/TODO.md`). Acceptance items 1–8 are MET; the final-pin mutation evidence is `specs/013-board-view/evidence/0132-final-mutations/`. Limits: host-hook registration deferred; the 013.1 board baseline is non-reproducible under DECIDED-2; minor follow-ups are in the Reviewer row. Durable: the Goal Gate row in `specs/013-board-view/tasks.md`.

next: **013.2 is CLOSING and NOT yet committed; its Goal Gate is SATISFIED.** Next: local closing commit, post-commit check, then merge `hygiene/loop-slim` into `main` with this closure preserved in the merged CURRENT and the old STATE archived. No push or deploy. **3210 is observe-only; 3211 free before and after every Playwright run; e2e serial.**

### `loop/STATE.md` at dc39d13 (verbatim)

# Loop Recovery Snapshot

Regenerated 2026-12-15 from `loop/CURRENT.md` and 013.2's contract and ledger; earlier snapshots are
verbatim in `loop/CURRENT-HISTORY.md`. Replace this checkpoint rather than appending a log.

## Current Checkpoint

- **Objective/contract:** unit **013.2 — moving a card, and the WIP limit** (contract
  `specs/013-board-view/spec.md`, accepted 2026-12-12, `ask_afdbf4547030e4191695d635`). It is
  **BUILT, Checker round 3 ALL GREEN / SATISFIED_CANDIDATE, Reviewer round 2 PASS (MEDIUM risk,
  Goal trust PASS) and Goal Gate SATISFIED 2026-12-15**; it is **CLOSING and not yet committed**.
  Unit 013.1 is CLOSED and committed as `14b0633`. `loop/CURRENT.md` wins over this checkpoint.
- **The human's rulings that bind 013.2:** DECIDED-1 the WIP limit is ONE optional `wipLimit` field
  on the stage; DECIDED-2 the board owns its own visual baseline and the locked 002 PNGs are never
  re-captured; DECIDED-3 T2 is two bounded units. The human ruled that setting/clearing `wipLimit`
  does not join the undo stack in this unit and is carried as a Product Re-entry candidate. The
  Active-lessons prune order of 2026-12-14 found ZERO qualifying lessons; the Compound Gate
  promoted no new lesson.
- **What closes the unit:** the first Reviewer round blocked acceptance item 8 because the final
  pin files lacked re-anchored mutation proofs. Fourteen proofs (`MC4`–`MC8`, `ME1`–`ME9`) were
  re-run and archived in `specs/013-board-view/evidence/0132-final-mutations/`; Checker round 3
  independently re-derived both mandatory mutations and re-ran the full suite; Reviewer round 2
  returned PASS. The durable rows are in `specs/013-board-view/tasks.md`.
- **Limits carried:** host-hook registration remains deferred in `loop/TODO.md`; the two repair-round
  writes that bypassed the guarded edit tool remain a disclosed process deviation; the 013.1 board
  baseline is no longer reproducible under DECIDED-2; the card's move-hint aria-label and the
  optimistic stage-limit rollback are low product follow-ups. None is an acceptance failure.
- **Remaining process:** local closing commit; post-commit verification; then merge
  `hygiene/loop-slim` into `main`, preserving this closure in the merged CURRENT and archiving this
  STATE snapshot. No push or deploy.
- **Environment discipline:** **3210 is the human's UAT dev server: OBSERVE ONLY.** **3211 must be
  free before and after every Playwright run**; the e2e gates run **SERIALLY**.
- **Evidence location:** `loop/CURRENT.md`, `specs/013-board-view/tasks.md`,
  `specs/013-board-view/evidence/`, and `specs/013-board-view/spec.md`.
- **Next bounded action:** the local 013.2 closing commit, then the post-commit check and the
  `hygiene/loop-slim` merge.

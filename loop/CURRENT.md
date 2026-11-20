# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/011-gantt-time-axis/spec.md
contract_anchor: The human's 2026-10-24 request — units 011.3 and 011.4 (CONTRACTED 2026-10-26)
current_unit: 011.4
state: UNIT_011_4_CLOSED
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
checker: SATISFIED_CANDIDATE 2026-11-19 (unit 011.4's independent Checker, rounds 1 and 2 — BOTH ALL GREEN. Round 1: risk medium, 0 Blocker / 0 Major / 2 Minor / 4 Informational, but its F-2 was a REAL evidence gap, not a wording nit — the contract's item 8(b) states as an explicit clause that the first manual reorder writes the affected WEEK only, and NO pin could falsify it, so the Goal Gate returned CONTINUE for ONE bounded repair round rather than narrow the claim to make the unit pass. Round 2: risk medium, 0 Blocker / 0 Major / 2 Minor / 3 Informational, and it closed the open judgement OUT OF TREE — with only the product source reverted on the FINAL pin file, 8 failed / 1 passed, every failure an assertion failure at an assertion line — and it rebuilt the pre-repair pin file byte-for-byte.
reviewer: PASS WITH FINDINGS 2026-11-20 (unit 011.4's trust audit — risk medium, GOAL_TRUST PASS, 0 Blocker / 0 Major / 0 medium / 3 low. It re-derived the diff fingerprint with its own from-scratch implementation and got the same value, audited every server-side write path, confirmed the core's REPLACE semantics (`createItem` takes every persisted field from the input; `previous` supplies only `version` and `createdAt`) — which is why the route's explicit carry-forward of `existing.timelineRank` is load-bearing — and reproduced a mutation red ITSELF, out of tree, at the two assertion lines the evidence row names. Its three lows are RECORD and EVIDENCE hygiene, not product defects: L-1 the evidence artifact whose NAME lied about its content was closed by relabelling it and writing a name-matching final that carries the true digest; L-2 the pins' visible week is the browser's current week while the seeds are pinned to fixed dates (2026-07-22 … 2026-08-03), disclosed as gap (vii); L-3 the per-item write serialization's own behaviour is unpinned and its `Map` is never pruned, disclosed as gap (viii) — no product change follows from it. It did NOT re-run the e2e gates in the real tree (its own execution was out of tree, on the focused 011.4 pins only) and did not re-run M2…M10 itself; those rest on the Builder's and the Checker's logs, whose counts and error kinds it verified.
review_fingerprint: 3e76e51109c318b6c869f8ca287e17b5a68e4559da8fb9bdf2a3cd3ae91294a3
verifier: loop/VERIFIERS.md
verifier_anchor: 011-gantt-time-axis
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: (1) ONLY a manual gesture reorders the timeline's rows — an inspector edit, an edge resize or an undo never moves a row, and a pin asserts the row order is byte-identical before and after. (2) The vertical component of a block drag moves the row (the block takes the target row's position and the rows between shift), while the horizontal component still moves the block in time in the same gesture. (3) JITTER DOES NOT REORDER: a drag whose vertical displacement is at most 8 CSS pixels changes only the time — 8 px is the Contract Gate's decision (2026-10-26) and the number dnd-kit already uses to activate a drag (strictly greater than 8 px). (4) The row-title gesture reorders vertically and leaves the item's `plainDate` / `startsAt` / `endsAt` unchanged. (5) The order PERSISTS: a reload shows the same rows in the same order, so the order is written to disk — proven by a reload in the same pin, not by an in-memory assertion. (6) An OLD WORKSPACE BEHAVES EXACTLY AS TODAY: with no order field present the rows keep the derived order (`date → startsAt → id`, `timelineRows` in `web/app/lib/timeline-layout.ts`) and NOTHING is written until the user performs a reorder. (7) The persistence uses ONE optional field on the item, following the repository's existing optional-field convention (`actualMinutes` / `estimatedMinutes` / `endsDate`) — NO `schemaVersion` bump and NO migration — and the field's value carries the week AND the position, because the item's own `plainDate` does not stand in for the rank's week. (8) The rank is scoped to the VISIBLE WEEK: the first manual reorder materializes that week's ranks only, and a rank is honoured only inside the week it was made in — an item that changes week by another route is un-ranked in its new week and joins it by the derived order among that week's un-ranked items. (9) The 011.3 ghost shows the landing ROW when the vertical component is active, and keeps showing the landing time. (10) NO OTHER SURFACE'S ORDER CHANGES: the table view, the week agenda and the month grid keep their own ordering. (11) EVIDENCE: each claim is pinned by an e2e pin and proven red by a recorded, reverted mutation.

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: unit 011.4 only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 97ffa4b
merge_target: main
frozen_scope: unit 011.4 ONLY — the timeline's user-controlled, persisted row order. IN: the e2e pin(s) and the product source the reorder needs (`web/app/lib/timeline-layout.ts`'s row derivation, `web/app/prototype/workspace.tsx`'s drag handling, the two reorder gestures in `web/app/components/timeline-view.tsx`, and the item model's ONE optional rank field with its input-schema entry), plus EXACTLY ONE archived change proposal carrying the new behavior into `openspec/specs/timeline-view/spec.md` (011's acceptance item 11) and the ledger rows for this unit. NOT in this unit: 011.3's landing ghost except for its landing-ROW indication (011.4's acceptance item 9 — the ghost's landing time behavior is 011.3's accepted surface and must not change), the table view's, week agenda's or month grid's ordering, any change to the item model's existing fields, any change to a persisted value except the new optional field, a `schemaVersion` bump or a migration, the derived order for workspaces that never reorder, 011's accepted items 1–14, the Objective Acceptance blocks (md5 `a52af65cd42023ae2dd4e50a1e0c20d5` and `2e9716f74f2d2810beab49f757b0aa4c`), the 002 baseline PNGs, any new view or dependency, anything from `docs/prd/` (another line's untracked directory — read-only, never modified, staged or committed), and any push or deploy of any kind.

evidence_location: specs/011-gantt-time-axis/tasks.md
goal_gate: **Unit 011.4's Goal Gate is SATISFIED (2026-11-20) — all eleven objective acceptance items are PROVED on the closing tree; the unit is CLOSED.**
  **The candidate.** The working tree over base `97ffa4b` (branch `main`, one worktree, no remote, nothing pushed): the product source at **+585/−44** across ten files, the pin file `web/e2e/timeline-view.spec.ts` at **+774/−1** (no pre-existing assertion deleted or weakened), and EXACTLY ONE archived change proposal carrying the behavior into `openspec/specs/timeline-view/spec.md` (**+46/−1**, a faithful AMENDMENT — no scenario weakened or deleted).
  **The Checker's evidence.** Round 1 returned **ALL GREEN / SATISFIED_CANDIDATE** (risk medium; 0 Blocker / 0 Major / 2 Minor / 4 Informational) — but its **F-2 was a real evidence gap, not a wording nit**: the contract's item 8(b) states as an explicit clause that the first manual reorder writes the affected WEEK only, and NO pin could falsify it (an implementation that stamped a rank on every workspace item would still pass all nine pins). The Goal Gate therefore returned **CONTINUE** for ONE bounded repair round rather than narrow the claim to make the unit pass. The repair round added the discriminating assertion INSIDE the existing rank-scope pin (the product source is unchanged), proved it with a NEW mutation M10 (red at the assertion, the other eight pins green), turned the row's 19 bare line-number pointers into pointers by pin TITLE, joined the pin file's md5 to the digest set, and disclosed the week-start coupling as gap (v). Round 2 returned **ALL GREEN / SATISFIED_CANDIDATE** again (risk medium; 0 Blocker / 0 Major / 2 Minor / 3 Informational) and closed the open judgement OUT OF TREE — with only the product source reverted on the FINAL pin file, **8 failed / 1 passed**, every failure an assertion failure at an assertion line (the one pass being the old-workspace pin).
  **The Reviewer's trust audit** returned **PASS WITH FINDINGS** (risk medium; **GOAL_TRUST PASS**; **0 Blocker / 0 Major / 0 medium / 3 low**): it re-derived the diff fingerprint with its own from-scratch implementation and got the same value, audited every server-side write path, confirmed the core's REPLACE semantics (`createItem` takes every persisted field from the input; `previous` supplies only `version` and `createdAt`) — which is why the route's explicit carry-forward of `existing.timelineRank` is load-bearing — and reproduced a mutation red ITSELF, out of tree, at the two assertion lines the evidence row names. Its three lows are RECORD and EVIDENCE hygiene, not product defects: **L-1** (an evidence artifact whose NAME lied about its content — the pre-correction md5 under a “final” name) was closed by relabelling it and writing a name-matching final that carries the true digest; **L-2** (the pins' visible week is the browser's current week while the seeds are pinned to fixed dates (2026-07-22 … 2026-08-03)) is disclosed as gap (vii); **L-3** (the per-item write serialization's own behaviour is unpinned and its `Map` is never pruned) is disclosed as gap (viii) — no product change follows from it.
  **What the audit did NOT establish, stated plainly:** the Reviewer did not re-run the e2e gates in the real tree (its own execution was out of tree, on the focused 011.4 pins only) and did not re-run M2…M10 itself — those rest on the Builder's and the Checker's logs, whose counts and error kinds it verified. The gates this unit rests on are the Checker's round-2 run: the FULL Playwright suite **323 passed** alone, the timeline spec **51 passed** (011.3's contrast and occlusion pins still green), the root suite **32 files / 217 tests**, the three typechecks, `build:gate`, `openspec validate --specs` **4/4**, the 002 baseline, and BOTH Objective Acceptance blocks unchanged (`2e9716f74f2d2810beab49f757b0aa4c` and `a52af65cd42023ae2dd4e50a1e0c20d5`).
  **The limits.** `max_attempts: 3 per failing behavior` was never reached (one repair round was used); nothing is waived and no criterion is narrowed. The unit's durable record is the ledger row 「011.4 — the timeline's user-controlled, persisted row order — the unit's Goal Gate」 and the closing commit's message.


next: **Direction 2's T1 — the team dimension model reservation and the stage templates — as `specs/012-*`.**
  011's five units are closed (011.1, 011.2, 011.5, 011.3 and 011.4, each with its Goal Gate SATISFIED), so Direction 2 is next, and the human's
  2026-10-24 ruling already settled its shape: the team-project-workbench PRD is Direction 2's product intent, T1–T4
  materialize as `specs/012-*` … `specs/015-*`, and the PRD FILE STAYS EXACTLY WHERE IT IS — another line's untracked
  `docs/prd/` directory, read-only, never modified, staged or committed — with this line correcting nothing in it. T1's
  intent, per that PRD: put the TEAM into the data model WITHOUT implementing any permission enforcement — the workspace
  gains `members[]` (initially one person) and a `role`; the item gains an optional `assignee` reference; the stage
  templates REUSE the existing workspace-level ordered `workspace.stages` array and its full CRUD, with the default four
  stages seeded on FIRST USE rather than as a new `stageTemplate` field; the repository's own optional-field convention
  applies (no `schemaVersion` bump, no migration — the repo has no migration mechanism and does not need one).
  **Next bounded action:** open Direction 2 and take its CONTRACT GATE — read that PRD's T1 section and its own two open
  items in the PRD's §13 (the human's decisions are needed on whether three `role` values suffice to express project-level
  visibility, Jira-style project+issue two-layer permissions being out of scope for now, and on whether the workspace's
  stage-template override needs versioning against concurrent Agent writes; the PRD's remaining open items belong to T3, T4
  and T2 and are not this contract's business), draft the contract proposal `specs/012-*/spec.md` plus its
  `openspec/changes/012-*/` increment, and put those decisions to the human as ONE questionnaire. When the contract is
  accepted, open the pointer's transition into that unit — `current_unit`, `state`, `contract`, `contract_anchor`,
  `frozen_scope`, `success_predicate`, `base` → 011.4's closing commit, and the three verdict fields CLEARED, which is
  what unfreezes the product write surface — then dispatch its Builder. **3210 只观测** (never start, stop or
  restart it); **3211 must be free before and after every Playwright run, and the e2e gates run SERIALLY**. No push, no deploy.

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

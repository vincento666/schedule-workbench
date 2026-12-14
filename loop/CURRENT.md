# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/013-board-view/spec.md
contract_anchor: Unit 013.1 — the board view, read-only
current_unit: 013.1
state: UNIT_013_1_CLOSING
# `status` is the write guard's allow-list field (`loop/hooks/pretool.sh`); the
# human ACCEPTED 013's contract on 2026-12-12, so the surface is open. `state`:
# 013.1 is built, independently verified and CLOSING — its Goal Gate has run and
# the unit is not yet committed.
status: repairing
# `checker`, `reviewer` and `review_fingerprint` carry 013.1's closure: the
# guard freezes product writes while they stand, and the next unit transition
# clears all three. `review_fingerprint` is the surface the Reviewer audited;
# the tree has since moved only by that review's own findings' corrections.
checker: ALL GREEN
reviewer: PASS
review_fingerprint: ae5f7a564e2d2187bf59736bed01f84317cfa5dc3076f55181924e91b337795c
verifier: loop/VERIFIERS.md
verifier_anchor: 013-board-view
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: the nine objective acceptance items of Unit 013.1 — `specs/013-board-view/spec.md` § Objective Acceptance is canonical; this pointer's former copy is verbatim in `loop/CURRENT-HISTORY.md`

max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: unit 013.1 only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 4ea11d1
merge_target: main
frozen_scope: unit 013.1 ONLY — the board view, read-only. IN: the e2e pin(s) for this unit; the product source the view needs (`web/app/prototype/workspace.tsx`'s fourth `ViewMode` value and its persisted selection, ONE new board component under `web/app/components/`, the zh-CN strings in `web/app/lib/strings.ts`, the CSS the board needs, the board's entries in the EXISTING axe and localization specs, this unit's own visual baseline under `specs/013-board-view/screenshots/` with its own capture path), plus EXACTLY ONE archived change proposal creating `openspec/specs/board-view/` and this unit's ledger rows. NOT in this unit: ANY write — no card move, no stage reorder from the board, no `wipLimit` field, no over-limit emphasis (all of that is 013.2); no permission enforcement, login, session, auth middleware or cross-device sync; no `schemaVersion` bump or migration; no change to any existing view's rendering or to any existing field's meaning; no second ordering mechanism and no persisted card rank; no member add or remove surface (012.1's disclosed gap (2), T3's); no card click-through to the inspector and no inline editing; no filtering, search, archiving or bulk operations; no re-capture and no modification of the locked 002 baseline; anything from `docs/prd/` (another line's untracked directory — read-only, never modified, staged or committed); and any push or deploy of any kind.

evidence_location: specs/013-board-view/tasks.md
goal_gate: **SATISFIED 2026-12-13 for unit 013.1** — the candidate carries Checker round 2 ALL GREEN / SATISFIED_CANDIDATE, Checker round 3 (narrow, over the re-anchored mutation proofs) ALL GREEN with its own full-suite re-run, and the Reviewer's trust audit PASS at MEDIUM risk; the Compound Gate ran (three rules into the root `AGENTS.md`, the inbox entry digested and deleted, pointers in `loop/LESSONS-ARCHIVE.md`). The durable record is the 「013.1 — the unit's Goal Gate」 row in `specs/013-board-view/tasks.md`. Acceptance item 7's 002 sub-clause's mutation proof stays **WAIVED, not met** (the human's Ruling 1, 2026-12-13); no other clause is waived and no criterion was narrowed. The contract was ACCEPTED by the human on 2026-12-12 in ONE questionnaire round (`ask_afdbf4547030e4191695d635`; DECIDED-1 the WIP limit is ONE optional `wipLimit` field on the stage, DECIDED-2 the board gets its OWN visual baseline and the locked 002 PNGs are never re-captured, DECIDED-3 T2 is TWO bounded units). Unit 012.1's Goal Gate — SATISFIED 2026-12-12, committed as `4ea11d1` — is durable in `specs/012-team-dimension-model/tasks.md` and is not restated here.

next: **Unit 013.1 is CLOSING and NOT yet committed; the loop-harness refactor is merged as `d939d73`.** The first incremental review over the closure's record writes returned **BLOCK** (one Major: `goal_gate` / `next` still listed the narrow Checker round and the trust audit as owed, and the closure row claimed all four of the Reviewer's Minors were closed when that one was not); the ledger's 「013.1 — the incremental review of the closure writes」 row records it. The re-review of those lines was LOST TO A CANCELLATION — no verdict, not a round. **Next bounded action:** ONE incremental review over the landed surface — the merged records, this `next`, the prose Command row now made resolvable, and 013.1's unreviewed writes (its ledger rows, the archived evidence, the three `AGENTS.md` rules); then `checker` / `reviewer` / `review_fingerprint`; then the local commit of unit 013.1 (no push, no deploy) and the post-commit re-measurement. 013.2 opens only after 013.1 closes. **3210 只观测**; **3211 free before and after every Playwright run, e2e SERIALLY**; while a Builder runs the Orchestrator runs no Playwright.

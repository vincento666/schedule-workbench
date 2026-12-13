# Lessons archive

One-line pointers for every lesson that left `loop/LESSONS.md`. A pointer records WHERE the lesson's
content went, so the history survives without being read by any Loop: the Active section carries the
distilled rules, the root `AGENTS.md` carries the always-loaded ones, and the entry's own subject
(contract, ledger, RepoWiki page) carries the rest.

This file is never read by `loop/context-pack.sh` and is not a gate. It exists so that the inbox can be
emptied rather than accumulated.

## 2026-11-05 — the first drain (the human's ruling: digest, then delete)

The Candidate Inbox held 18 real entries (7 `promoted`, 11 `inbox`) and the Active section measured
23649 B / 28 blocks against a 24000 B cap — 351 B of headroom, which is the condition under which the
harness silently truncates the newest lesson. The human's ruling made the drain mechanical: a digested
entry is DELETED from the inbox, and its pointer is archived here instead. After the drain the section
measures 22944 B / 22 blocks and the inbox is empty.

- 2026-10-23 — dropped from the inbox as a unit-history narrative whose canonical statement the truth layer and 011's contract already carry; its RepoWiki page is still owed. Destination: openspec/specs/timeline-view/spec.md and specs/011-gantt-time-axis/spec.md — the canonical statement; the map's sources are timeline-layout.ts, timeline-view.tsx and workspace.tsx. Context: Slice 011, unit 011.2 — the timeline module's interaction model after 011.1's continuous
- 2026-10-21 — superseded by a later entry and deleted. Destination: the 2026-10-25 "a REFUTATION IS A RESULT" entry below — its point (b) was falsified by react-dom 19.2.8, and its unguarded-fetch hazard is a loop/TODO.md backlog row. Context: Slice 010, unit 010.2 — the settings popover's 周起始 control, a CONTROLLED native `<select>`
- 2026-10-23 — merged into the Active section and deleted. Destination: ## Active Lessons — the Playwright label-matching block. Context: Slice 011, unit 011.1 — the acceptance clause "every new string comes from
- 2026-10-24 — promoted to the Active section and deleted. Destination: ## Active Lessons — "a pin that claims nothing changed must be able to SEE a change". Context: VH.1 — the truth-layer pins of the rollover dialog's outside click, and the verification-hygiene
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: ## Active Lessons — "Before writing a criterion, check the DOMAIN PRECONDITION it silently assumes". Context: the verification-hygiene contract's VH.1.2 criterion and the human's post-acceptance ruling.
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: ## Active Lessons — the mutation-proof block (the out-of-tree route is MANDATORY when the write surface is FROZEN, because the house write guard refuses every product write). Context: the verification-hygiene unit's audits over a frozen surface.
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: ## Active Lessons — the "kill processes only by port-verified PID" block. Context: the e2e harness's self-isolation on port 3211.
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: ## Active Lessons — the optimistic-UI e2e block. Context: e2e pins that wait on a write the product may REFUSE.
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: loop/TODO.md and loop/VERIFIERS.md — the "diff_fingerprint travels in the handoff message, never inside the evidence file" rule; its Active block was itself pruned on 2026-11-05. Context: the verification-hygiene unit's commits and their evidence rows.
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: ## Active Lessons — the claims-written-into-records block. Context: the incremental Reviewer's re-audit of VH.1's post-repair surface.
- 2026-10-24 — promoted into the Active section; the inbox copy was deleted per the 2026-11-05 ruling. Destination: ## Active Lessons — the live-geometry pin block. Context: VH.1.4's pin on a timed multi-day span's edge resize.
- 2026-10-25 — merged into the Active section and deleted. Destination: ## Active Lessons — the dnd-kit block. Context: VH.2.3 — the tier control's first click after a dnd-kit drag ends, and the repair round that
- 2026-10-25 — merged into the Active section and deleted. Destination: ## Active Lessons — the claims-written-into-records block; the react-dom mechanism it records is RepoWiki-shaped and is carried by that block. Context: VH.2b — the controlled-revert question the verification-hygiene contract asked ("reproduced and
- 2026-10-25 — merged into the Active section and deleted. Destination: ## Active Lessons — the "before believing a pin is proven" block. Context: the VH.2 Reviewer's F6 — a full-suite failure in the e2e test "011.1 timeline: the view opens on
- 2026-10-25 — merged into the Active section and deleted. Destination: ## Active Lessons — the claims-written-into-records block (the `current-basis` hash covers every line except the stripped ones). Context: writing VH.2's reviewed `review_fingerprint` into `loop/CURRENT.md`.
- 2026-10-29 — digested into the root AGENTS.md; the inbox copy was deleted per the 2026-11-05 ruling. Destination: root AGENTS.md — "门禁子句不写易失标识符（PID 之类）". Context: the verification-hygiene unit's and slice 011's gate clauses that read "3210 = PID 53795 and untouched"
- 2026-10-29 — digested into the root AGENTS.md; the inbox copy was deleted per the 2026-11-05 ruling. Destination: root AGENTS.md — "记录不写未确立的因果"; its second clause (a command that reports the CURRENT state cannot prove a PAST event) is carried by the Active claims block. Context: records written while the environment changed under them
- 2026-10-29 — digested into the root AGENTS.md; the inbox copy was deleted per the 2026-11-05 ruling. Destination: root AGENTS.md — "增量复核：子任务没交出裁决块不算通过" and "记录用索引/指针，减少重复". Context: an eight-round incremental Reviewer chain over one records write surface
- Active block “diff_fingerprint travels in the Builder/Checker handoff…” — left the Active section on 2026-11-05: loop/TODO.md carries the rule near-verbatim ("The house rule is that `diff_fingerprint` travels in the Builder/Checker handoff message and NEVER inside the evidence file it describes"), and the block's second paragraph survives in loop/VERIFIERS.md as "a commit cannot contain its own hash"; VERIFIERS.md also carries the human's waiver of the rule for 011.1's two closed rows. Context: 
- Active block “e2e for timer/sound UI…” — left the Active section on 2026-11-05: all three of its clauses are carried — the AudioContext stub counting `oscillator.start` and the "~1s of real margin around the fake-clock landing point" range assertion are in `web/e2e/focus-timer.spec.ts`, and "fast-forward with `page.clock runFor`, never real waits" is in the Active section's module-level-`new Date()` block ("page.clock runFor still costs real wall-clock time; size timeouts from measured runtimes with generous multipliers"). Context: 
- Active block “A gate result is only the result of the WINDOW it ran in…” — left the Active section on 2026-11-05: its rule was distilled into the root AGENTS.md — "门禁结论只对它的运行窗口成立". Context: 
- Active block “A structural "nothing unexpected is painted here" assertion…” — left the Active section on 2026-11-05: generalised by the new "nothing changed must SEE a change" block. Context: 
- Active block “Adding a resize handle REMOVES that strip…” — left the Active section on 2026-11-05: its general clause was MERGED into the pre-existing label-measurement block, which already carried the waiver clause; the incident story is that block's own. Context: 
- Active block “In the item model only a `time_block` may carry…” — left the Active section on 2026-11-05: the truth layer's timeline-view spec carries the item-model rule. Context: 

## 2026-11-10 — VH.3's Compound Gate (the unit closed; its rules went straight to their carriers)

- The date-sweep rule (a pin proved date-independent must be swept over a SHORT month and a month-end, not only the days it used to fail; and a frozen-clock sweep must pin BOTH the browser clock and the date the test computes its own fixture from) — distilled into the root `AGENTS.md` on 2026-11-10, in the pin/calendar bullet: "A frozen-clock sweep must pin BOTH the browser clock and the date the test computes its own fixture from, and must cover a short month and a month-end, not only the days it used to fail." Context: VH.3 (2026-11-10) — the Builder's 36-day sweep covered 2026-10-26 … 2026-11-30 and never touched February; the Checker's 2026-02-01 and 2026-02-28 probes added the short month, and the Reviewer found that the sweep's temporary block had to freeze both sides or the chip locator would have timed out.
- The `git diff --exit-code` clause reading (the gate is worded for the POST-COMMIT tree; a unit's own uncommitted change makes it exit 1 by construction, so record the intent and defer the measurement to the committed tree — never report it as met, and never fail the unit over it) — distilled into the root `AGENTS.md` on 2026-11-10 as its own gate bullet. Context: VH.3's Checker finding F-1 and the Reviewer's ruling R-1 (2026-11-10).
- The Checker's tool deviation (a `verifier` sub-agent dispatched through `task` has NO edit/write tool, so a reverted product-source mutation was made with byte-exact Python edits while the write guard did not fire for that child) — carried as a DEFERRED capability row in `loop/TODO.md` on 2026-11-10, deliberately NOT as a lesson and NOT as a relaxation of the write policy. Context: VH.3's Reviewer ruling R-2 (2026-11-10).

## 2026-11-14 — 011.5's Compound Gate (the unit closed; its rules went straight to their carriers)

- The frozen-clock proof's SERVER-side half (a frozen-clock proof needs the harness's server-side "today" to agree with the frozen date; an earlier frozen date makes the fixture overdue, the rollover overlay swallows the click, and the pin fails at a locator TIMEOUT instead of at an assertion — so the e2e harness pins `SCHEDULE_WORKBENCH_TODAY` to 2026-07-22 and the seam works only on or after that date) — distilled into the root `AGENTS.md` on 2026-11-14, completing the pin/calendar bullet's sweep rule: "A frozen-clock proof also needs the harness's SERVER-side today to agree: an earlier frozen date makes the fixture overdue, and the pin then fails at a locator timeout instead of at an assertion." Context: 011.5's Checker, finding F-1 (2026-11-14), and its Reviewer's ruling that the seam's precondition must be recorded where the seam lives.
- The tautology guard for a surface-derived expectation (a pin whose expectation is derived from the surface can still be a tautology — deriving "the scroll the axis asked for" from the DOM proves only that the axis asked for what the pin expected; so keep asserting the OLD exact promise on the days where it still holds) — added to the `## Active Lessons` section of `loop/LESSONS.md` on 2026-11-14. Context: 011.5 (2026-11-14), the rewritten 011.1 timeline pin; the contract's acceptance item 3.

## 2026-11-14 — the verification-hygiene unit's Goal Gate (its rules went straight to their carriers)

- The record-discipline rule (a record must not describe the writer's OWN proposal as someone else's ruling — the human's backing must be in hand before a reading is written as a decision, and until then every copy of it reads PENDING, consistently with the other copies in the tree) — distilled into the root `AGENTS.md` on 2026-11-14 as its own record bullet: "记录不把本方的提议写成他人的裁定：人类的背书到手前一律写 PENDING，且与树内其它 pending 声明一致。" Context: the verification-hygiene unit's independent Checker, finding M-1 (2026-11-14) — the rewritten post-acceptance ruling paragraph called the Orchestrator's reading "the human's ruling" while four other places in the same tree still said PENDING THE HUMAN'S CONFIRMATION, and the paragraph contradicted itself by still asking what happens "if the human declines this reading".
- The Checker's M-1 as a mechanical guard (a record can drift into claiming a ruling nobody gave; a scan that fails when a record describes its own proposal as a decision, applied where the record is written rather than in a later review) — carried as a DEFERRED capability row in `loop/TODO.md` on 2026-11-14, deliberately NOT as a lesson and NOT as a relaxation of the write policy. Context: the same finding M-1 (2026-11-14).

## 2026-11-18 — unit 011.3's Compound Gate (the inbox was empty; the candidates came from the unit's role outputs)

The `## Candidate Inbox` held **no entry** on arrival, so nothing was deleted from it. The candidates were
harvested from unit 011.3's Builder / Checker / Reviewer outputs and digested into their carriers.

- The e2e-gate collision (two e2e gates in one worktree collide over the shared `.next-e2e` distDir and the fixed e2e port; the victim fails in bulk with `ECONNREFUSED ::1:3211`, which reads like a mass product defect — run e2e gates serially, and re-run the failed file ALONE before calling a defect). Destination: AGENTS.md — the serial-e2e rule. Context: Slice 011, unit 011.3 — the Checker's round-4 full suite (242 failed while another e2e run held the shared build; 314 passed alone).
- The hit-test criterion's own blind spot (Chromium's `elementFromPoint` AND `elementsFromPoint` do not return a `pointer-events: none` element, so such an occluder is invisible to a hit-test criterion — pin the occluder itself and prove it by mutation). Destination: ## Active Lessons — the occlusion block. Context: Slice 011, unit 011.3 — the Checker's round-2 finding F-3 and the MU15 mutation.
- A reviewer's proposed fix must be MEASURED before it is adopted (the same colour token in another role fails worse: the foreground on the saturated accent measured 1.99:1 in the light theme and 1:1 — invisible — in the dark one). Destination: AGENTS.md — the "measure the proposed fix" rule. Context: Slice 011, unit 011.3 — the Reviewer's F-1 suggestion, which the repair round rejected by measurement and replaced with a two-theme measurement that is now pinned.
- A false PREMISE in a record is corrected at the premise, not at the conclusion (and every copy is grepped). Destination: AGENTS.md — the premise-vs-conclusion rule. Context: Slice 011, unit 011.3 — the Reviewer's F-2 (`main.prototype` is static, not `position: relative`; the conclusion that it creates no stacking context stood).
- A pin that names a negative source must prove that source was true at the time (and a suggested assertion is measured before it is adopted — dnd-kit's `over` is already caught up in the DOM, so the suggested DOM assertion was CONSTANTLY FALSE and was replaced by a mutation proof instead). Destination: AGENTS.md — the "self-proving negative source" rule. Context: Slice 011, unit 011.3 — the Reviewer's F-3, closed by the MU17 mutation.

## 2026-11-20 — unit 011.4's Compound Gate (the inbox was empty; the candidates came from the unit's role outputs)

The `## Candidate Inbox` held **no entry** on arrival, so nothing was deleted from it. The candidates were
harvested from unit 011.4's Builder / Checker / Reviewer outputs and digested into their carriers.

- A pin must be able to falsify the acceptance sub-clause ITSELF (proving the observable result is not proving the write scope — a clause like "the first manual reorder writes the affected week only" needs an assertion that an item of ANOTHER week carries no rank) — distilled into the root `AGENTS.md` on 2026-11-20 as its own pin bullet. Context: unit 011.4 — the Checker's round-1 finding F-2, closed by the repair round's added assertion and the M10 mutation.
- A shared pin file's assertion LINE NUMBERS are volatile (inserting one assertion shifts every later assertion's line, so a red point recorded by line number is one-shot evidence) — merged into the root `AGENTS.md`'s existing volatile-identifier bullet on 2026-11-20, which is its home inside that file; the Active Lessons carry the same substance in prose, and pruning them is the human's to order. Context: unit 011.4 — the Checker's round-1 finding F-1 and the Builder's correction that every previously recorded red point's line had shifted.

## 2026-12-12 — unit 012.1's Compound Gate (the inbox was left untouched; the candidates came from the unit's role outputs)

The `## Candidate Inbox` was **NOT extended** in this gate: the Active Lessons section measures 23755 B
against the cap of 24000 B (the harness's own `${#body}` measure over `section(file, "Active Lessons")`), so
only 245 B of headroom remained and a prune is the human's to order, not this line's. Nothing was deleted
from it either — it held no entry on arrival. The candidates below were harvested from unit 012.1's Builder
/ Checker / Reviewer outputs and digested directly into their carriers.

- A record's claim ABOUT a pin is itself falsifiable and must be measured against the file — the pin's header and the ledger both claimed an assertion that did not exist, and later claimed an assertion PRECEDED the surface navigation while it followed it — distilled into the root `AGENTS.md` on 2026-12-12 as its own bullet. Context: unit 012.1 — the Checker's round-1 finding F-2 and its round-2 finding N2, closed by repair round 2's reorder and the M18 mutation.
- A scan that forbids one SYNTACTIC FORM of a read must be probed with the other forms of the same read (dot, bracket, destructure, renamed destructure, destructured parameter, dynamic key), and an allow-list by NAME is not an allow-list by SCOPE — distilled into the root `AGENTS.md` on 2026-12-12 as its own bullet. Context: unit 012.1 — the Checker's F3 (a destructuring consult passed) and N1 (any binding merely named `memberInput` read `.role` for free), closed by repair round 2's member-INPUT boundary and the M19 / M19b mutations.
- A gate's FAILING log must not be overwritten by the passing re-run, and an evidence file's name must match its content — distilled into the root `AGENTS.md` on 2026-12-12 as its own bullet. Context: unit 012.1 — the Checker's F7 (`FIX-a11y-contrast.txt` was named as the preserved original failure but carried only the post-fix pass log), closed by M17's reproduction under a content-matching name.
- A mutation proven by running ONE filtered test does not show every pin it reddens — re-prove against the full spec — distilled into the root `AGENTS.md` on 2026-12-12 as its own bullet. Context: unit 012.1 — the Builder's own correction of its round-1 carry-forward log, where the filtered run hid the second red that `R2-M7` then showed.
- The frozen-clock bullet's DIRECTION was completed rather than duplicated: the drift that makes the fixture overdue can be a server day LATER as much as an earlier frozen date, and the agreement assertion must therefore sit BEFORE the surface navigation — merged into the root `AGENTS.md`'s existing pin/calendar bullet on 2026-12-12, which is its home inside that file. Context: unit 012.1 — the Checker's round-2 finding N2, measured out of tree in both directions.
## 2026-12-12 — the loop-harness refactor's prune (non-core and long-unused)

The human's ruling of 2026-12-12 (DECIDED-1 in `specs/loop-harness-refactor/spec.md`): prune what is
non-core AND long-unused. `Last seen` is the most recent recurrence or confirmation, not the date the
incident first happened; the criterion, the reason and the date are in `loop/LESSONS-RETIRED.md`. Every
text below is the ORIGINAL, moved verbatim.

### Root Vitest include/exclude when adding tests outside tests/

- Last seen: 2026-07-26
- Reason: non-core: the root `vitest.config.ts` carries the include/exclude; 139 days without a recurrence or a confirmation
- Destination: `loop/LESSONS-ARCHIVE.md`, `vitest.config.ts`

```text
When adding tests outside tests/, confirm the root Vitest include/exclude does not collect browser
or package-specific specs. Evidence: root vitest.config.ts and loop/VERIFIERS.md.
```

### /api/state returns items id-alphabetical; never depend on order

- Last seen: 2026-08-27
- Reason: non-core: the sort is `readJsonDirectory` in `packages/core/src/storage/json-files.ts`; 107 days without a recurrence or a confirmation
- Destination: `loop/LESSONS-ARCHIVE.md`, `packages/core/src/storage/json-files.ts`

```text
e2e authoring: /api/state returns items id-alphabetical (the storage adapter's own filename sort —
`readJsonDirectory` in `packages/core/src/storage/json-files.ts`), never
insertion order — an order-dependent RED can pass by UUID coin flip. Force the draw or do not depend on
order; and create their own data at the real today instead of relying on fixed seed dates (a mid-round
date rollover broke month tests). Evidence: 004.UAT R4 Builder notes.
```

### Deleting an entity audits every state holding its id; a dangling reference is skipped, never thrown

- Last seen: 2026-08-31
- Reason: non-core: the skip path is `creditActiveTimer` in `packages/core/src/application/schedule-service.ts`; 103 days without a recurrence or a confirmation
- Destination: `loop/LESSONS-ARCHIVE.md`, `packages/core/src/application/schedule-service.ts`

```text
Deleting an entity must audit every runtime/workspace state holding its id (e.g. activeTimer):
dangling references must be skipped, never thrown — one missing-item throw wedged all timer
routes at 500 permanently. Evidence: 005.7-repair H1, packages/core/src/application/
schedule-service.ts creditActiveTimer skip-path.
```

### Symmetric clamps across duplicated pure functions, pinned by one consistency test

- Last seen: 2026-08-31
- Reason: non-core: the pin is `tests/web/time-to-minutes.test.ts`; 103 days without a recurrence or a confirmation
- Destination: `loop/LESSONS-ARCHIVE.md`, `tests/web/time-to-minutes.test.ts`

```text
When the same time/elapsed math exists in both core and web client copies, defensive clamps
(Math.max(0, …)) must be symmetric — a server-only gap let clock skew write negative minutes and
crash the schema. Pin duplicated pure functions with a single consistency unit test across all
copies. Evidence: 005.7-repair items 2+7, tests/web/time-to-minutes.test.ts.
```

### Optimistic-UI e2e awaits the mutation's response; a rejected write never satisfies an ok() wait

- Last seen: 2026-09-03
- Reason: non-core: the helper and its nine call sites are in `web/e2e/estimates.spec.ts`; 100 days without a recurrence or a confirmation
- Destination: `loop/LESSONS-ARCHIVE.md`, `web/e2e/estimates.spec.ts`

```text
Optimistic-UI e2e: any canonical-state assertion (reload, /api/state) must first await the
mutation's response (waitForResponse / a waitForItemPut-style helper), or the test races the
in-flight PUT and flakes under load. Evidence: 006.review-repair R3 Checker BLOCKER; helper at
web/e2e/estimates.spec.ts with 9 gated call sites.

A REJECTED write never satisfies an `ok()` wait, so awaiting only `ok()` turns a rejection into a timeout
instead of an assertion: wait for ANY response and assert its status.
```

## 2026-12-12 — the Candidate Inbox section as it stood before the refactor (verbatim)

The refactor replaced the inbox's free-form template with the structured one in `loop/LESSONS.md`; the
one entry it held is now `L-001` there. The section is preserved here so nothing is lost.

## Candidate Inbox

Candidates are digested into the root `AGENTS.md` and the `## Active Lessons` section above at every
Compound Gate. A digested entry is DELETED from this inbox, not parked here: the one-line pointer that
records where it went lives in `loop/LESSONS-ARCHIVE.md`, which no Loop reads. An entry stays here only
while it is genuinely undigested.

```text
Date: <when the lesson was learned>
Context: <what it came from>
Observation: <the rule>
Evidence: <the measured facts, with the tree they were measured on>
Source roles: <which roles contributed>
Next use: <when it applies>
Promotion candidate: AGENTS.md | Active Lessons | solution document | verifier/eval | RepoWiki | none
Status: inbox
```

```text
Date: 2026-12-12
Context: unit 012.1's post-commit verification — the Orchestrator re-derived the diff fingerprint while
  the full Playwright suite was still running.
Observation: never re-derive the diff fingerprint while a gate is in flight. A gate can transiently
  rewrite tracked files (the e2e run rewrites `web/next-env.d.ts` for its own distDir), so a fingerprint
  measured mid-run reads as a phantom drift that no tree state explains. Measure only on a quiet tree,
  after the gate has exited.
Evidence: measured on the tree over base 021e4a1 with unit 012.1's candidate committed — the mid-run
  fingerprint differed from the post-run one, while `git status --porcelain=v1` showed only the other
  line's untracked `docs/` in both cases and no tracked file was modified once the suite had exited.
Source roles: Orchestrator.
Next use: any fingerprint re-derivation that overlaps a gate, build or e2e run.
Promotion candidate: AGENTS.md
Status: inbox
```

## 2026-12-12 — the Active Lessons introduction as it stood before the refactor (verbatim)

The section budget is now enforced by `loop/check-loop.py` (12 blocks / 22000 B; an overflow fails
the gate) instead of the pack truncation this paragraph described, so the text is history, not a live
mechanism.

```text
Read this section on every Loop entry. Keep only current evidence-backed rules that change later
execution. The section is capped at 24000 B by `loop/context-pack.sh` (`LOOP_CONTEXT_LESSONS_MAX_BYTES`);
when it would exceed the cap, PRUNE per the rule in `loop/README.md` instead of raising the cap. Raising
the cap is a separate, human-visible decision recorded in `loop/TODO.md`.
```

## 2026-12-13 — the reconciliation with the main line (the loop-harness refactor re-based on unit 013.1)

This branch's records were rebuilt as the main line's unit-013.1 records plus the refactor's structural
rules, so that the two lines can be merged. Every rule that forces text OUT of a record keeps that text
verbatim in `loop/CURRENT-HISTORY.md`, `loop/VERIFIERS-ARCHIVE.md` or `loop/LESSONS-ARCHIVE.md`; nothing is
dropped. One consequence is worth naming here:

- **L-001 (the mid-gate fingerprint) does NOT survive as an inbox entry.** The main line digested it into the
  root `AGENTS.md` and DELETED it on 2026-12-13; that line's own entry (below) records where it went. Its
  original text is preserved in this file's pre-refactor Candidate Inbox section.

## 2026-12-13 — unit 013.1's Compound Gate (the inbox's one entry was digested and DELETED)

The `## Candidate Inbox` held ONE entry on arrival (2026-12-12, the mid-gate fingerprint) and it is DELETED
here, digested into the root `AGENTS.md`. The Active Lessons section measures 23756 B against the 24000 B
cap on this tree, so it was NOT extended and no prune was performed — a prune is the human's to order. Two
further candidates were harvested from this unit's Builder / Checker / Reviewer outputs and digested
directly into their carriers.

- Never re-derive the diff fingerprint while a gate is in flight — a gate can transiently rewrite tracked files, so a mid-run fingerprint reads as a phantom drift that no tree state explains — distilled into the root `AGENTS.md` on 2026-12-13 as its own bullet. Context: the inbox entry of 2026-12-12 (unit 012.1's post-commit verification), carried into unit 013.1 and observed again when the e2e run rewrote `web/next-env.d.ts` for its own distDir.
- A repair round that CHANGES the pin file invalidates every earlier mutation proof, and restating the ledger's anchor does not satisfy a NORMATIVE contract clause — the proofs must be re-run against the final pin file — distilled into the root `AGENTS.md` on 2026-12-13 as its own bullet. Context: unit 013.1 — Checker round 2's Minor m2 offered "re-verify or restate the anchor", but the contract's `RED/TDD (013.1)` clause requires "against the FINAL pin file", so repair round 2 re-ran all 14 round-0 mutations on the final pin file (13 red, M7a honestly not red).
- Decisive evidence must not live only in a volatile directory — archive it into the repository or inline the decisive facts in the ledger BEFORE the commit, or the commit freezes pointers into a directory that will vanish — distilled into the root `AGENTS.md` on 2026-12-13 as its own bullet. Context: unit 013.1 — the Reviewer's trust audit returned PASS at MEDIUM risk chiefly because the 14 mutation logs existed only under `/tmp`; they are now archived in the repository and the per-mutation red table is inlined in the ledger row.

Nothing else was promoted. The remaining candidates were already carried by existing bullets: a record's
self-proof going stale when a later record sweep edits the same tree is the existing "a record's numbers are
assertions about the tree they were measured on" bullet, and naming an md5 to disambiguate two same-named
files is folded into the re-anchoring bullet above.


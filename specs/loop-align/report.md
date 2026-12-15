# loop-align — Gate Report

Date: 2026-12-15. Branch `hygiene/loop-slim`, base `0ca8588`. Status: CLOSED — Checker ALL GREEN,
Reviewer PASS (round 4); the human-approved scope extension of 2026-12-15 is applied below.

## Charge

The human's 2026-12-15 instruction is verbatim in `specs/loop-align/spec.md`. It retained the core
mechanisms (contract truth, TDD/mutation, independent verification, human merge authority, no-loss
archives, `CURRENT.md`) and directed the rest toward the mini-harness flow with the smallest
context/token cost and stronger verification, including the public practice of Lauren Tan (poteto).
The contract and its verification page are in that file.

## Human ruling on the scope extension (2026-12-15)

The pending extension was put to the human after round 4. The human answered
**"批准扩展，直接在 loop-align 修正"**. The ruling is recorded in
`specs/loop-align/spec.md` § Human ruling on the scope extension; it authorizes adding
`loop/spec-flow.md`, `loop/repowiki/README.md` and `loop/hooks/README.md` to IN, narrowing NOT IN
to `loop/hooks/*.sh`, and correcting the three stale STATE references. No product behavior changed.

## Result

- **One entry, one flow, one verification policy.** `AGENTS.md` is 1,792 B, `loop/README.md` 1,924 B
  and `loop/CURRENT.md` 2,131 B: the always-read documents fell from 9,876 B to 5,847 B. The context
  pack fell from the Reviewer-measured 1,327–1,380 B to 401–416 B and still carries the 64-hex review
  fingerprint. The three role files (5,797 B total) are gone; their boundaries are in `loop/FLOW.md`
  and the shared policy in `loop/VERIFICATION.md` (5,888 B). The old full-Active-Lessons instruction
  is replaced by a 964 B index plus only the matching labelled block. `loop/FLOW.md` is 9,231 B; it
  was 10,745 B.
- **Flow.** Propose -> independent contract check -> human accepts -> Apply/TDD -> gates ->
  independent Checker (mutation + real-app/UAT) -> fresh Reviewer -> Learning Gate -> close. The
  separate Goal/Compound steps are folded into Close and Learning Gate. Default is to continue; only
  the five contracted decision classes stop.
- **Verification.** The contract page now names target, observable behavior, falsifiable criteria
  with `read`/`run`/`real` evidence levels, bad methods (mutation seeds), a per-change feature path
  and out-of-scope. Checker, Reviewer and UAT are fresh-context and read-only; mutation, full-suite,
  final-pin, stale-build and out-of-tree rules are stated or referenced to Active lessons. Recurring
  correction prefers an executable constraint over prose.
- **Records.** One `CURRENT.md` pointer, one contract/verification page, one Gate Report; the task
  ledger is optional and verdict cells carry pointers rather than restated measurements. The old
  per-pass prose ledger is not used.
- **Progress preserved.** `CURRENT.md` keeps the 013.2 identity fields: 013.1 is closed as `14b0633`,
  013.2 is open and unbuilt, and its critical `frozen_scope` exclusions, mandatory mutation plan and environment
  discipline remain. No product source, test, e2e spec, OpenSpec truth or 013 evidence changes.

## Evidence

- `python3 specs/loop-align/verify.py` — exit 0; all checks passed: 13 old read-surface files are
  verbatim in an archive; always-read 5,847 B; pack 401–416 B; CURRENT identity fields and latest
  progress preserved; check-loop green; hook smoke test green; final Checker and Reviewer verdicts
  present.
- `python3 specs/loop-align/red-proofs.py` — PASS: baseline green; the combined always-read cap fails
  while both per-file caps hold; a mismatched Active-lesson fence label fails; removing the capped
  `loop/VERIFICATION.md` fails.
- `python3 loop/check-loop.py --today 2026-12-15 --growth-base 0ca8588 --require-nonpositive-growth`
  — exit 0. Process docs: +247/-289, net **−42 lines**. Caps: FLOW 9,231/9,500 B, always-read
  5,847/6,000 B, Active Lessons 21,960/22,000 B (40 B reserve; a further lesson write needs the
  documented human prune/budget decision), pack 401–416/1,000 B.
- `loop/hooks/test-hooks.sh` — `PASS loop hook and context-pack smoke tests`.
- Independent review record: `specs/loop-align/review.md`. Round 1 returned **BLOCK** at medium
  risk; its findings and dispositions are below and its verdict is the evidence, not a summary.

## Round 1 findings and dispositions

1. **Blocker — scope outside the IN list.** The three edits were reverted at first, then the human
   ruled on 2026-12-15 that the extension is approved ("批准扩展，直接在 loop-align 修正"). With that
   human endorsement recorded in `spec.md`, the three supporting docs are in IN and corrected;
   `verify.py` now uses the explicit allow-list including them. The original reviewer's requirement
   for human acceptance is satisfied before the edits were applied.
2. **Resume Gate pointer.** Fixed: README has `## Resume Gate`; `verify.py` asserts the heading and
   the AGENTS reference.
3. **VERIFIERS archive pointer.** Fixed to `loop/VERIFIERS-ARCHIVE.md` § 2026-12-14; `verify.py`
   checks it.
4. **Active Lessons were not operable by index.** Fixed: blocks are labelled `A-01`…`A-12` in their
   fence; `check-loop.py` requires all labels and enforces label order against the index; a red proof
   mutates a label. The index plus a fence label is now the reading mechanism.
5. **Narrow role read-surface.** Addressed and measured honestly. The shared `VERIFICATION.md`
   fell from 8,508 B to 5,888 B; the new narrow Checker working set is 12,136 B against the
   Reviewer's measured old 12,685 B (Checker), 12,922 B (Builder) and 13,936 B (Reviewer); FLOW also
   fell by 1,514 B. The index-only lesson rule removes the old mandatory read of the 21,954 B Active
   section every Loop. No claim is made that a role reads nothing else.
6. **Gate Report missing.** This file exists and `verify.py` now requires it and a recorded Reviewer
   verdict.
7. **Archive count.** The contract now names the four archives explicitly; `verify.py` checks those
   four.
8. **CURRENT `frozen_scope` ambiguity.** Fixed: it states `stageId` only, `never from dnd-kit's over`,
   `wipLimit` with `schemaVersion` 1 and no migration, the named exclusions (members, filters, search,
   archiving, bulk operations, persisted card rank), a `schemaVersion` bump/migration as NOT IN, and
   `docs/prd` untouched. `verify.py` checks these critical exclusions.
9. **Token/verification rules and markers.** Both "main token investment" and "prefer executable
   constraints" are in `VERIFICATION.md`; `verify.py` checks the flow sequence and requested mechanism
   strings, not five keywords.
10. **Orchestrator authority.** Restored: the Orchestrator owns records and the gate and writes no
    product code; the Builder is the only role that writes product artifacts and pins and cannot
    approve its own completion. The context pack role line matches.
11. **Old active verification rules.** The concurrent-e2e `ECONNREFUSED` diagnostic, the normative
    RED/TDD check, the every-copy sweep and the assertion-provenance/syntax rules are carried in
    `VERIFICATION.md` or the referenced Active lessons.
12. **Repair headroom.** FLOW has 269 B, always-read 153 B, Active Lessons 40 B. The Active Lessons
    reserve is recorded as a policy limit rather than silently raised; any further semantic write
    there needs a human prune or budget decision.

## Round 2 findings and dispositions

1. **Blocker — accepted contract amended without human endorsement.** Resolved by the explicit human
   ruling of 2026-12-15 recorded in `spec.md`; the earlier reversion was undone only after that
   ruling. The three docs are corrected under the human-approved scope.
2. **Major — flow-sequence claim was only marker presence.** Fixed: `verify.py` extracts the FLOW
   code block and asserts the ordered chain, not a set of keywords.
3. **Minor — stale `fenced_blocks` docstring.** Fixed to document the optional A-NN label.
4. **Minor — Gate Report check could pass with placeholders.** Fixed: the check now requires the
   final non-PENDING Checker and Reviewer verdicts; this report is filled at close before the final
   verify run.
5. **Minor — "full `frozen_scope`" overstatement.** Fixed to "critical `frozen_scope` exclusions".

## Round 3 findings and dispositions

1. **Blocker — the new Gate Report check scanned the whole file for its own historical "non-PENDING"
   word and would never pass.** Fixed: the check now looks only at the `## Final Checker and Reviewer
   verdict` section and requires `Checker: ALL GREEN`, `Reviewer: PASS` and no `PENDING` there.
2. **Major — growth was −42 while the tree measured −41 after the revert.** Re-measured: +247/-288,
   net −41; the report is updated.
3. **Minor — TODO row over-asserted the human's intent.** The row was reworded, then removed after
   the human-approved scope extension; its original text is in `loop/TODO-ARCHIVE.md`.
4. **Minor — the Evidence bullet claimed a pass the candidate tree did not produce.** It now states
   that only the final-verdict check is open at candidate state, with the final run recorded after
   the verdicts are filled.

## Round 4 finding and disposition

**Minor — final-section lookup not line-anchored.** Fixed: `verify.py` now finds the exact heading
line and ends the section at the next `## ` heading. Reviewer round 4 returned **PASS** (risk low).

## Limits

- This change creates the new process, so it could not have had the new pre-apply contract check.
  The independent review checked the final contract and found the scope gaps above; the flow applies
  from the next change.
- No product tests or e2e were run: no product file changed and the contract marks product-app
  evidence not applicable.
- The previous `specs/loop-slim/measure.py` and `red-proofs.py` describe the 0ca8588 tree and its
  role files; they are historical evidence and are not run against this tree.
- Active Lessons has 40 B of reserve. A new lesson needs the human-ordered prune or budget decision
  recorded in `loop/TODO.md`; no lessons were pruned here.
- No push, merge or deploy.

## Final Checker and Reviewer verdict

Checker: ALL GREEN (final re-check of the 0bc5dfe main tree; per-item mapping in `checker.md`).
Reviewer: PASS (round 4, risk low; 0bc5dfe main tree; rounds 1–3 BLOCK in `review.md`).
Human-approved 2026-12-15 extension: the three supporting-doc corrections are applied and the
final tree's `verify.py` exit 0; the ruling is recorded in `spec.md`.

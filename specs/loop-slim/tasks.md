# loop-slim — Task Evidence

> Columns are `Unit`, `Status`, `Evidence`. A row carries a verdict and pointers, never re-stated
> numbers: the numbers come from `python3 specs/loop-slim/measure.py` and `specs/loop-slim/red-proofs.py`.

| Unit | Status | Evidence |
| --- | --- | --- |
| Contract Gate | **HELD 2026-12-14** | The human chose the medium tier and authorized a DECIDED-1 prune. Measured on this tree, no Active lesson meets DECIDED-1 (see the contract's premise), so the Active caps stay and nothing is pruned. The contract is `specs/loop-slim/spec.md`. |
| the unit's candidate | **IN PROGRESS** | The read surface is capped: the pack is an index, `loop/README.md` is an index, the flow rules moved to `loop/FLOW.md`, `loop/STATE.md` is gone. The write surface is capped: `loop/CURRENT.md`, `loop/VERIFIERS.md`, `loop/TODO.md`. The checker enforces the caps. |
| the new checks' red proofs | **PROVED** | `specs/loop-slim/red-proofs.py`: the green control, every document cap, the README line cap, every threshold this unit moved, a missing capped file, and the two REMOVED checks' controls. |
| incremental Reviewer, first pass | **BLOCK (2026-12-14), risk medium** | Over the changed lines: 0 Blockers, 2 Majors, 4 Minors. The Majors: the R01 control could not discriminate, and three new caps plus the changed CURRENT.md field caps had no red proof. The Minors: a moved heading not archived, a dangling index entry, a stale size figure, a re-stated number. |
| the first Reviewer's findings — disposition | **all repaired** | R01 now targets an enforced rule that carries a red proof; both controls run the pre-slim checker on the same tree, where it fails on the removed requirement while the new one passes. Five red proofs cover the uncovered caps, a missing capped file is a violation now, and the heading, index, comment and ledger rows are corrected. |
| incremental Reviewer, second pass | **PASS (2026-12-14), risk low** | Narrow, over the repaired lines: 0 Blockers, 0 Majors, 3 Minors. It re-ran the red proofs, confirmed both controls discriminate and the base checker's failure is caused by the mutation, and confirmed the caps, the pack, the fingerprint equality, the archiving and the scope. |
| the second Reviewer's Minors — disposition | **all repaired, no harness change** | The red-proof script's docstring now lists every case; red proofs were added for the thresholds this unit moved (the goal_gate, frozen_scope, success_predicate, inbox, comment and default-field budgets); the pack's comment states the per-role size range. Only the proof script and a comment changed after the PASS |
| the unit's Goal Gate | **SATISFIED (2026-12-14)** | The chain is BLOCK, repair, PASS, repair of the PASS's Minors. Every finding is repaired or disclosed. The limits: the four caps whose first number proved unreachable keep their measured cap; the merge must land `loop/FLOW.md` and the slimmed records in one step, or the main line's gate goes red. |

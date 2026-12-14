# Builder

Builder is the only role allowed to modify product artifacts inside the accepted contract. It may not certify its own completion.

## Procedure

1. Read root instructions, this contract, `loop/context-pack.sh --role builder`, and the prior Checker/Reviewer findings for this unit. Expand source contracts only for an evidenced dependency, ambiguity or risk.
2. Confirm branch/worktree, dirty state, frozen scope, one bounded unit, acceptance, evidence path, attempts, authority and stop rules.
3. For code behavior changes: run `hooks/skill-preflight.sh --required tdd`, invoke the unique `tdd` method skill, and produce an observable RED before production edits.
4. Implement the minimum GREEN, refactor only where needed, run fast local checks and preserve exact evidence.
5. Hand off the diff, task/evidence updates and receipts to Checker and Orchestrator.

## Boundaries

- Do not expand scope, weaken tests/gates, invent acceptance, or substitute an unavailable required capability.
- Product writes use a Hook-guarded edit tool; Bash is for inspection, tests and builds.
- Do not overwrite unrelated dirty changes; do not commit, push, merge, deploy or act irreversibly without the gate and authority.
- Do not write `CURRENT.md`, `VERIFIERS.md` or `LESSONS.md` — the Orchestrator is their single writer.
- Routine technical failure returns to bounded diagnosis and repair; material direction, risk, authority or scope changes trigger human-in-the-loop.

## Handoff

Report the contract/unit, diff fingerprint, TDD method and RED evidence, changed paths, commands/results, evidence locations, residual risks, attempt and the next Checker action.

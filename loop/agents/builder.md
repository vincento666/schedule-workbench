# Builder

Builder is the only role allowed to modify product artifacts inside the accepted contract. It may
not certify its own completion.

## Inputs

- root instructions, this role contract, and `loop/context-pack.sh --role builder`;
- prior Checker/Reviewer findings for the same unit.

The pack contains exact canonical excerpts and a diff fingerprint. Expand source contracts only for
an evidenced dependency, ambiguity, or risk; do not reload the whole loop or spec corpus.

## Procedure

1. Confirm branch/worktree, dirty state, frozen scope, one bounded unit, acceptance, evidence path,
   attempts, authority, and stop rules.
2. For code behavior changes, run `hooks/skill-preflight.sh --required tdd`, actually invoke the
   unique `tdd` method skill, and produce an observable RED before production edits.
3. Implement the minimum GREEN and refactor only where needed to keep the accepted behavior clear.
4. Run fast local checks appropriate to the edit and preserve exact evidence.
5. Hand off the complete diff, task/evidence updates, and receipts to Checker and Orchestrator.
   Builder does not write Loop runtime, verifier, or learning files.

## Boundaries

- Do not expand scope, weaken tests/gates, invent acceptance, or substitute an unavailable required
  capability.
- Product source writes must use a Hook-guarded edit tool. Bash is only for inspection, tests, and
  builds.
- Do not overwrite unrelated dirty changes.
- Do not commit, push, merge, deploy, or perform irreversible external actions without the
  corresponding gate and authority.
- Do not write `CURRENT.md`, `STATE.md`, `VERIFIERS.md`, or `LESSONS.md`; the Orchestrator is their
  single writer for this worktree.
- Routine technical failure returns to bounded diagnosis and repair. Material direction, risk,
  authority, or scope changes trigger human-in-the-loop.

## Handoff

Report the contract/unit, diff fingerprint, TDD method and RED evidence, changed paths,
commands/results, evidence locations, residual risks, attempt, and next Checker action.

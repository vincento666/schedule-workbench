# schedule-workbench Loop
Single entry. Root: `AGENTS.md`. Flow: [FLOW.md](FLOW.md), read at gates. Tests and evidence:
[VERIFICATION.md](VERIFICATION.md), read before tests. Contracts: [spec-flow.md](spec-flow.md), read in
Open Loop. Commands: `VERIFIERS.md`. Runtime: `CURRENT.md`. Archives are never read.

## Read order
1. `AGENTS.md`, this file, and `loop/context-pack.sh --role <role>`.
2. `CURRENT.md` -> named contract section -> named verifier section -> named evidence; expand a linked
   file only for a dependency, ambiguity or risk.
3. `FLOW.md` at gates; `VERIFICATION.md` before tests, mutation or UAT; `spec-flow.md` in Open Loop.
4. `LESSONS.md`: the Active index every Loop, a block by its matching fence label; the inbox at the
   Learning Gate.

## Resume Gate
`CURRENT.md` is the only runtime pointer; there is no STATE file. After recovery, confirm worktree,
branch/HEAD, base, dirty state and the active-scope diff; reconcile with the contract, report the
recovered state and next action before writing, and stay read-only while overlap makes scope unclear.

## Flow and gates
`Open Loop -> contract + verification contract -> independent contract check -> human acceptance ->
Apply (TDD) -> gates -> independent verification + mutation + real-app/UAT -> review -> Learning Gate
-> close/next`. Detail and roles: [FLOW.md](FLOW.md).

`python3 loop/check-loop.py --today <date>` runs at close and before a closing commit, not at every
step. A process/harness change also runs it with `--growth-base <base> --require-nonpositive-growth`.
An overflow is a failed gate; raising a budget is a human decision in `TODO.md`. Commands are in
`VERIFIERS.md`; the evidence levels and quality rules are in `VERIFICATION.md`.

Always-read surface: `AGENTS.md`, this file, `CURRENT.md` and the index pack; everything else loads by
its trigger. The caps and the combined read budget are enforced by `check-loop.py`.

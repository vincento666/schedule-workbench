# schedule-workbench Loop Engineering

This is the Loop Harness: the single entry point for this project's execution procedure — the universal cycle, without replacing root instructions, contracts, code, tests, CI or delivery evidence. This file is an index; the rules live where each line points; the dated rulings are in [RATIONALE.md](RATIONALE.md).

## Read Order

1. Root instructions (`AGENTS.md`) and this file.
2. `loop/context-pack.sh --role <role>` — an INDEX (paths, bytes, purposes) plus the pointers; it never inlines a file body. Read the files it names only when the step needs them.
3. The role contract only when performing that role: [Builder](agents/builder.md), [Checker](agents/checker.md), [Reviewer](agents/reviewer.md).
4. [FLOW.md](FLOW.md) when a gate actually runs (Contract, Goal, Checkpoint, Compound, Re-entry, Oversight, Readiness, Facts) — not at every step.
5. Expand linked canonical files only for a concrete dependency, ambiguity or risk. [Hook boundaries](hooks/README.md) when writing, committing, pushing or configuring a host.

## Runtime Authority

`CURRENT.md` is the sole machine-readable runtime authority: `CURRENT.md` -> contract section -> optional work item -> `VERIFIERS.md` section. There is no separate state file; the checkpoint lives in `CURRENT.md` and wins after an interruption.

## Resume Gate

After interruption, compaction, handoff or another terminal/session: confirm the worktree, branch/HEAD, base and active contract before new writes, inspect the dirty state and the active-scope diff, reconcile them with `CURRENT.md` and the contract, report the recovered state and the next bounded action first, and stay read-only while overlapping changes make scope unclear. Detail: [FLOW.md](FLOW.md) § Recovery Detail.

## Flow

`Open Loop -> Contract Gate -> Outer Goal/Loop (long only) -> Closed Loop -> Checker -> Reviewer -> Compound Gate -> incremental Reviewer if learning writes -> Goal Gate -> Commit/Deliver -> Record -> Next / Stop`

## The Gate

`python3 loop/check-loop.py --today <date>` is the gate; run it at every Compound Gate and before a closing commit — not at every step. An overflow is a failed gate; raising a budget is a human decision recorded in `loop/TODO.md`. Detail: [FLOW.md](FLOW.md).

## Directory Map

`README.md`, `FLOW.md`, `RATIONALE.md`, `CURRENT.md`, `VERIFIERS.md`, the lessons family, `TODO.md`, `agents/`, `hooks/`, `repowiki/`, four history files no Loop reads. Detail: [FLOW.md](FLOW.md).

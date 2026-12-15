# loop-align — mini-harness flow, stronger verification, smaller read surface

Date: 2026-12-15. Branch `hygiene/loop-slim`, base `0ca8588`. Status: ACCEPTED 2026-12-15; amended
by the human ruling below.

## The human's instruction (2026-12-15, verbatim)

> 继续最新的研发流程裁剪工作，除了最核心不能变的机制，其他直接对齐mini-harness的流程机制并最大程度地简化当前流程，并且必须无损保留最新进度和语义更新对应每个文档，并尽最大的努力优化超越mini-harness的机制达到最省上下文和token以及保证探索+开发和验证质量，特别是验证的质量（参考grok bot团队poteto土豆姐lauren tan的最新公开做法）

## Human ruling on the scope extension (2026-12-15)

The human was shown the pending scope extension and answered:

> 批准扩展，直接在 loop-align 修正

This is the human endorsement that adds the three supporting docs to IN and narrows NOT IN to
`loop/hooks/*.sh`; it authorizes the one-line STATE-reference corrections. No product behavior or
other authority changes.

## Core invariants this round may not weaken

- The accepted contract is behavior truth; a task ledger, lesson or README never replaces it. Runtime facts are the code, tests, schema and configuration.
- Behavior changes are TDD: observable RED, minimum GREEN, then a mutation proof. A compile error is not evidence; a pin's RED must be an assertion failure on the final code.
- A builder never approves its own completion. Verification and review run in fresh context, read-only, execute the real commands and map every acceptance item to evidence.
- The human owns contract acceptance, merge, push and deploy. No agent raises its own write or approval policy. User data is preserved with validated, atomic writes.
- Removed active text is kept verbatim in an archive; `CURRENT.md` remains the single runtime pointer. Nothing is silently dropped.
- E2E runs serially on port 3211; 3210 is observe-only; the gate leaves the tree unchanged.

## What this round changes

The flow is mini-harness's one-change sequence: **propose → independent contract check → human accepts → apply (TDD slices) → gates → independent verification + mutation + real-app/UAT → two-axis review → Learning Gate → close**. There is no separate Goal Gate step for an ordinary unit, no per-pass prose ledger and no STATE file. A long goal closes only when its success predicate is verified; otherwise the loop continues inside the contract's limits.

The human reviews one **verification contract** page: target, 3–5 observable behaviors, one falsifiable criterion per behavior with an evidence level, 3–5 "done but wrong" methods, and what is out of scope. Evidence levels are `read` (static), `run` (a real command/test on the tree) and `real` (a fresh agent or human drives the actual app/endpoint). A load-bearing or user-visible claim needs `real`; a claim supported only by `read` is not accepted.

Verification follows the latest public practice from Lauren Tan (poteto)'s AI Engineer CODE 2026 talk, *All Code Is Slop (Except Mine)*:
[talk](https://ai.engineer/code/2026/talks/lauren-tan),
[transcript](https://agents.conffab.com/aie-code-26/live/keynotes/sessions/1794420600.md).
The rules adopted here are: prefer an executable constraint over prose; verify against the real artifact; make the feature path explicit; mutation-test acceptance clauses; use formal/property checks where ordinary tests cannot reach the invariant; and treat verification as the main token investment. Each rule has a concrete home in `loop/VERIFICATION.md`.

The read surface is reduced to one entry, one process document and one verification reference. Role files are folded into the process; their full text is archived. The context pack emits only the runtime pointer, its fingerprint and the role boundary. Active Lessons are read by index; only blocks whose fence label matches the step are opened.

Records are one `CURRENT.md` pointer, one verification contract, one Gate Report per change and an inbox entry only when a durable lesson exists. A report carries the verdict and pointers; numbers come from a measurement script and are not copied into every row. Existing accepted contracts, including 013.2, keep their accepted form; the new gate steps verify them without narrowing or rewriting them.

## Verification contract (this change)

**Target:** a fresh agent enters through one small index, follows one flow, and can cut its reading
without losing the accepted behavior, the verification rules or the latest product progress.

**Observable behavior:** the always-read surface is ≤ 6,000 B and the pack ≤ 1,000 B; the flow is the
mini-harness sequence with an independent contract check, fresh-context verification and a Learning
Gate; every removed read-surface file is verbatim in an archive; `CURRENT.md` still points at the open
013.2 unit; no product source or 013 evidence changes. **Criteria:** Objective acceptance items 1–7,
measured by `specs/loop-align/verify.py`. Evidence level: `run` for the measurement; `real` for the
fresh-context Reviewer that executes the gate and opens the files. Product-app evidence is not
applicable.

**Bad methods:** (1) delete old rules without archiving them — caught by the verbatim archive check;
(2) grow one always-read file under its own cap while exceeding the combined budget — caught by the
new combined check and its red proof; (3) drop the review fingerprint from the pack — the pack must
still carry one 64-hex value; (4) move the product pointer while claiming a harness-only change —
caught by the stable-field check; (5) remove the new verification file from the capped set — caught by
the missing-capped-file proof.

**User path:** a reviewer opens the index, runs `specs/loop-align/verify.py`, reads the report and the
four archives. **Out of scope:** product behavior, 013 verification and any push, merge or deploy.

## IN

`AGENTS.md`; `loop/README.md`; `loop/FLOW.md`; the new `loop/VERIFICATION.md`; deletion of
`loop/agents/*.md` after archiving; `loop/CURRENT.md`; `loop/VERIFIERS.md`; `loop/LESSONS.md` live
guidance and budgets; `loop/TODO.md` stale rows; `loop/spec-flow.md`; `loop/repowiki/README.md`;
`loop/hooks/README.md`; `loop/context-pack.sh`; `loop/check-loop.py`; the archives
`loop/RATIONALE.md`, `loop/CURRENT-HISTORY.md`, `loop/VERIFIERS-ARCHIVE.md` and
`loop/TODO-ARCHIVE.md`; and `specs/loop-align/` (new).

## NOT IN

Any product source, tests, e2e spec, `openspec/`, any other `specs/<id>/`, `loop/hooks/*.sh`, or any
push, merge or deploy. The product unit remains 013.2, open and unbuilt; this branch writes no product
code and no 013 evidence.

## Objective acceptance

1. `python3 loop/check-loop.py --today 2026-12-15` exits 0 on this branch.
2. `AGENTS.md + loop/README.md + loop/CURRENT.md` is at most 6,000 B; every
   `DOC_BYTE_BUDGETS` entry holds; `loop/context-pack.sh --role <role>` is at most 1,000 B for all
   four roles.
3. Process-document growth against `0ca8588` is non-positive and
   `python3 loop/check-loop.py --today 2026-12-15 --growth-base 0ca8588 --require-nonpositive-growth`
   exits 0.
4. Every old read-surface file (`AGENTS.md`, `loop/README.md`, `loop/FLOW.md`, `loop/agents/*.md`,
   `loop/CURRENT.md`, `loop/VERIFIERS.md`, `loop/TODO.md`, `loop/LESSONS.md`, `loop/spec-flow.md`,
   `loop/repowiki/README.md`, `loop/hooks/README.md`) is preserved verbatim in one of the four
   archives; `specs/loop-align/verify.py` proves it.
5. `loop/hooks/test-hooks.sh` prints `PASS loop hook and context-pack smoke tests`.
6. The final diff touches only the IN list; the independent Reviewer returns a verdict and every
   finding is repaired or dispositioned.
7. One fresh-context Gate Report states the accepted evidence; no product behavior or 013 record is
   rewritten.

## Evidence

`specs/loop-align/report.md` and `specs/loop-align/verify.py`.

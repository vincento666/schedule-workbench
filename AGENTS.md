# schedule-workbench Agent Guide

- Read [loop/README.md](loop/README.md), then run `loop/context-pack.sh --role orchestrator`;
  expand linked contract/evidence only for a concrete dependency, ambiguity, or risk.
- 中断、上下文压缩、handoff 或跨终端恢复后，任何新写入前重新核对 repo/worktree、branch/HEAD、Git 状态与 active-scope staged/unstaged/untracked diff，对照合同和 Loop 状态，并先报告恢复状态与下一步。
- 经验进 `loop/LESSONS.md`（收件箱）。代码、bug、重构或架构任务收口时，按 [Loop Compound Gate](loop/README.md) 汇总所有主/子 Agent 的候选经验；每次合并或测试门禁通过后，把其中稳定、极短、每项任务需要且无法从代码或文档发现的规则**总结进本文件**，再用 `agents-md-slim` skill 压缩本文件。
- Use test-first RED → GREEN for behavior changes; a pin's RED must be an assertion failure from a recorded, reverted mutation — a compile error is not evidence.
- A pin must survive the calendar moving: derive its dates from the surface under test, or freeze the clock in the test — never from `today + n`.
- 记录里的数字是关于它被测量的那棵树的断言：标上那棵树，树动过就复验；引用的命令原样抄，连同 pathspec。
- Keep canonical records, pending proposals, and audit events separate.
- Never let an AI operation elevate its own write policy.
- Preserve user data with validated, atomic file writes.
- Do not push or deploy unless the user explicitly asks.

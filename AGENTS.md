# schedule-workbench Agent Guide

- Read [loop/README.md](loop/README.md), then follow `loop/CURRENT.md`.
- 中断、上下文压缩、handoff 或跨终端恢复后，任何新写入前重新核对 repo/worktree、branch/HEAD、Git 状态与 active-scope staged/unstaged/untracked diff，对照合同和 Loop 状态，并先报告恢复状态与下一步。
- Use test-first RED → GREEN for behavior changes.
- Keep canonical records, pending proposals, and audit events separate.
- Never let an AI operation elevate its own write policy.
- Preserve user data with validated, atomic file writes.
- Do not push or deploy unless the user explicitly asks.

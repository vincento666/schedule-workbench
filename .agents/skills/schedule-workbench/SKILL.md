---
name: schedule-workbench
description: Operate the schedule-workbench local JSON workspace through its machine-readable CLI. Use when Codex needs to initialize or inspect a workspace, list schedule items and pending AI proposals, create or edit an item, change the human-controlled AI write policy, or approve one explicitly selected proposal operation.
---

# Schedule Workbench

Operate schedule data through the project CLI so the web UI, humans, and AI share the same
validation, proposal, canonical-write, and audit paths.

## Workflow

1. Read the project `AGENTS.md`, `loop/CURRENT.md`, and active contract.
2. Resolve the workspace directory. Never guess a user-data directory.
3. Use `scripts/schedule_cli.py`; do not edit canonical JSON by hand when the CLI supports the
   operation.
4. Parse stdout as one JSON object. Treat a non-zero exit or `{ "ok": false }` as failure.
5. Read back affected data after writes and report whether the result is canonical or pending.

## Authority

- Allow reads inside the workspace selected by the user.
- Apply human item edits directly only when the user requested the edit.
- Under `manual_each`, leave AI writes pending. Call `proposal approve` only for the operation the
  user explicitly approved.
- Change `policy set` only when the user explicitly requests that policy change. Never let an AI
  operation elevate itself from `manual_each` to `auto_apply`.
- Under `auto_apply`, allow the CLI to commit validated AI writes; preserve and report audit
  evidence.
- Stop before destructive migration, bulk deletion, external sync, MCP, model-provider, push, or
  deployment work unless a new accepted contract authorizes it.

## Commands

Run from the project root:

```bash
python3 .agents/skills/schedule-workbench/scripts/schedule_cli.py -- \
  workspace init --root <workspace-dir> --name "My Schedule" --timezone Asia/Shanghai

python3 .agents/skills/schedule-workbench/scripts/schedule_cli.py -- \
  item list --root <workspace-dir> --include-proposals

python3 .agents/skills/schedule-workbench/scripts/schedule_cli.py -- \
  item put --root <workspace-dir> --actor ai --json '<item-json>'

python3 .agents/skills/schedule-workbench/scripts/schedule_cli.py -- \
  proposal approve --root <workspace-dir> --proposal <proposal-id> --operation <operation-id>

python3 .agents/skills/schedule-workbench/scripts/schedule_cli.py -- \
  policy set --root <workspace-dir> --mode manual_each
```

Read [references/api.md](references/api.md) when constructing item JSON, interpreting proposal
state, or integrating another local script.

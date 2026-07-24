# Loop Hooks

The external surface has only two Hooks: `pretool.sh` and `posttool.sh`. Both accept stdin JSON with
`cwd`, `tool_name`, `tool_input.command`, `tool_input.file_path`, and optional patch text.

```text
PreTool/preflight -> Builder write -> PostTool/postwrite
                  -> Checker -> Reviewer -> PreTool/precommit
                  -> Commit -> PreTool/prepush -> CI/delivery gate
```

## PreTool

`pretool.sh` selects an internal phase from the tool command or `LOOP_HOOK_PHASE`:

- `preflight`: before detected product-source writes, require `CURRENT.md`, an existing accepted
  contract, explicit RED/TDD plan, `VERIFIERS.md`, and the unique `tdd` skill.
- `precommit`: require contract, clean staged whitespace, basic secret scan, and a staged test change
  when detected source is staged.
- `prepush`: require a clean attached branch and recorded Checker/Reviewer PASS.

These are fast deterministic guards. Test sufficiency belongs to Checker; trust and scope belong to
Reviewer.

## PostTool

`posttool.sh` is advisory and cheap. After writes it reports changed-path count, `git diff --check`,
source-without-test signals, and possible top-level scope drift. It never runs the full test suite or
Reviewer and its silence is not PASS evidence.

## Host Wiring

Configure each host's PreToolUse and PostToolUse events to call the same repository paths:

```text
<project-root>/loop/hooks/pretool.sh
<project-root>/loop/hooks/posttool.sh
```

Use current host documentation and merge settings structurally. Do not overwrite existing Codex,
Claude Code, or OpenCode configuration. If a host has no Hook API, the Orchestrator explicitly calls
the same scripts before source writes, commit, and push, and records that the invocation was manual.

Run `test-hooks.sh` after registration, then trigger one harmless real write through that host to
confirm both events are observed. Host registration and trust are capabilities, not implied by this
template.

## Skill Preflight

```bash
loop/hooks/skill-preflight.sh --required tdd
loop/hooks/skill-preflight.sh grill-me to-prd review-push git-commit
loop/hooks/skill-preflight.sh ce-compound-lite agents-md-slim agents-md-refactor
```

Only `tdd` is universally required for code behavior changes in this adapter. Other missing skills
use an accepted equivalent fallback unless the user explicitly required that named capability.

If no CI target exists, record `SKIPPED-NO-CI-TARGET`; this allows the project-defined delivery path
to continue but means unverified, never CI PASS.

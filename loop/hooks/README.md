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

- `preflight`: before detected product-source writes, require the `contract_anchor` section,
  its RED/TDD plan, `VERIFIERS.md`, and the unique `tdd` skill. Existing closure verdicts or a
  reviewed fingerprint in `CURRENT.md` must first be reset by the Orchestrator; status must be
  `contracted`, `active`, `implementing`, `closed-loop`, or `repairing`. Bash source writes
  and uninspectable stdin/heredoc interpreter execution are blocked.
- `precommit`: require contract, clean staged whitespace, basic secret scan, and a staged test change
  when detected source is staged.
- `prepush`: require a clean attached branch, an immutable base commit, existing evidence, exact
  current-unit Checker/Reviewer PASS, and the reviewed change-surface fingerprint, all read from
  `CURRENT.md`. The local hash covers the normalized runtime basis, contracts, verifier, active
  evidence, and changed path contents while excluding mutable `CURRENT.md` verdict fields and the
  non-authoritative `STATE.md` checkpoint.

These are fast deterministic guards. Test sufficiency belongs to Checker; trust and scope belong to
Reviewer.

## PostTool

`posttool.sh` examines only paths touched by a write, uses scoped diff/scope signals, and emits
context only on a warning. It never runs the full suite or Reviewer; silence is not PASS evidence.

## Host Wiring

The initializer creates thin adapters at `.codex/hooks.json`, `.claude/settings.json`, and
`.opencode/plugins/loop-hooks.js` only when those paths do not already exist. Existing host
configuration is preserved and must be merged structurally. Each host calls the same repository
paths:

```text
<project-root>/loop/hooks/pretool.sh
<project-root>/loop/hooks/posttool.sh
```

Keep Bash in PreToolUse so commit/push phases are detected. PostToolUse should match write tools
only: Codex `apply_patch`, Claude Code `Edit|MultiEdit|Write`, and the OpenCode equivalents.

Use current host documentation and merge settings structurally. Do not overwrite existing Codex,
Claude Code, or OpenCode configuration. If a host has no Hook API, the Orchestrator explicitly calls
the same scripts before source writes, commit, and push, and records that the invocation was manual.

Run `test-hooks.sh` after registration, then trigger one harmless real write through that host to
confirm both events are observed. Host registration and trust are capabilities, not implied by this
template. Successful PreTool and PostTool paths stay silent; only a block or actionable post-write
warning reaches the host.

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

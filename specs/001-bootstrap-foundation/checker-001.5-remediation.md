# 001.5 Review-Remediation Checker Evidence

date: 2026-07-23
unit: 001.5-review-remediation
result: PASS — independent incremental review pending

## RED → GREEN Evidence

### IANA time-zone validation

- RED: `rtk pnpm exec vitest run tests/cli/workspace-init.test.ts` failed at
  `rejects an unsupported IANA time zone without creating a workspace`: the public CLI returned
  exit code `0` for `Not/ARealZone`.
- GREEN: the same targeted command passed after `timeZoneSchema` began validating against Node's
  `Intl.DateTimeFormat` time-zone support. The public test asserts non-zero exit, one structured
  error object, and no `workspace.json`; existing `Asia/Shanghai` initialization remains covered.

### Source-write Hook smoke coverage

- Prior RED: `review-001.5.md` records that `test-hooks.sh` passed while a representative
  `src/cli/main.ts` write payload was blocked because the active contract had no explicit RED/TDD
  plan.
- GREEN: the accepted contract now contains the explicit remediation RED/TDD plan and
  `test-hooks.sh` sends a representative `Write` payload for `src/domain/workspace.ts`; it fails if
  preflight does not allow that source-write path.

## Full Checker Commands

| Gate | Command | Result |
| --- | --- | --- |
| Public integration tests | `rtk pnpm run test` | PASS — 2 files / 14 tests |
| Type safety | `rtk pnpm run typecheck` | PASS |
| Project skill | `rtk uv run --with pyyaml python /Users/vincento/.codex/skills/.system/skill-creator/scripts/quick_validate.py .agents/skills/schedule-workbench` | PASS — `Skill is valid!` |
| Loop L0 | `rtk python3 /Users/vincento/.codex/skills/universal-work-loop/scripts/audit_loop.py --project-root . --target L0` | PASS |
| Hook smoke | `rtk ./loop/hooks/test-hooks.sh` | PASS |
| Diff integrity | `rtk git diff --check` | PASS |

## Scope Check

- Changed behavior is limited to workspace initialization time-zone validation and Hook smoke
  coverage.
- Existing item, proposal, audit, AI write-policy, data layout, CLI surface, and product scope are
  unchanged.
- No commit, push, deploy, workspace data write, Web UI, model, MCP, or synchronization work was
  performed.


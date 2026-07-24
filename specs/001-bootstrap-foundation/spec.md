# 001 Bootstrap Foundation

status: accepted
accepted_on: 2026-07-23
source: My Zone product plan plus user decisions

## Outcome

Create an isolated local project whose canonical schedule data is structured JSON files, with a
machine-readable CLI and a project-local Codex skill that use the same application services.

## Accepted behavior

- Human writes apply directly to canonical JSON.
- `manual_each` AI writes create pending proposal operations. Effective reads may display them, but
  canonical item files do not change until a human approves each operation.
- `auto_apply` AI writes apply immediately through the same validation path.
- Applied AI writes remain editable by humans and produce auditable change records.
- The workspace write policy is changed only by an explicit human command.

## File contract

```text
workspace/
  workspace.json
  projects/<id>.json
  items/<id>.json
  proposals/<changeset-id>.json
  audit/YYYY-MM/<event-id>.json
```

All documents contain `schemaVersion`; mutable canonical documents contain `version`. Writes use a
temporary file in the destination directory followed by atomic rename.

## Bootstrap scope

- Independent Git root at `/Users/vincento/work/develop/schedule-workbench`.
- Loop Adapter at L0.
- Workspace initialization and AI policy CLI.
- Item put/list, proposal overlay, per-operation approval, and audit evidence.
- Project-local `.agents/skills/schedule-workbench` manual and API wrapper.

## Non-goals

- Web UI, drag and drop, model-provider integration, MCP, cloud sync, multi-user behavior, deploy,
  push, and production-readiness claims.

## 001.5 Accepted Review-Remediation RED/TDD Plan

This amendment is accepted by the user on 2026-07-23. It repairs only the three findings in
`review-001.5.md`; it does not expand the Bootstrap product scope.

### Behavior A — Source-write Hook coverage

- **Observed RED:** the prior `test-hooks.sh` exercised only a `Read` payload and passed even while a
  representative `src/cli/main.ts` write payload was blocked because this contract had no explicit
  RED/TDD plan. The independent review records that evidence in `review-001.5.md`.
- **Minimum GREEN:** `test-hooks.sh` sends a representative source-write payload and fails unless
  preflight allows the active accepted contract with this RED/TDD plan and required `tdd` skill.
- **Verifier and evidence:** `rtk ./loop/hooks/test-hooks.sh`; record the result in `tasks.md`.

### Behavior B — IANA time-zone validation

- **RED:** a public `workspace init --timezone Not/ARealZone` integration test exits successfully
  and writes `workspace.json` before the repair.
- **Minimum GREEN:** the same command exits non-zero with one `{ "ok": false }` error object and
  writes no `workspace.json`; `Asia/Shanghai` remains accepted. Validation uses the Node runtime's
  IANA time-zone support, not a handwritten list.
- **Verifier and evidence:** `rtk pnpm exec vitest run tests/cli/workspace-init.test.ts`, then
  `rtk pnpm run test` and `rtk pnpm run typecheck`; record results in `tasks.md`.

### Repair Boundaries

- Preserve existing item, proposal, audit, and AI write-policy behavior.
- Do not introduce Temporal, DST semantics, migrations, web UI, user-data changes, or a new
  workspace format.
- After GREEN, run the active verifier set and obtain an independent incremental Reviewer PASS
  before closing Bootstrap 001.

## Acceptance evidence

- Public CLI integration tests cover initialization, manual proposal visibility without canonical
  mutation, per-record approval, human direct writes, and auto-apply.
- `pnpm test` and `pnpm typecheck` pass.
- The project skill and Loop L0 audits pass.

## Authority and stop rules

- Local files and local Git commits are allowed; push and deployment are not.
- Stop for a new human decision if scope expands to permissions, external models, data migration,
  synchronization, or destructive user-data behavior.
- Limit repair to three evidence-driven attempts per failing behavior.

# Verifiers

The initializer discovered the following candidates. Run each safely, correct it when necessary,
and change `CANDIDATE` to `ACTIVE` only after it has produced real project evidence. `UNRESOLVED`
blocks L2 readiness.

| Status | Purpose | Command | Discovery source |
|---|---|---|---|
| ACTIVE | test | `rtk pnpm run test` | 2 files / 13 tests PASS on 2026-07-23 |
| ACTIVE | typecheck | `rtk pnpm run typecheck` | PASS on 2026-07-23 |
| ACTIVE | project skill | `rtk uv run --with pyyaml python /Users/vincento/.codex/skills/.system/skill-creator/scripts/quick_validate.py .agents/skills/schedule-workbench` | `Skill is valid!` on 2026-07-23 |
| ACTIVE | Loop L0 | `rtk python3 /Users/vincento/.codex/skills/universal-work-loop/scripts/audit_loop.py --project-root . --target L0` | PASS on 2026-07-23 |
| ACTIVE | hook smoke tests | `rtk ./loop/hooks/test-hooks.sh` | PASS on 2026-07-23 |
| ACTIVE | web typecheck | `pnpm --filter web run typecheck` | PASS on 2026-07-24 (002.1) |
| ACTIVE | web browser tests (e2e) | `pnpm --filter web exec playwright test` | 14 tests PASS on 2026-07-24 (002.1 route smoke, 002.2 pointer move + no-op, 002.3 keyboard move, 002.4a status/hit-areas/themes/reduced-motion, post-UAT matrix layout, 002.4b grid focus + axe scan + screenshots; requires one-time `pnpm --filter web exec playwright install chromium`) |

## Per-Unit Gate

The active contract may narrow or extend this table. Each unit must identify exact commands and
evidence for applicable unit, integration/contract, E2E, browser/user acceptance, build, lint,
type-check, security, migration, artifact, and delivery checks. Mark a gate N/A only with a reason;
never call a missing CI target or capability PASS.

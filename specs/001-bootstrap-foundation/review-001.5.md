# 001.5 Independent Review

date: 2026-07-23
verdict: BLOCK
risk: high
goal_trust: BLOCK
review_context: fresh independent code-reviewer

## Review Basis

- Base: empty repository
- Target: the complete untracked Bootstrap 001 repository
- Surfaces: HEAD/base, staged, unstaged, untracked text paths, active contract, source, tests,
  project skill, Loop hooks, and recorded Checker evidence
- Files reviewed: 38 paths in scope; 32 substantive files read directly

## Verification Re-run

- `rtk pnpm run test`: PASS, 2 files / 13 tests
- `rtk pnpm run typecheck`: PASS
- Project skill validator: PASS, `Skill is valid!`
- Loop L0 audit: PASS
- Hook smoke tests: PASS

These checks do not override the findings below.

## Findings

### High — Active contract cannot pass its own source-write preflight

- Gate: blocker
- Action: amend accepted contract only after human acceptance, then verify
- Location: `loop/hooks/pretool.sh:90-144`,
  `specs/001-bootstrap-foundation/spec.md:35-60`
- Evidence: a source-write payload is blocked with
  `active code contract has no explicit RED/TDD plan` because the active accepted spec contains no
  explicit RED/TDD section.
- Required outcome: the active contract states the RED behavior, minimum GREEN, verifier, and
  evidence location expected by the hook.

### Medium — Hook smoke tests do not exercise the guarded source-write path

- Gate: blocker for trustworthy Loop completion evidence
- Action: add a regression test after an observable RED
- Location: `loop/hooks/test-hooks.sh:9-25`
- Evidence: the smoke test sends only a `Read` payload, so it remains green while a real source
  write is blocked by the contract mismatch.
- Required outcome: smoke tests send a representative `src/...` write payload and assert the
  accepted contract produces the intended allow/block decision.

### Medium — Workspace initialization accepts invalid IANA time zones

- Gate: blocker for the public CLI contract
- Action: add public CLI RED, then minimum validation
- Location: `src/cli/main.ts:31-32`, `src/cli/main.ts:50-51`,
  `src/domain/workspace.ts:9`
- Evidence: `workspace init --timezone Not/ARealZone` returns `ok: true`, while the project skill
  documents `--timezone <iana>`.
- Required outcome: the public CLI rejects unsupported IANA time-zone identifiers without creating
  a workspace.

## Reviewer Recommendation

`REQUEST CHANGES`. Do not close Bootstrap 001 or activate the Web UI slice. Accept a bounded
review-remediation plan, obtain RED evidence for the two behaviors, apply minimum fixes, rerun all
active verifiers and targeted repros, and dispatch an independent incremental review.


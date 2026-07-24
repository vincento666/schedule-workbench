# Bootstrap 001 Review Remediation Plan

status: accepted-and-incorporated
created: 2026-07-23
active_unit_target: 001.5-review-remediation
execution_authority: bounded local contract, test, Hook, and CLI repair only
source_review: specs/001-bootstrap-foundation/review-001.5.md
accepted_on: 2026-07-23
canonical_contract: specs/001-bootstrap-foundation/spec.md

This is the mandatory predecessor to the Slice 0 draft. The accepted behavior and RED/TDD plan now
live in `specs/001-bootstrap-foundation/spec.md`; this file remains the planning record.

## Requirements Summary

- Make the active Bootstrap contract self-consistent with the Hook source-write preflight.
- Turn the source-write path into an executable Hook regression test.
- Make `workspace init --timezone` enforce the public IANA time-zone contract.
- Preserve all existing canonical/proposal/audit behavior and the full 13-test baseline.

## Acceptance Criteria

1. The human-accepted Bootstrap contract contains an explicit RED/TDD plan naming the public
   behavior, minimum GREEN, verifier, and evidence location.
2. Hook RED is captured before the smoke-test change: a representative `src/...` write payload
   demonstrates that the prior verifier cannot detect the active contract mismatch.
3. Hook GREEN: `loop/hooks/test-hooks.sh` exercises a representative source-write payload and fails
   if an accepted, TDD-ready contract is rejected.
4. Time-zone RED is captured through the public CLI: `workspace init --timezone Not/ARealZone`
   exits non-zero, prints one `{ "ok": false }` JSON object, and leaves no `workspace.json`.
5. Time-zone GREEN accepts at least `Asia/Shanghai` and rejects `Not/ARealZone`; validation is
   deterministic and uses the runtime's IANA support rather than a handwritten list.
6. `rtk pnpm run test`, `rtk pnpm run typecheck`, skill validation, Loop L0 audit, and Hook smoke
   tests all pass after the changes.
7. An independent incremental Reviewer returns PASS over the amended contract, diff, RED/GREEN
   receipts, and affected verifier evidence before Bootstrap 001 is closed.

## Implementation Steps

1. Obtain human acceptance for this remediation plan and for the explicit RED/TDD amendment to
   `specs/001-bootstrap-foundation/spec.md`.
2. Amend only the active contract with the two bounded behavior plans and evidence locations; do
   not change Bootstrap scope or claims.
3. Add the failing Hook source-write regression to `loop/hooks/test-hooks.sh`, then make the
   smallest harness correction needed for GREEN.
4. Add the invalid-zone public CLI integration test in `tests/cli/workspace-init.test.ts`, observe
   RED, then add minimum IANA validation at the domain/application boundary used by initialization.
5. Run targeted tests first, then the complete verifier table; record exact results in
   `specs/001-bootstrap-foundation/tasks.md`.
6. Dispatch an independent incremental review. Only a PASS can move `loop/STATE.md` from blocked to
   candidate-complete and permit Product Re-entry.

## Risks and Mitigations

- **Contract is changed merely to appease string matching.** State real behavior, RED, GREEN,
  verifier, and evidence rather than adding an empty keyword.
- **Time-zone validation becomes environment-specific.** Test known valid and invalid identifiers
  on the supported Node runtime and surface a structured CLI error.
- **The repair expands into time semantics or migration.** Keep scope to initialization validation;
  DST, Temporal, and migration stay in later accepted slices.
- **Existing green checks are mistaken for closure.** Require the targeted repros and independent
  incremental Reviewer PASS in addition to the full verifier set.

## Verification Steps

- Targeted Hook RED/GREEN: `rtk ./loop/hooks/test-hooks.sh`
- Targeted CLI RED/GREEN: `rtk pnpm exec vitest run tests/cli/workspace-init.test.ts`
- Full regression: `rtk pnpm run test`
- Type safety: `rtk pnpm run typecheck`
- Project skill, Loop L0, and Hook commands from `loop/VERIFIERS.md`
- Final evidence: `specs/001-bootstrap-foundation/tasks.md` and an updated independent review report

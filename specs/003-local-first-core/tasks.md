# 003 Tasks And Evidence

| Unit | Status | Evidence |
| --- | --- | --- |
| 003.0 Contract acceptance | WAITING_HUMAN_START | `specs/003-local-first-core/spec.md` |
| 003.1 Package extraction (`@schedule-workbench/core`) | GREEN 2026-07-25 | Moved `domain`, `application/schedule-service`, `storage/json-files` into `packages/core`; CLI imports from workspace package; web depends on it with `transpilePackages`; new `tests/core/package-smoke.test.ts` RED → GREEN; root 15 tests + 3 typechecks + e2e 15/15 PASS |
| 003.2 Default workspace auto-init + loadState | NOT STARTED | |
| 003.3 Create project | NOT STARTED | |
| 003.4 Create node | NOT STARTED | |
| 003.5 Delete node | NOT STARTED | |
| 003.6 Undo | NOT STARTED | |
| 003.7 Refresh recovery | NOT STARTED | |
| 003.8 Import/export | NOT STARTED | |
| 003.9 Regression + human UAT | NOT STARTED | |

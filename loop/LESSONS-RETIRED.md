# Retired lesson rules

A lesson or a rule leaves the Active section or the rules table only with a row here. The reason names
the criterion that was applied, the evidence path must exist, and the original text is preserved in
`loop/LESSONS-ARCHIVE.md`. `loop/check-loop.py` validates this file and `loop/LESSONS-RULES.lock`
blocks a silent deletion of a rule.

### Retired lessons

| Lesson | Last seen | Reason | Evidence | Date |
|---|---|---|---|---|
| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 | non-core: the root `vitest.config.ts` carries the include/exclude; 139 days without a recurrence or a confirmation | `loop/LESSONS-ARCHIVE.md`, `vitest.config.ts` | 2026-12-12 |
| /api/state returns items id-alphabetical; never depend on order | 2026-08-27 | non-core: the sort is `readJsonDirectory` in `packages/core/src/storage/json-files.ts`; 107 days without a recurrence or a confirmation | `loop/LESSONS-ARCHIVE.md`, `packages/core/src/storage/json-files.ts` | 2026-12-12 |
| Deleting an entity audits every state holding its id; a dangling reference is skipped, never thrown | 2026-08-31 | non-core: the skip path is `creditActiveTimer` in `packages/core/src/application/schedule-service.ts`; 103 days without a recurrence or a confirmation | `loop/LESSONS-ARCHIVE.md`, `packages/core/src/application/schedule-service.ts` | 2026-12-12 |
| Symmetric clamps across duplicated pure functions, pinned by one consistency test | 2026-08-31 | non-core: the pin is `tests/web/time-to-minutes.test.ts`; 103 days without a recurrence or a confirmation | `loop/LESSONS-ARCHIVE.md`, `tests/web/time-to-minutes.test.ts` | 2026-12-12 |
| Optimistic-UI e2e awaits the mutation's response; a rejected write never satisfies an ok() wait | 2026-09-03 | non-core: the helper and its nine call sites are in `web/e2e/estimates.spec.ts`; 100 days without a recurrence or a confirmation | `loop/LESSONS-ARCHIVE.md`, `web/e2e/estimates.spec.ts` | 2026-12-12 |

### Retired rules

| Rule | Original executor | Reason | Evidence | Date |
|---|---|---|---|---|

No rule has left the rules table yet.

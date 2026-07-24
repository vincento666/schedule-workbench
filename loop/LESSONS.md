# Loop Lessons

Store concise, non-obvious lessons that can improve later runs. Do not duplicate progress, specs,
logs, or broad repository documentation.

## Entry Format

```text
Date:
Context:
Observation:
Evidence:
Next use:
Promotion candidate: none | solution document | verifier/eval | RepoWiki | AGENTS.md
```

Prefer a solution document for substantial design or debugging knowledge, a verifier/eval for
repeatable failure signals, RepoWiki for module understanding, and `AGENTS.md` only for stable,
compressed rules needed in most tasks.

## Entries

```text
Date: 2026-07-24
Context: 002.1 - adding a Playwright browser test (web/e2e/*.spec.ts) next to the root vitest CLI tests.
Observation: vitest's default testMatch includes **/*.spec.ts, so `pnpm run test` (vitest) would pick
  up the Playwright spec and fail. Added a root vitest.config.ts scoping include to tests/**/*.test.ts
  and exclude to web/** to keep the CLI regression green.
Evidence: root vitest.config.ts; loop/VERIFIERS.md; CLI 14 tests PASS after the change.
Next use: When adding any test file outside tests/ (web/e2e, web unit tests), confirm vitest does not
  grab it, or extend vitest.config include/exclude.
Promotion candidate: none
```

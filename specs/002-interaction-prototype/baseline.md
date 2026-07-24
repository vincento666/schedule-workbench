# 002 Web-Runtime Dependency Baseline

locked_on: 2026-07-24
source: npm registry `latest` dist-tag (stable channel, not canary), per product plan §10 rule
  “lock the latest stable patched version on the initialization day, no canary”
status: locked for 002; install per-unit

## Application baseline (product plan §10)

| Package | Version | Note |
| --- | --- | --- |
| next | 16.2.11 | App Router |
| react | 19.2.8 | stable |
| react-dom | 19.2.8 | stable |

## Libraries (product plan §10, per installed design skills)

| Package | Version | Note |
| --- | --- | --- |
| @base-ui-components/react | 1.0.0-rc.0 | FLAG: pre-release RC, not “stable patched”. Defer install to the unit needing Dialog/Popover/Menu/Select; re-check the stable tag then. |
| @dnd-kit/core | 6.3.1 | pointer drag (002.2) |
| @dnd-kit/sortable | 10.0.0 | pointer drag (002.2) |
| @dnd-kit/utilities | 3.2.2 | pointer drag (002.2) |
| react-virtuoso | 4.18.11 | DEFERRED: out of 002 frozen scope (no large-data virtualization); “measure-then-use” per plan §11 |
| cmdk | 1.1.1 | command palette (later slice) |
| sonner | 2.0.7 | notifications/undo (later slice) |
| zustand | 5.0.14 | transient interaction state |
| motion | 12.42.2 | gesture spring/layout (002.2/002.4) |
| next-themes | 0.4.6 | themes (002.4) |
| class-variance-authority | 0.7.1 | variants |
| clsx | 2.1.1 | classnames |
| @js-temporal/polyfill | 0.5.1 | Temporal polyfill, native-first |

## Test tooling (added to satisfy 002 acceptance; not enumerated in plan §10)

| Package | Version | Note |
| --- | --- | --- |
| @playwright/test | 1.61.1 | browser drag, keyboard, DOM/ARIA, deterministic screenshots |
| @axe-core/playwright | 4.12.1 | automated a11y scan (002.4) |

## Install policy

Install only what each unit needs; nothing speculative. 002.1 installs: `next`,
`react`, `react-dom`, `@playwright/test`. Other libraries install when their unit
arrives. Re-verify “latest stable” on each install day.

## Project layout (to be recorded in plan.md once the 002.1 plan is accepted)

Web app isolated in `web/` (own `package.json` + `tsconfig.json` + Next.js `app/`)
as a pnpm workspace, so the root CLI tsconfig (`moduleResolution: NodeNext` with
`.js` extension imports) and the CLI verifiers are not disturbed — plan step 1:
“add one deterministic prototype route without disturbing the current CLI scripts”.
The web app must not import `src/storage/json-files.ts` (spec non-goal + acceptance #6).

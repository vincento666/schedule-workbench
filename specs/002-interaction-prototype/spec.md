# 002 Interaction Prototype

status: accepted-waiting-human-start
accepted_on: 2026-07-24
source: accepted Slice 0 draft, Product Re-entry recommendation, and user acceptance
execution_authority: WAITING_HUMAN_START

## Outcome

Create a desktop-first, fixture-only interaction prototype for a single-screen, four-week
project-by-date schedule matrix. It proves one complete scheduling move through pointer and
keyboard paths, a non-blocking inspector, themes, and baseline accessibility without changing
canonical workspace JSON.

## Accepted Scope

- One deterministic prototype route with fixture projects and schedule nodes; at least three project
  rows and four weeks appear in a desktop viewport.
- A node can be selected and moved to another project/date by pointer or its keyboard-equivalent
  path; invalid drops and cancellation preserve its original position.
- The same typed `move_item` UI action seam serves both input paths and is replaceable by a later
  application adapter. Browser components do not import the JSON file repository.
- A semantic ARIA grid, roving focus, non-color status announcement, right-side inspector, light
  and dark themes, 44 by 44 CSS-pixel actionable hit areas, and reduced-motion/transparency/contrast
  fallbacks.
- Separate human UAT on desktop pointer, real touch, keyboard-only movement, and visual/drag-feel
  verdict. Automated results do not substitute for that UAT.

## Non-goals

- No canonical JSON mutation, workspace picker, persistence, undo/redo, project CRUD, inbox,
  search/filter, AI proposal UI, model provider, MCP, sync, deployment, push, mobile agenda, or
  large-data virtualization.
- No claim of full MVP, production readiness, offline durability, or completed human UX acceptance.
- No browser-owned second source of truth; fixture state exists only to exercise prototype behavior.

## Source Of Truth And Assumptions

- Product behavior and visual intent: `900 产品管理/920 Spec/定制日程管理 Web 站产品规划-v0.1.md`.
- Bootstrap application boundary: `specs/001-bootstrap-foundation/plan.md`.
- The reference screenshot is not present in this repository. The product plan's textual visual
  contract is the execution source of truth unless the user later supplies a repository-visible
  screenshot for a fidelity-specific UAT criterion.
- At implementation start, record the then-current stable web-runtime dependency baseline from
  official documentation before adding it; this does not alter the accepted product scope.

## Objective Acceptance

1. A public browser test finds the deterministic route, one viewport, matrix, fixture nodes, and
   right inspector.
2. Pointer RED → GREEN proves a valid node move updates exactly one visible location and inspector;
   invalid/cancelled drops are no-ops.
3. Keyboard RED → GREEN proves `Space` grab/drop plus arrow movement reaches the same result as the
   pointer path.
4. DOM/ARIA tests prove grid semantics, one roving tab stop, associated inspector, and a non-color
   status announcement; an automated a11y scan has no serious or critical findings.
5. Light/dark screenshots and reduced-motion checks pass; 44-pixel hit areas are asserted.
6. An adapter contract test proves UI dispatch of one typed move action without importing
   `src/storage/json-files.ts`; Bootstrap CLI regression remains green.
7. Human UAT records desktop, touch, keyboard, short drag recording, and visual/feel verdict as
   PASS or concrete corrections.

## RED/TDD Plan

For each behavior unit, invoke the `tdd` skill, add exactly one public test, observe RED before
production edits, make the minimum GREEN, and record evidence in `tasks.md`.

- 002.1 route composition: public route smoke RED → minimal fixture route GREEN.
- 002.2 pointer move: browser drag RED → same action seam GREEN.
- 002.3 keyboard move: keyboard-only RED → reuse the pointer action seam GREEN.
- 002.4 accessibility/preferences: semantic/preference RED → minimal accessible markup and CSS
  GREEN.

## Verifiers And Evidence

- Existing regression: `rtk pnpm run test`
- Type safety: `rtk pnpm run typecheck`
- New capabilities activate only after real evidence: web unit/browser tests, production build,
  automated accessibility scan, deterministic screenshots, and human UAT.
- Automated evidence: `specs/002-interaction-prototype/tasks.md`.
- Human UAT and visual/feel evidence: `specs/002-interaction-prototype/uat.md`.

## Authority And Stop Rules

- This contract is accepted, but implementation remains `WAITING_HUMAN_START`; do not create or
  modify product-source, test, dependency, or runtime files until the user explicitly says to start.
- Local contract and planning records are allowed. Commit, push, deployment, real workspace-data
  writes, model integration, MCP, and scope expansion remain unauthorized.
- Stop for a new human decision if a real data path, persistence, undo/redo, mobile behavior,
  external dependency policy, or visual fidelity requirement changes the accepted scope.


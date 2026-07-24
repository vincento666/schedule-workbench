# Slice 0 Interaction Prototype Plan

status: accepted-and-incorporated
created: 2026-07-23
contract_target: specs/002-interaction-prototype/spec.md
execution_authority: waiting-human-start
accepted_on: 2026-07-24
canonical_contract: specs/002-interaction-prototype/spec.md

This planning draft is incorporated into `specs/002-interaction-prototype/`. The user accepted its
scope on 2026-07-24 and explicitly deferred implementation; the canonical contract is active but
marked `WAITING_HUMAN_START`.

## Requirements Summary

- Build one desktop-first, single-screen interaction prototype for the accepted four-week
  project-by-date matrix; use fixture data only (`定制日程管理 Web 站产品规划-v0.1.md:95`,
  `定制日程管理 Web 站产品规划-v0.1.md:328-330`).
- Cover the smallest complete interaction story: select a schedule node, move it to another
  project/date by pointer or keyboard, inspect it in a non-blocking right panel, and switch light
  and dark themes (`定制日程管理 Web 站产品规划-v0.1.md:99`,
  `定制日程管理 Web 站产品规划-v0.1.md:155-158`).
- Preserve the accepted architecture boundary: the prototype may use a fixture-backed adapter, but
  UI actions must target the same application-action seam intended for the CLI and later file
  repository; browser code must not write arbitrary local files
  (`specs/001-bootstrap-foundation/plan.md:9-10`,
  `定制日程管理 Web 站产品规划-v0.1.md:46`).
- Keep visual intent measurable but human-owned: quiet, clear, trustworthy, and controllable is a
  separate UAT gate, not inferred from automated tests
  (`定制日程管理 Web 站产品规划-v0.1.md:332`,
  `定制日程管理 Web 站产品规划-v0.1.md:389`).

### Non-goals

- No canonical JSON mutation, workspace picker, refresh persistence, undo/redo history, project
  CRUD, inbox, search/filter, AI proposal UI, model provider, MCP, sync, deployment, or push.
- No mobile information architecture, large-data virtualization, offline guarantee, or claim of
  MVP completion.
- No second browser-owned source of truth; fixture state exists only to exercise prototype
  interactions.

## Acceptance Criteria

1. A public browser test opens the prototype at a deterministic route and finds one viewport
   containing navigation chrome, a four-week matrix, at least three project rows, fixture nodes,
   and a right-side inspector without vertical page-navigation dependency.
2. Pointer RED then GREEN: dragging one node from project/date A to project/date B updates the
   visible cell and inspector exactly once; cancelling or dropping outside a valid cell leaves the
   original position unchanged.
3. Keyboard RED then GREEN: a user can focus the same node, press `Space`, move across at least one
   date and one project row with arrow keys, press `Space` again, and observe the same result as the
   pointer path (`定制日程管理 Web 站产品规划-v0.1.md:155-158`).
4. The grid exposes an ARIA grid/row/gridcell structure with a single roving tab stop; the node move
   has a non-color status announcement, and automated accessibility scanning reports no serious or
   critical violations for the tested route.
5. Light and dark themes both preserve readable node/status distinctions; actionable controls keep
   at least a 44 by 44 CSS-pixel hit area
   (`定制日程管理 Web 站产品规划-v0.1.md:189`).
6. With reduced motion enabled, the full move flow remains operable and uses no required
   transition; reduced transparency and increased contrast have explicit CSS fallbacks
   (`定制日程管理 Web 站产品规划-v0.1.md:200`).
7. The UI dispatches a typed move action through an adapter boundary. A test double can capture the
   action without importing or calling `src/storage/json-files.ts`; existing Bootstrap CLI tests
   remain green.
8. Human UAT separately records:
   - desktop pointer move completed;
   - real touch-device move completed;
   - keyboard move completed without a pointer;
   - drag capture, target preview, and drop feel are continuous in a short recording;
   - visual verdict for “安静、清楚、可信、可掌控” is PASS or records concrete corrections.

## Implementation Steps

1. **Contract and route skeleton**
   - Promote this draft into `specs/002-interaction-prototype/spec.md`, `plan.md`, and `tasks.md`
     only after Bootstrap 001 Reviewer PASS and explicit human acceptance.
   - Add a web runtime and one deterministic prototype route; keep current CLI scripts and tests
     intact (`package.json:8-16`).
   - Verification: route smoke test is RED before the route exists, then renders the fixture
     composition in one desktop viewport.

2. **Typed fixture/action seam**
   - Define fixture projects/items and a UI-facing `move_item` command/result boundary near the
     existing application layer; do not couple components to file paths.
   - Keep current `putItem` and `listItems` behavior unchanged
     (`src/application/schedule-service.ts:74`, `src/application/schedule-service.ts:131`).
   - Verification: adapter contract test proves one move command and proves the browser bundle does
     not import `src/storage/json-files.ts`.

3. **Semantic matrix and inspector**
   - Render the four-week grid, sticky project column, today marker, fixture nodes, focus state, and
     non-modal right inspector.
   - Verification: DOM/ARIA test covers grid semantics, one roving tab stop, inspector association,
     and non-color state labels.

4. **One pointer move behavior**
   - Add press feedback, pointer capture, 1:1 drag preview, explicit valid target, cancel path, and
     critically damped drop settling.
   - Verification: browser interaction test proves valid move and invalid/cancel no-op; recording
     artifact is reserved for human review.

5. **Keyboard-equivalent move**
   - Reuse the same move command for `Space` grab/drop, arrow movement, and `Escape` cancel.
   - Verification: keyboard-only browser test reaches the same final fixture state as pointer move
     and announces the change.

6. **Theme and preference fallbacks**
   - Add light/dark tokens, restrained project colors, 44-pixel hit areas, reduced-motion,
     reduced-transparency, and increased-contrast fallbacks.
   - Verification: automated screenshots for both themes and reduced-motion behavior checks; these
     are evidence inputs, not the human visual verdict.

7. **Checker, Reviewer, and human handoff**
   - Run existing Bootstrap verifiers plus the Slice 0 unit, browser, accessibility, and build
     checks.
   - Dispatch an independent Reviewer over contract, diff, test evidence, and visual artifacts.
   - Keep the Goal at `WAITING_HUMAN` until desktop/touch/keyboard UAT and the visual/feel verdict
     are recorded.

## Verification Steps

- Existing regression: `rtk pnpm run test`
- Type safety: `rtk pnpm run typecheck`
- New commands to activate in `loop/VERIFIERS.md` only after real evidence:
  - web unit/component tests;
  - production build;
  - browser interaction tests for pointer, keyboard, cancel, and reduced motion;
  - automated accessibility scan;
  - deterministic light/dark screenshot capture.
- Evidence locations:
  - automated status and RED/GREEN receipts: `specs/002-interaction-prototype/tasks.md`;
  - screenshots and short drag recording: contract-selected artifact directory;
  - human desktop/touch/keyboard and visual verdict: `specs/002-interaction-prototype/uat.md`.

## Risks and Mitigations

- **Prototype architecture leaks into persistence.** Keep the fixture adapter replaceable and ban
  browser imports of the file repository with an executable boundary test.
- **Drag implementation outruns keyboard semantics.** Land semantic grid and typed move command
  before either input behavior; pointer and keyboard must share the same command.
- **A polished shell falsely implies persistence or MVP completion.** Label fixture mode in the UI
  and keep persistence, undo, CRUD, AI, and offline behavior explicit non-goals.
- **Automated screenshots become a taste verdict.** Require separate human UAT and record concrete
  corrections instead of converting pixel stability into aesthetic approval.
- **Touch is deferred until too late.** Require one real touch-device move before Slice 0 closure,
  as already required by the product plan (`定制日程管理 Web 站产品规划-v0.1.md:332`).

## Planning Decisions Still Requiring Human Acceptance

- Accept Slice 0 as the next product slice after Bootstrap 001 closes.
- Confirm that a fixture-only prototype is preferred before real JSON persistence.
- Provide or identify the original reference screenshot if visual fidelity to it is a required UAT
  criterion; otherwise the textual visual contract remains the source of truth.

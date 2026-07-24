# 002 Tasks And Evidence

| Unit | Status | Evidence |
| --- | --- | --- |
| 002.0 Contract and execution hold | STARTED 2026-07-24 | User authorized start; web-runtime baseline locked in `baseline.md` |
| 002.1 Route composition and fixture matrix | GREEN 2026-07-24 | `web/` pnpm workspace, `GET /prototype`, fixture matrix (3 projects x 28 day columns, 5 nodes) + inspector; route smoke PASS; CLI 14 tests PASS; CLI + web typecheck PASS |
| 002.2 Typed action seam and pointer move | GREEN 2026-07-24 | Typed `move_item` + `ScheduleAdapter` seam; dnd kit pointer drag (1:1, grab offset, 8px hysteresis, DragOverlay lift) + Motion spring settle; no velocity handoff. Tests: valid drag + invalid-drop no-op PASS |
| 002.3 Keyboard-equivalent move | GREEN 2026-07-24 | Keyboard grab state + `handleNodeKeyDown` (Space grab/commit, arrows move target, Escape cancel) reusing the same `move_item` seam. Grab-mode only; roving focus deferred to 002.4b |
| 002.4 Accessibility, themes, preference fallbacks | GREEN 2026-07-24 | 002.4a: non-color status (aria-label + shape glyph), 44x44 hit areas, light/dark themes (next-themes + toggle + CSS vars), reduced-motion/transparency/contrast fallbacks, apple-design translucency + typography. 002.4b: roving tabindex on gridcells (one tab stop, arrow nav with edge clamp, Space grabs node in focused cell, focus follows commit), @axe-core/playwright scan (0 serious/critical, light + dark), light/dark screenshots. 14 e2e + CLI 14 + typechecks PASS |
| 002.5 Checker, Reviewer, and human UAT | Checker ALL GREEN + Reviewer PASS 2026-07-24; human UAT WAITING_HUMAN | Checker: independent re-runs, acceptance 1-6 mapped to evidence, item 7 pending-human, SATISFIED_CANDIDATE. Reviewer: PASS low risk, Goal trust PASS, 5 low follow-ups (see notes). Human UAT: record in `uat.md` |

## 002.5 Checker / Reviewer Notes (2026-07-24)

- Checker (independent agent, read-only): ALL GREEN for acceptance 1-6 — re-ran e2e 14/14 twice,
  CLI 14/14, both typechecks, hook smoke, skill validate, L0 audit; verified zero `src/storage`
  imports in `web/`; screenshots regenerate byte-identical; SATISFIED_CANDIDATE, item 7
  pending-human.
- Reviewer (independent agent, read-only): PASS, low risk, Goal trust PASS. Frozen scope verified
  (no remotes, no persistence/CRUD/AI/MCP code, fixture state only in React useState).
- Reviewer follow-ups (all low, none gating 002):
  1. `next build` fails on multi-lockfile root inference — repair via `turbopack.root` before any
     production-build unit (tasks.md 002.1 note corrected to scope "cosmetic" to `next dev`).
  2. STATE/CURRENT/VERIFIERS annotations refreshed at this Record step.
  3. No aria-live announcer for move events; inspector association is a labeled region — human UAT
     (keyboard leg) judges whether move feedback suffices; if not, add visually-hidden
     `aria-live="polite"` + `aria-controls` in a later slice.
  4. Adapter contract test in the narrow sense deferred to Slice 1's real adapter (substance met
     by e2e dispatch proofs + isolation grep).
  5. Known edge paths for later slices: Space grabs only the first node of a multi-node cell;
     grab state latches if focus leaves the grid mid-grab (Tab). Harmless to data; observe in UAT.

## 002.4b Notes (2026-07-24)

- Roving tabindex: exactly one gridcell is the grid's tab stop (starts on the first cell with a
  node); node chips are `tabIndex={-1}` and are operated through their cell. Arrow keys move cell
  focus with edge clamping; `:focus-visible` outline on cells. Space on a focused cell grabs its
  first node (reconciled 002.3 grab mode); on commit, focus follows the node to the target cell.
  `web/e2e/keyboard-move.spec.ts` updated to focus the cell and assert focus-follow.
- Test-design lesson: first fixture node sits at day index 2 (2026-07-22), not the left edge —
  edge-clamp assertions must navigate to the true boundary (2026-07-20).
- axe: `@axe-core/playwright` scan of `/prototype` in light + dark themes; 0 serious/critical.
- Screenshots: `specs/002-interaction-prototype/screenshots/prototype-{light,dark}.png` via
  `web/e2e/screenshots.spec.ts`; `devIndicators: false` keeps dev-server captures clean.
- Evidence: `grid-focus.spec.ts` (2), `a11y-scan.spec.ts` (1), `screenshots.spec.ts` (1) added;
  e2e 14/14, CLI 14/14, root + web typecheck PASS.

## 002.4a Post-UAT Layout Fix (2026-07-24)

- Bug (found in human UAT): node chips sized to content overflowed their 72px day cells.
- Fix (tag adapts to cell, not cell to tag — per-row independent grids would misalign day columns):
  `.node` `max-width: 100%`; `.node-title` truncates (`min-width: 0`, ellipsis, nowrap);
  `.node-status` `flex-shrink: 0`; full title preserved via `aria-label` + `title` hover tooltip
  and the unconstrained DragOverlay.
- Evidence: new `web/e2e/matrix-layout.spec.ts` (chips within cell bounds; day columns aligned
  across rows) RED → GREEN; e2e 10/10, CLI 14/14, root + web typecheck PASS.

## 002.4a Notes

- Non-color status: each node has `aria-label="<title>, <kind>, <status>"` and a shape-based status
  glyph (○ planned / ◐ in progress / ● done). Status is not conveyed by color alone.
- 44x44 hit areas: `.node` and `.theme-toggle` have `min-height/min-width: 44px`.
- Themes: `next-themes` (attribute=class, defaultTheme=light, no system) via `ThemeProvider` in
  `layout.tsx`; `ThemeToggle` button; CSS variables on `:root` / `.dark`. `<html suppressHydrationWarning>`.
- apple-design §12 materials: toolbar + inspector are translucent (`backdrop-filter`); §14 fallbacks:
  `prefers-reduced-motion` (no transform/transition), `prefers-reduced-transparency` (solid surfaces),
  `prefers-contrast: more` (borders). §15 typography: system font, tabular-nums dates, negative
  tracking on titles.
- 002.4b will add: roving tabindex on gridcells (one tab stop, arrow focus nav - the ARIA grid model
  from acceptance #4), `@axe-core/playwright` scan (no serious/critical), light/dark screenshots.

## 002.3 Notes

- Keyboard move reuses the `move_item` seam (same `adapter.moveItem` as pointer).
- Grab-mode only for 002.3; cell-to-cell focus/roving is 002.4b.

## 002.2 Notes

- Seam: `web/app/actions.ts`. Bug found by no-op test + fixed: custom `collisionDetection` accepts
  only cells in the matrix visible viewport. DndContext `id` fixed a hydration mismatch.
- Feel (UAT, 002.5): pointer-down lift, 1:1, critically-damped spring settle; no momentum (plan §6.1).

## 002.1 Notes

- Web app isolated in `web/`; root CLI untouched. No `src/storage/json-files.ts` import.
- Root `vitest.config.ts` scopes vitest to `tests/**`, excludes `web/**`.
- Known deferred: Next "multiple lockfiles" turbopack warning — cosmetic for `next dev` only.
  Checker 002.5 proved `pnpm --filter web run build` FAILS on it (wrong workspace root inference,
  bogus typescript auto-install, worker exit 1). Repair: `turbopack.root` in `web/next.config.ts`,
  due no later than the unit that activates the production-build capability.

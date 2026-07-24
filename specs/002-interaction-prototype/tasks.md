# 002 Tasks And Evidence

| Unit | Status | Evidence |
| --- | --- | --- |
| 002.0 Contract and execution hold | STARTED 2026-07-24 | User authorized start; web-runtime baseline locked in `baseline.md` |
| 002.1 Route composition and fixture matrix | GREEN 2026-07-24 | `web/` pnpm workspace, `GET /prototype`, fixture matrix (3 projects x 28 day columns, 5 nodes) + inspector; route smoke PASS; CLI 14 tests PASS; CLI + web typecheck PASS |
| 002.2 Typed action seam and pointer move | GREEN 2026-07-24 | Typed `move_item` + `ScheduleAdapter` seam; dnd kit pointer drag (1:1, grab offset, 8px hysteresis, DragOverlay lift) + Motion spring settle; no velocity handoff. Tests: valid drag + invalid-drop no-op PASS |
| 002.3 Keyboard-equivalent move | GREEN 2026-07-24 | Keyboard grab state + `handleNodeKeyDown` (Space grab/commit, arrows move target, Escape cancel) reusing the same `move_item` seam. Grab-mode only; roving focus deferred to 002.4b |
| 002.4 Accessibility, themes, preference fallbacks | 002.4a GREEN 2026-07-24; 002.4b PENDING | 002.4a: non-color status (aria-label + shape glyph), 44x44 hit areas, light/dark themes (next-themes + toggle + CSS vars), reduced-motion/transparency/contrast fallbacks, apple-design translucency + typography. 8 e2e + CLI 14 + typechecks PASS. 002.4b: roving tabindex on gridcells (reconcile with 002.3), @axe-core/playwright scan, light/dark screenshots |
| 002.5 Checker, Reviewer, and human UAT | NOT STARTED | Automated evidence plus separate desktop/touch/keyboard/visual UAT |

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
- Known deferred: Next "multiple lockfiles" turbopack warning (cosmetic).

## Why

`weekStart` is a first-class workspace field and every week-shaped view honors it (008.2, 009.1),
but the app offered no way to change it: the settings surface carried exactly one field (每日容量),
and every way a workspace came into existence wrote `weekStart: "monday"`. Slice 010 closed that
gap in two steps — 010.1 gave the workspace a **write path** (`PATCH /api/workspace` accepts
`weekStart`), and this change gives it the **control**: a 周起始 field in the settings popover that
already exists.

Without the control the write path is unusable from the app, and the truth layer's "the week start
cannot be changed (open gap)" scenario stays open.

## What Changes

- The settings popover gains a second field, 周起始, as a native `<select>` with the two options
  周一 / 周日 — the repo's existing pattern for a two-option choice (six instances in the inspector
  and the new-node popover), and no new dependency.
- The field commits on change. The app then **re-reads the state from the server**, because the
  matrix's 28-day window is computed server-side (`/api/state`) and the month grid, week agenda and
  timeline read the week start out of the same payload. What lands on screen is the server's
  answer, not the click.
- A commit the server refuses shows the popover's existing inline `role="alert"` error, names the
  field, and leaves the last committed value in place — nothing is persisted.
- The settings popover stays **closed by default**, so the locked 002 baseline PNGs do not move. A
  pin asserts the settings dialog is absent on load, so a later slice cannot quietly open it by
  default and invalidate that baseline.
- The capability's truth changes: the "cannot be changed (open gap)" requirement is renamed and
  rewritten, and the settings-surface requirement gains the week-start scenarios.

## Capabilities

### New Capabilities

None. `workspace-settings` already exists — it was added at slice 010's contract acceptance — and
this change modifies it rather than creating a second one.

### Modified Capabilities

- `workspace-settings`: the week start becomes changeable from the settings surface, and the
  surface's scenarios cover persisting it and refusing it.

## Impact

- Code: `web/app/components/settings-popover.tsx` (the 周起始 field), `web/app/prototype/workspace.tsx`
  (the field's props and the server re-read after the commit), `web/app/lib/strings.ts` (the zh-CN
  strings), `web/app/globals.css` (the `.popover-field select` rule that mirrors `.popover-field
  input`).
- Tests: `web/e2e/week-start-setting.spec.ts` (new — the behavior, the refused commit, the
  closed-by-default pin, the 周一 control and the control's own accessibility), `web/e2e/a11y.spec.ts`
  (the axe scan with the popover open).
- Truth layer: `openspec/specs/workspace-settings/spec.md` — the requirement renamed and rewritten
  through this change's archive.
- Not touched: the schema (no `schemaVersion` bump), the union's single declaration
  (`web/app/lib/week-start.ts`), the 28-day window's length, the weekend styling, the fresh
  workspace defaults, the CLI, the 002 baseline PNGs, and `docs/prd/`.

# 010 Week Start Reachability (Slice 8)

status: accepted
accepted_on: 2026-10-21
execution_authority: STARTED 2026-10-21 (human accepted the contract as drafted on 2026-10-21,
  after the direction was settled the same day — Direction 2, make `weekStart` reachable. The
  parallel session that drafted the competing team-project-workbench proposal has been rolled back
  by the human; that proposal is not part of this slice, and its leftover files under `docs/prd/`
  are outside this slice's scope)
proposed: 2026-10-20
source: Slice 009 close-out Product Re-entry (2026-10-20, `0adb6f9` + the decision commit) → the human
selected **Direction 2 — make `weekStart` reachable** on 2026-10-20, after the 010 re-entry review at
`.omx/drafts/2026-10-20-slice-010-product-reentry.md` surfaced the candidate and a parallel thread had
drafted a competing, larger proposal (the team-project-workbench PRD). The human picked this one.

> **Orchestrator note (2026-10-21, at acceptance).** The human accepted the contract **as drafted** —
> the two-unit split (010.1 the write path, 010.2 the field in the existing settings popover), the
> placement inside `SettingsPopover` rather than a new toolbar control, the consequence that the
> locked 002 baseline PNGs do **not** move because that popover is closed in the captured view, the
> "settings changes are not undoable" semantics, and the Deferred table as written. Two facts from the
> implementation were corrected *before* acceptance, against the re-entry review's original framing:
> the app already had a workspace-settings surface (`SettingsPopover`, 005.6, carrying 每日容量), and
> that surface renders only when its anchor is set — so 010 adds one field instead of building a
> control, and needs no baseline re-capture.

## Outcome

The Sunday week start that slices 008.2 and 009 made correct stops being unreachable code. Right now
**every** way a workspace comes into existence hardcodes `weekStart: "monday"`
(`web/app/api/state/route.ts:26` for a fresh workspace, `web/app/api/seed-fixtures/route.ts:77` for
the fixture workspace, `src/cli/main.ts:50` for the CLI's `init`), and `PATCH /api/workspace` accepts
exactly one field — `dailyCapacityMinutes`. So a user cannot produce a Sunday workspace, cannot see
one, and cannot be affected by the cross-view consistency work 008.2 and 009 delivered.

010 gives the workspace a week-start **write path** and puts a **week-start control into the settings
popover that already exists** (005.6's `SettingsPopover`, which today carries one field: 每日容量). One
new field, one new write path, no new view, no schema change, no new dependency — and **no change to
the default captured view**, so the locked 002 baseline PNGs do not move.

## Accepted Scope

Two bounded units, executed one at a time. Each may shrink but never grow its pinned scope without an
orchestrator note.

### 010.1 The workspace write path accepts a week start

(Candidate A's server half.)

- **The gap.** The write path exists and is proven by a sibling field: `setDailyCapacityMinutes`
  (`packages/core/src/application/schedule-service.ts:448`) reads the workspace, writes the field back
  through `writeWorkspaceFile` (which re-parses with `workspaceSchema`, so an invalid value throws
  before any write), and `PATCH /api/workspace` exposes it. `weekStart` has **none** of that: no core
  setter, no route branch, no adapter method. `setAiWritePolicy`
  (`packages/core/src/application/schedule-service.ts:223`) is the same shape — a core setter with no UI.
- **The fix.** A core `setWeekStart(root, weekStart)` mirroring `setDailyCapacityMinutes` exactly;
  `PATCH /api/workspace` accepts `weekStart` alongside the existing field (both optional, at least one
  required, an invalid value rejected with 400 and **no write**); an adapter method mirroring
  `updateDailyCapacity` (`web/app/adapters/http-adapter.ts:211`); and the prototype's
  `commitWeekStart`, mirroring `commitDailyCapacity` (`web/app/prototype/workspace.tsx:349`) —
  including its **settings semantics**: a week-start change is a workspace setting, not an item
  mutation, so it is **not** pushed onto the undo stack ("settings changes are re-made, not undone",
  the 005.6 comment on that very function).
- **What must NOT move.** No schema change — `weekStart: z.enum(["monday", "sunday"])` is already
  first-class (`packages/core/src/domain/workspace.ts:50`), and no `schemaVersion` bump. No change to
  the matrix's 28-day window length, to the day-of-week-based weekend styling
  (`web/app/components/schedule-matrix.tsx:41`), to the week-start day math
  (`web/app/lib/week-start.ts`), or to the one union declaration (`web/app/lib/week-start.ts:25`). No
  change to `defaultTimeZone`, `aiWritePolicy`, `stages`, `name`, or the item/project data files.
- **Why this is a unit and not a rider.** The API is a public contract on its own: a client can set
  the week start and see it come back, and the persistence is pinned independently of the UI. Its
  consumer — the settings field — lands in 010.2, inside this same slice, so the path is not left
  dangling.
- **RED/TDD:** RED — an API-level pin that `PATCH /api/workspace {"weekStart":"sunday"}` succeeds and
  that `GET /api/state` then reports `weekStart: "sunday"`. Today the route answers **400**
  ("dailyCapacityMinutes must be a positive integer"), so the red is assertion-level, not a build
  error. GREEN — the core setter, the route branch, the adapter method. Plus a mutation proof: a
  PATCH that accepts the field but does not persist it turns the pin red, and an invalid value
  (`"saturday"`) must return 400 and leave the stored workspace untouched.
- **No scope growth:** no UI in this unit (the field is 010.2), no CLI flag, no change to the
  fresh-workspace defaults, no new npm dependency, and no OpenSpec truth-layer change — 010.1 changes
  no user-visible behavior, and the truth layer describes what a user can see.

### 010.2 The settings popover gains a week-start field

(Candidate A's client half.)

- **The gap.** The app already has a workspace-settings surface — `SettingsPopover`
  (`web/app/components/settings-popover.tsx`, 005.6), opened by the 设置 button
  (`strings.settings.open`), rendered with `label`/`role="dialog"` through the shared `Popover`. It
  carries exactly one field, 每日容量, and its pattern is a `<label className="popover-field">` with
  an input, plus a `role="alert"` error line for invalid input. A week start is a second workspace
  field with no place to live; `setAiWritePolicy` is a third with no UI at all.
- **The fix.** A second field in that popover — 周起始, with the two options 周一 / 周日 — committed
  through `commitWeekStart`. It is a labeled two-option control, implemented as a native `<select>`:
  that is this repo's existing pattern for a two-option choice (six instances in
  `web/app/components/inspector.tsx` and `web/app/components/new-node-popover.tsx`, all already
  covered by the axe scans) and it needs **no new dependency** (the 002 baseline lists
  `@base-ui-components/react` as a deferred RC and `cmdk` as a later slice). The house label pattern is
  `<label className="popover-field">{label}<select>…</select></label>` — note that the popover's CSS
  styles `.popover-field input` specifically (`web/app/globals.css:576`), so a
  `.popover-field select` rule mirroring it is part of the work, or the control renders unstyled.
  Every user-facing string comes from `web/app/lib/strings.ts` in zh-CN (the `strings.settings`
  group); no hardcoded literals. The popover's existing error handling (inline `role="alert"`, never
  persisted) is the pattern for a rejected value.
- **What the user sees.** With the workspace on 周日, the matrix's 28-day window starts on Sunday and
  runs Sunday→Saturday four times, and the month grid, week agenda and timeline agree — they have
  honored `workspace.weekStart` since 008.2, and the matrix since 009.1. Under 周一 everything is
  exactly as it is today. The window's **length** (28 days) never changes; only its first day moves.
  The field commits on change and the app re-reads the week start from the server's answer rather
  than assuming it.
- **The 002 baseline PNGs do NOT move.** The settings popover renders only when its anchor is set
  (`{settingsAnchor ? <SettingsPopover … /> : null}`, `web/app/prototype/workspace.tsx:1917`), so it is
  **closed** in the captured view — the 002 screenshot capture (`web/e2e/screenshots.spec.ts`) loads
  `/prototype` and captures without opening it. 010 therefore adds no chrome to the captured view and
  the locked baseline stays valid; there is no re-capture and no rewrite of 002's UAT evidence. A pin
  asserts the settings dialog is **absent on load**, so that a later slice cannot quietly open it by
  default and invalidate the baseline.
- **RED/TDD:** RED — an e2e that opens the 设置 popover, picks 周日, and asserts the matrix's first
  column is the Sunday of the current week. Today the popover has no week-start field, so the
  locator resolves to zero elements and the assertion fails (assertion-level, not a build error).
  GREEN — the field, the commit, the state update. Plus a mutation proof: a control that renders the
  right options but does not commit turns the window pin red while the 周一 control stays green.
- **Accessibility is part of the acceptance, not a follow-up:** the new field has an accessible name,
  is keyboard-operable, and the prototype with the settings popover **open** passes the axe scan at
  critical/serious severity (`web/e2e/a11y.spec.ts` gains a scan covering the open popover with the
  new field).
- **The truth layer gains the capability.** The behavior "the workspace's week start can be set from
  the settings popover" belongs to a capability the truth layer does not yet carry — the current three
  are `matrix-view`, `rollover`, `timeline-view`, all views. 010 adds the OpenSpec capability spec
  `openspec/specs/workspace-settings/spec.md` (current truth, naming the open gap it closes), through
  the change-proposal → archive route the repo already uses, so the truth files are updated exactly
  once.

## Deferred — explicitly NOT in this slice

Each item below is deliberately excluded, with the reason, so the exclusion is a decision rather than
an omission:

| Item | Why deferred |
| --- | --- |
| Exposing the other unwired workspace fields (`aiWritePolicy`, `defaultTimeZone`) | `setAiWritePolicy` has a core setter and no UI, exactly like `weekStart` had. Surfacing it is a **policy** question ("manual each" vs "auto apply"), not a reachability one; it belongs to the AI-write-policy work. |
| A general settings panel | 010 adds one field to the popover that already exists. Replacing that popover with a settings surface is a UI investment this slice does not need. |
| A CLI flag for the week start | `src/cli/main.ts:50` hardcodes `monday` as the **default** for a newly initialized workspace, which is correct as a default (monday is the schema's first value and the historical behavior). Not being able to *choose* sunday from the CLI is a gap, but the CLI surface is a separate unit with its own acceptance. |
| Changing the fresh-workspace defaults | `web/app/api/state/route.ts:26` and `web/app/api/seed-fixtures/route.ts:77` write `weekStart: "monday"` because that is the default for a brand-new workspace. Changing the default is a product decision (what should a new workspace start on?) and is not needed for reachability: the user flips it in one click after creation. |
| The team-project-workbench proposal | A parallel, larger direction drafted on 2026-10-20 at `docs/prd/2026-10-20-team-project-workbench-prd.md`, still a pending proposal. The human chose 010 over it; it is not in this slice's scope, and 010 must not touch `docs/prd/`. |
| The PRD §12 capability gaps | Cross-view search/filter, virtualization, mobile agenda, DST/timezone — they need PRD re-confirmation first, because the PRD is a historical source that no longer exists on this machine. |
| The suspended `nested-interactive` a11y finding | Measured, declined and suspended by human decision on 2026-10-20. Re-opening it is a product decision, not a cleanup task. |
| The three correct-but-unpinned truth-layer scenarios | Recorded by 009.2's Checker (an outside click not dismissing the rollover dialog; 改期明天 moving a span's end; 标记完成 preserving the dates). They are true today and unproven, but they are a different capability and not this unit's subject. |

## Non-goals

- No schema change and no `schemaVersion` bump; `weekStart` is already first-class.
- No new view, no new npm dependency, no new settings surface, no change to the 28-day window length,
  no rewrite of the day-of-week-based weekend styling, no change to the week-start day math, and no
  second declaration of the `"monday" | "sunday"` union (it stays in `web/app/lib/week-start.ts:25`).
- No change to the captured default view, and therefore **no re-capture of the 002 baseline PNGs**.
- No general settings panel, and no undo-stack entry for a settings change.
- No cross-view search/filter, no virtualization, no mobile agenda, no DST/timezone work, no team
  dimension, no board view, no agent/CLI work, no MCP.
- No OpenSpec backfill of slices 001–007; the truth layer gains only what 010 delivers.
- No mobile, AI, sync, deploy or push.

## Source Of Truth And Assumptions

- The accepted product truth is the accepted slice specs plus the recorded decisions. The PRD
  (`定制日程管理 Web 站产品规划-v0.1.md`) is **historical** — it drove slices 001–007, was never
  maintained, and no longer exists on this machine. Nothing in this contract depends on it.
- The week-start truth is the core schema (`packages/core/src/domain/workspace.ts:50`) and the one
  web declaration (`web/app/lib/week-start.ts:25`); the 008.2 and 009.1 deliveries are the reference
  for how the week-shaped views agree.
- **Assumption:** "reachable" means reachable *from the app*. The API is the app's own contract; the
  CLI's `init` default stays `monday` (see Deferred).
- **Assumption:** a settings change is not undoable. The 005.6 comment on `commitDailyCapacity` is the
  precedent and the semantics 010 mirrors.
- **Assumption:** the settings popover stays closed by default, so the locked 002 baseline keeps
  matching the app. It is the reference 008 and 009 used for "the matrix must not move", and 010 does
  not invalidate it — which is why "the settings dialog is absent on load" becomes a pin.
- The 007 rollover evidence and the 009 evidence are unchanged by 010.

## Objective Acceptance

1. **Reachable:** a user can set the workspace's week start to 周日 from the settings popover; the
   choice is written to `workspace.json` and survives a reload; the app renders the new value.
2. **Agreement:** with the workspace on 周日, the matrix's 28 columns start on Sunday and run
   Sunday→Saturday four times, and the month grid, week agenda and timeline agree with it; with
   周一, every view is exactly as it is today. The 009.1 window pins pass under both starts.
3. **Write path:** `PATCH /api/workspace` accepts `weekStart`; an invalid value returns 400 and writes
   nothing; `GET /api/state` returns the stored value. A PATCH that accepts the field without
   persisting it fails the persistence pin.
4. **No regression of the frozen scope:** no schema change, no new dependency, no new view, no change
   to the window length, the weekend styling, the day math, or the single union declaration.
5. **Settings semantics:** a week-start change is not an undoable item mutation and does not touch
   the item/project files.
6. **Localization:** the new chrome's strings come from `strings.ts` in zh-CN; no hardcoded
   user-facing literal.
7. **Accessibility:** the new field has an accessible name, is keyboard-operable, and the prototype
   with the settings popover open has no critical/serious axe findings.
8. **The 002 baseline is untouched:** the captured default view is unchanged — a pin asserts the
   settings dialog is absent on load — and `specs/002-interaction-prototype/screenshots/` is
   byte-identical before and after the slice.
9. **Regression:** root vitest, three typechecks, the full Playwright suite and the `.next-gate`
   production build pass; the final `git status --porcelain` is empty; `web/next-env.d.ts` still
   imports `./.next/dev`; 3210 is untouched (the human UAT dev server) and 3211 is free afterwards.
10. **Truth layer:** `openspec/specs/workspace-settings/spec.md` carries the delivered behavior, added
    through an archived change proposal, and `openspec validate --specs` passes.

## RED/TDD Plan (unit order)

- **010.1** RED (API-level: `PATCH {"weekStart":"sunday"}` today returns 400 → assertion-level red)
  → GREEN (core `setWeekStart` + the route branch + the adapter method + `commitWeekStart`, mirroring
  `setDailyCapacityMinutes` / `updateDailyCapacity` / `commitDailyCapacity`) → mutation proof (a PATCH
  that does not persist turns the pin red; an invalid value must 400 and write nothing) → **no**
  truth-layer change in this unit (no user-visible behavior changes).
- **010.2** RED (e2e: the settings popover has no week-start field → the locator resolves to zero
  elements and the assertion fails) → GREEN (the field + the commit + the state update) → mutation
  proof (a control that renders but does not commit turns the window pin red while the 周一 control
  stays green) → the axe scan for the open settings popover → the "settings dialog absent on load"
  pin that protects the 002 baseline → the `workspace-settings` change proposal archived so the truth
  file is updated.

## Verification

The gates in `loop/VERIFIERS.md` (the 010 section is added at the Contract Gate) are the whole gate:
root regression, three typechecks, full Playwright, the production build gate, plus the 008.1
write-isolation checks (`git status --porcelain` empty, `web/next-env.d.ts` still importing
`./.next/dev/types/routes.d.ts`) — those still run, because 010 touches files a build touches.

The e2e gate remains self-isolating (port 3211, `.local-data/e2e-workspace`, `.next-e2e`); the UAT dev
server on 3210 and `.local-data/default-workspace` must never be touched. The screenshot capture stays
outside the default suite and must not run during 010 — the captured view does not change.

## Delivery Boundary

- 010 is executed on `main` with the same Builder → Checker → Reviewer separation as 008 and 009, one
  unit at a time, and every unit's evidence lands in `specs/010-week-start-reachability/tasks.md`.
- No push, no deploy, no release: commits stay local until the human asks.
- The Contract Gate deliverables are: this spec, the 010 section in `loop/VERIFIERS.md`, the evidence
  ledger `specs/010-week-start-reachability/tasks.md`, and the OpenSpec capability spec
  `openspec/specs/workspace-settings/spec.md` (current truth, added by archiving the 010.2 change
  proposal) — so the capability-truth layer carries the delivered behavior instead of describing the
  old truth.

# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/010-week-start-reachability/spec.md
contract_anchor: Accepted Scope
current_unit: 010.1
state: UNIT_IN_PROGRESS
verifier: loop/VERIFIERS.md
verifier_anchor: 010-week-start-reachability
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: (1) A user can set the workspace's week start to 周日 from the settings popover; it
  is written to `workspace.json`, survives a reload, and the app renders the new value. (2) With 周日
  the matrix's 28 columns start on Sunday and run Sunday→Saturday four times, and the month grid, the
  week agenda and the timeline agree; with 周一 every view is exactly as it is today. (3)
  `PATCH /api/workspace` accepts `weekStart`; an invalid value returns 400 and writes nothing;
  `GET /api/state` reports the stored value; a PATCH that accepts the field without persisting it
  fails the pin. (4) No schema change, no new dependency, no new view, and no change to the 28-day
  window length, the day-of-week weekend styling, the week-start day math, or the single
  `"monday" | "sunday"` declaration. (5) A week-start change is not an undoable item mutation and
  does not touch the item/project files. (6) The new field's strings are zh-CN from `strings.ts`; it
  has an accessible name, is keyboard-operable, and the axe scan with the popover open has no
  critical/serious findings. (7) The captured default view is unchanged — a pin asserts the settings
  dialog is absent on load — and the 002 baseline PNGs stay byte-identical. (8) The
  `workspace-settings` truth layer carries the delivered behavior, added through an archived change
  proposal. (9) root vitest + 3 typechecks + full playwright + `.next-gate` build pass, with a final
  empty `git status --porcelain`, `web/next-env.d.ts` still importing `./.next/dev`, 3210 untouched
  and 3211 free.
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: Slice 8 (010) only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 9b13264
merge_target: main
frozen_scope: per the accepted 010 contract; exactly one core setter, one route field, one adapter
  method, one field in the EXISTING settings popover, plus their pins; no schema change and no
  `schemaVersion` bump; no new dependency; no new view; no general settings panel; no change to the
  28-day window length, the day-of-week weekend styling, the week-start day math, or the single
  union declaration; no re-capture of the 002 baseline PNGs (the settings popover is closed in the
  captured view); no CLI flag and no change to the fresh-workspace defaults; no `aiWritePolicy` /
  `defaultTimeZone` controls; no cross-view search/filter, no virtualization, no mobile agenda, no
  DST/timezone work, no team dimension, no board view, no agent/CLI or MCP work; nothing from
  `docs/prd/` (the team-project-workbench proposal was rolled back by the human and is out of scope);
  no `nested-interactive` fix (suspended by human decision); no OpenSpec backfill of slices 001–007;
  no mobile/AI/sync/deploy/push.
evidence_location: specs/010-week-start-reachability/tasks.md
goal_gate: slice 010 — **PENDING, no verdict claimed.** The contract was accepted on 2026-10-21 and
  the first unit has not been built yet; the Goal Gate needs candidate + Checker evidence + Reviewer
  trust review + limits. Slice 009's outcome, for provenance only: **SATISFIED 2026-10-20, no item
  waived** — the slice-level Reviewer trust audit was PASS with `Goal trust: PASS` and no code
  defect; acceptance item 4's reading was confirmed by the human the same day (the criterion was NOT
  narrowed and the contract was NOT re-written to make it pass). Slice 008's outcome, for provenance
  only: SATISFIED with ONE ITEM WAIVED BY THE HUMAN — the `nested-interactive` a11y entry STAYS OPEN
  by human decision, so that predicate item is WAIVED, not met. Evidence:
  specs/009-view-consistency-completion/tasks.md.
next: **Slice 010 is OPEN and accepted** (`9b13264` + the acceptance commit). Unit order:
  **010.1** then **010.2**. 010.1 — the workspace write path: a core `setWeekStart` mirroring
  `setDailyCapacityMinutes` (`packages/core/src/application/schedule-service.ts:448`), `PATCH
  /api/workspace` accepting `weekStart` alongside `dailyCapacityMinutes`, an adapter method
  mirroring `updateDailyCapacity` (`web/app/adapters/http-adapter.ts:211`), and the prototype's
  `commitWeekStart` mirroring `commitDailyCapacity`
  (`web/app/prototype/workspace.tsx:349`) — including the "settings are not undoable" semantics. It
  changes no user-visible behavior, so the truth layer does not change in this unit. 010.2 — a 周起始
  field in the settings popover that ALREADY EXISTS (`SettingsPopover`, 005.6 — it carries 每日容量
  today), as a native `<select>` (the repo's existing pattern for a two-option choice), with
  zh-CN strings from `strings.ts`, the e2e pins, the axe scan for the open popover, the "settings
  dialog absent on load" pin that protects the 002 baseline, and the `workspace-settings` change
  proposal archived so the truth file is updated. RED/TDD per the contract's plan: RED 1 (API-level:
  `PATCH {"weekStart":"sunday"}` answers 400 today → assertion-level red) → GREEN 1 (the write path)
  → mutation proof (a PATCH that does not persist turns the pin red; an invalid value must 400 and
  write nothing) → RED 2 (e2e: the popover has no week-start field → the locator resolves to zero
  elements) → GREEN 2 (the field) → mutation proof (a control that renders but does not commit turns
  the window pin red while the 周一 control stays green). Builder preflights and invokes the `tdd`
  skill per `loop/spec-flow.md`, quotes an observable RED, then implements minimum GREEN.
  Independent Checker proves acceptance; Reviewer audits the claim. Any unit that cannot produce a
  quoted RED, or any gate that would require weakening an existing assertion, returns to Open Loop
  instead of proceeding.

A pin is only a pin if it stays true after the calendar moves. 008.4's first draft passed today and went
red in January 2027 because its dates were computed from "last day of month + 1" instead of read out of
the grid that actually rendered; derive dates from the surface under test, or freeze the clock in the
test, and prove the time-dependence with a frozen-clock run rather than reasoning about it. Related: a
red that comes from a compile error is not evidence — check what actually failed.

Two standing constraints learned in 008.1 that carry into every later unit: a gate that leaves
tracked files modified has failed even when every test passes; and unit tests asserting "if called,
it works" are not a substitute for a gate-level assertion that it is called at all.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.

# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/010-week-start-reachability/spec.md
contract_anchor: Accepted Scope
current_unit: 010.2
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
base: 94ecbae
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
goal_gate: slice 010 — **PENDING, no slice verdict claimed.** Unit **010.2 is BUILT and COMMITTED at
  `cace228`** — the 周起始 field in the settings popover — and **its gates are green on that
  candidate** (root vitest 32 files / 212 tests; root + web + core typechecks exit 0; full Playwright
  **284 passed**; `build:gate` exit 0; `openspec validate --specs` 4 passed; write-isolation
  before/after snapshots identical; `web/next-env.d.ts` + `web/tsconfig.json` unchanged with the
  distDir still importing `./.next/dev/types/routes.d.ts`; the 002 baseline PNGs byte-identical; the
  UAT dev server on 3210 still **PID 53795** and 3211 free) — and the **independent Checker returned
  `ALL GREEN` / `SATISFIED_CANDIDATE`** (no Blocker, no Major, no behavior defect; its M4 mutation
  proof and both RED shapes were re-derived independently, and its one Minor **record** finding — a
  ledger wording scope — is fixed in the ledger). **010.2 still needs the slice-level Reviewer's
  trust audit** before the slice verdict, and the slice Goal Gate follows that. Unit **010.1 is
  CLOSED as a unit**: the
  independent Checker returned `ALL GREEN` / `SATISFIED_CANDIDATE` twice (on `241c3a7` and again on the
  final candidate `e66dfee`), the Reviewer returned `PASS` / `Goal trust: PASS` with risk low and NO
  code defect, and the gates are green — **7 of the 8 literally; the write-isolation gate green in
  its OPERATIVE reading** (before/after snapshot equality, tracked tree clean). The ABSOLUTE form at
  `loop/VERIFIERS.md:16`, `test -z "$(git status --porcelain)"`, cannot pass while the out-of-scope
  untracked `docs/` directory exists — not 010.1's doing — and after this records write lands, `docs/`
  is its only remaining cause. (Gate 8 of the seven, the distDir restore, is separate and literally
  green: `web/next-env.d.ts` still imports `./.next/dev/types/routes.d.ts`.) **For unit 010.1: no item
  waived, no criterion narrowed, and the contract was NOT re-written to make anything pass** (the
  SLICE-level waiver of acceptance item 9's tree-empty clause is recorded below, and in the slice
  ledger — it is a slice-level fact, not a unit-level one). One defect
  was found and fixed inside the unit: the core
  pin's `updatedAt` assertion was timing-dependent (millisecond resolution; 20–31 collisions in 40 warm
  iterations), so the clock is now frozen and the pin asserts an exact instant (`e66dfee`). The SLICE
  Goal Gate still needs 010.2 plus candidate + Checker evidence + Reviewer trust review + limits, and
  it needs the human's ruling on the out-of-scope untracked `docs/` directory, because acceptance item
  9 requires an empty `git status --porcelain` at the slice gate. **That ruling landed on
  2026-10-21: KEEP the `docs/prd/` files and amend the gate's wording.** They are another line's
  live, still-unaccepted proposal (the PRD was rewritten that day; its README holds the only
  surviving copy of the PRD storage convention), so deleting them would destroy another line's work
  — and 010's contract forbids touching `docs/prd/` anyway. `loop/VERIFIERS.md`'s 010 section now
  carries the write-isolation gate in three forms: tracked-clean and no stray artifacts in the
  source/test paths (always applicable, and what actually protects the evidence), plus the STRICT
  empty-tree form as the slice-closure expectation. **The contract's acceptance item 9 is NOT
  re-written** — and the HUMAN WAIVED its tree-empty clause on **2026-10-21** ("豁免该项"), so slice
  010 will close as **SATISFIED WITH ONE CLAUSE WAIVED BY THE HUMAN, not SATISFIED outright**: the
  clause "the final `git status --porcelain` is empty" is WAIVED (it cannot hold while another
  line's live PRD drafts stay in the tree), while the REST of item 9 — root vitest, three
  typechecks, the full Playwright suite, the `.next-gate` production build, `web/next-env.d.ts`
  still importing `./.next/dev`, 3210 untouched and 3211 free — must be MET and verified at the
  slice gate. The waiver is recorded in the slice ledger, here, in `loop/STATE.md` and in
  `loop/VERIFIERS.md`'s 010 section, so no later reader can mistake a waived clause for a delivered
  one. Slice 009's outcome, for provenance
  only: **SATISFIED 2026-10-20, no item
  waived** — the slice-level Reviewer trust audit was PASS with `Goal trust: PASS` and no code
  defect; acceptance item 4's reading was confirmed by the human the same day (the criterion was NOT
  narrowed and the contract was NOT re-written to make it pass). Slice 008's outcome, for provenance
  only: SATISFIED with ONE ITEM WAIVED BY THE HUMAN — the `nested-interactive` a11y entry STAYS OPEN
  by human decision, so that predicate item is WAIVED, not met. Evidence:
  specs/009-view-consistency-completion/tasks.md.
next: **Slice 010 is OPEN and accepted** (`9b13264` + the acceptance commit). **010.1 is DONE**
  (`241c3a7` + `8bec3e7` + `e66dfee` + `ed2b748`; evidence in
  `specs/010-week-start-reachability/tasks.md`) — the workspace write path: a core `setWeekStart`
  mirroring `setDailyCapacityMinutes`, `PATCH /api/workspace` accepting `weekStart` alongside
  `dailyCapacityMinutes` (both optional, at least one required, all validation before any write), an
  adapter method mirroring `updateDailyCapacity`, and the prototype's `commitWeekStart` mirroring
  `commitDailyCapacity` — including the "settings are not undoable" semantics. It changed no
  user-visible behavior, so the truth layer did not change in that unit. **010.2 is BUILT and
  COMMITTED (`cace228`)** — the 周起始 field in the settings popover: a native `<select>` (the
  repo's existing pattern for a two-option choice) with the two zh-CN options 周一 / 周日, committed
  on change and CONTROLLED by the prop, with the client **re-reading the server's answer** after the
  commit (`loadState()`) because the matrix's 28-day window is computed server-side in `/api/state`
  while the month grid, week agenda and timeline read `weekStart` out of the state — a client that
  only patched its local state would move three views and not the matrix; the zh-CN strings in
  `strings.ts`; the `.popover-field select` CSS rule mirroring the input's; the e2e pins (the Sunday
  window, a refused commit, the settings dialog absent on load, the 周一 control, and the control's
  nativeness / accessible name / Tab position); an axe scan over the open popover; and the
  `workspace-settings` truth layer updated through the change-proposal → archive route (1 RENAMED +
  3 modified scenarios — the old "The week start cannot be changed (open gap)" scenario is gone,
  because 010.1 made the write path real). **010.2 is NOT yet independently verified.** Next bounded
  action: an **independent Checker** (read-only) proves 010.2's acceptance against the gates in
  `loop/VERIFIERS.md`'s 010 section, then a **slice-level Reviewer** audits whether the diff, the
  evidence and the claim are trustworthy, then the **Compound Gate**, then the **slice Goal Gate**.
  The slice verdict will be **SATISFIED WITH ONE CLAUSE WAIVED BY THE HUMAN** (acceptance item 9's
  tree-empty clause) unless a later finding says otherwise. The 010.2 RED/TDD record: RED 1 (e2e:
  the popover had no week-start field → the locator resolved to zero elements) → GREEN 1 (the field
  + the commit + the server re-read) → RED 2 (the refused commit had no `role="alert"` element) →
  GREEN 2 (inline error + revert + nothing persisted) → mutation proof M4 (a control that renders
  but does not commit turns the Sunday window pin red at `Expected "2026-07-19" / Received
  "2026-07-20"` while the 周一 control stays green) → the axe scan → the "settings dialog absent on
  load" pin → the truth file through the change-proposal → archive route. The keyboard VALUE-CHANGE
  is deliberately **NOT** pinned (headless Chromium on macOS opens the OS popup instead of moving
  the selection — a platform-dependent pin); the control's nativeness, accessible name and Tab
  position are pinned instead. **The independent Checker is DONE** — `ALL GREEN` /
  `SATISFIED_CANDIDATE`, no Blocker, no Major, no behavior defect; it re-derived the M4 mutation
  proof and BOTH RED shapes itself (M4 with 3211 confirmed free first, so the Playwright
  `reuseExistingServer` path could not skip the `.next-e2e` rebuild), re-ran every gate with counts
  (32 files / 212 tests, three typechecks, 284 Playwright, `build:gate`, `openspec` 4 passed, and
  the STRICT tree-empty form failing on `?? docs/` alone — the waived clause, reported as WAIVED and
  not met), and raised ONE Minor **record** finding, now fixed in the ledger: the "green from the
  start" wording had covered three pins, but the Checker's own pre-010.2 reconstruction gave 4 failed
  / 1 passed, so only the absent-on-load pin was green before the implementation. **Next bounded
  action:** a **slice-level Reviewer** audits whether the diff, the evidence and the claim are
  trustworthy, then the **Compound Gate**, then the **slice Goal Gate**. Any unit that cannot
  produce a quoted RED, or any gate that would require weakening an existing assertion, returns to
  Open Loop instead of proceeding. **Records:**
  the 010.1 Compound Gate learning write (`loop/LESSONS.md` — two new Active Lessons, plus two
  merged into existing ones) and the 010.1 ledger/CURRENT/STATE records went to an incremental
  Reviewer on 2026-10-21: round 1 returned BLOCK on six record findings (one high — `base` pointed
  at the wrong diff base; one fabricated figure; one misattributed evidence chain; two near-duplicate
  lessons; two understatements), round 2 returned PASS with five further non-blocking findings (the
  `base`-advance wording, two pointer ranges, a quoted command missing its pathspec, the context
  pack's byte budget, and the operative-versus-absolute phrasing), and all of them are fixed in
  `e5fe108` — the pack one completed in `94ecbae`, which caps the derived Active Lessons section and
  raises the pack budget to 64000, with the underlying bound still a deferred harness capability in
  `loop/TODO.md`. This pointer advance moves `base` to `94ecbae`, the parent of the 010.2 content
  commit `cace228`, so the 010.2 reviewer's change surface is 010.2's own work (the 008 precedent,
  `00a9672`).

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

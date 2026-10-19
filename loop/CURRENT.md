# Current Loop

project: schedule-workbench
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/008-consistency-and-integrity/spec.md
contract_anchor: Accepted Scope
current_unit: 008.3
state: UNIT_COMPLETE_NEXT_IN_PROGRESS
verifier: loop/VERIFIERS.md
verifier_anchor: 008-consistency-and-integrity
web_runtime_baseline: specs/002-interaction-prototype/baseline.md (locked 2026-07-24)
success_predicate: no product surface added. (1) A full e2e gate run leaves
  `git status --porcelain` empty and `web/next-env.d.ts` still imports `./.next/dev`; screenshot
  capture is reachable only through an explicit `capture:screenshots` entry point and never from
  a gate, hook, or CI. (2) The two `KNOWN_ISSUES` a11y entries are removed with each own scope
  proven clean. (3) Month-boundary spanning and matrix render-edge cases have e2e pins, each
  mutation-proven red. (4) With `weekStart: "sunday"` month, week, AND timeline all start on
  Sunday; 007 span-geometry pins stay green on both `monday` and `sunday`. (5) zh-CN for any new
  chrome. (6) Slice 0–5 regression green; root vitest + 3 typechecks + full playwright +
  `.next-gate` build pass, with a final empty `git status --porcelain`.
max_attempts: 3 per failing behavior
ttl_or_deadline: current development turn
budget_policy: Slice 6 (008) only
on_exhaustion: WAITING_HUMAN with failing evidence
review_context: standard
branch: main
base: 714ac24
merge_target: main
frozen_scope: per accepted scope; no new product surface; no cross-view search/filter, no
  virtualization, no mobile agenda, no DST/timezone work (Direction 2, needs PRD re-confirmation);
  no rollover panel span-range change (held pending a product call); no `weekStart` settings UI;
  no schema change to `weekStart`/`defaultTimeZone`; no 008.2 pure refactoring unless genuinely
  entangled with the weekStart fix; no 002 baseline PNG content change; no historical backfill of
  slices 001–007 into OpenSpec; no mobile/AI/sync/deploy/push.
evidence_location: specs/008-consistency-and-integrity/tasks.md
next: **008.1 is CLOSED** (`646c036`, two independent Checker rounds ALL GREEN). Continue the pinned
  unit order with **008.3** — close the two deferred accessibility findings in
  `web/e2e/a11y.spec.ts:13-24` (`color-contrast` / scope `month`, `nested-interactive` / scope
  `failure-notice`). RED is deleting each KNOWN_ISSUES entry: the axe scan must then fail with that
  exact rule id and scope. An entry may be removed ONLY when its own scope scans clean; narrowing a
  scope to silence the scan does not count as GREEN. Then 008.4 (month-boundary / matrix
  render-edge pins, mutation-proven RED), then 008.2 last (the only unit touching product layout).
  Builder preflights and invokes the `tdd` skill per `loop/spec-flow.md`, quotes an observable RED,
  then implements minimum GREEN. Independent Checker proves acceptance; Reviewer audits the claim.
  Any unit that cannot produce a quoted RED, or any gate that would require weakening an existing
  assertion, returns to Open Loop instead of proceeding.

Two standing constraints learned in 008.1 that carry into every later unit: a gate that leaves
tracked files modified has failed even when every test passes; and unit tests asserting "if called,
it works" are not a substitute for a gate-level assertion that it is called at all.

`CURRENT.md` is an operational pointer. Put behavior, architecture, acceptance, and task detail in
the accepted contract, not here.

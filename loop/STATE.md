# Loop Recovery Snapshot

## Current Checkpoint

- **Objective/contract:** Slice 9 (**011 Gantt Time Axis**) under
  `specs/011-gantt-time-axis/spec.md` — **ACCEPTED by the human on 2026-10-23, as revised.** State:
  **CONTRACT_ACCEPTED** — the slice is in the Closed Loop for unit 011.1, the product write surface
  is open (`loop/CURRENT.md` `status: contracted`), and the 011 section of `loop/VERIFIERS.md` is
  ACTIVE. The accepted form is the one whose ticks are a DRAG grid and not a drawn ruler and whose
  56px readability floor is reversed; all four Contract Gate decisions are the human's and settled.
- **What 011 is for.** The timeline (Gantt) view has two time axes that do not agree: the row axis
  carries a time (`rowLabel` → `HH:mm` for a timed block, `M/D` for a date-level item,
  `web/app/lib/timeline-layout.ts:110-114` — a patch written because the axis was invisible), and the
  column axis is seven separate cells with 4px gutters (`web/app/globals.css:1572-1577`), so a bar's
  width is NOT its duration (`barFraction` at `:132` maps 00:00–24:00 into one day cell's
  percentage; `trackOffsetCss`/`trackWidthCss` at `:188-202` add the gutters back). 011 gives the
  view **one continuous wall-clock axis** over the visible week: equal adjacent day segments, a
  undrawn tiered snapping grid (the human's decision: the ticks are draggable, not visible), a
  title-bearing vertical axis, and drag/resize on the
  same coordinate system the user reads.
- **The human's decisions (2026-10-22).** From questionnaire `ask_439ae8183b007857c9b3b336`:
  **(1) 挂钟拖拽** — dragging a timed bar moves its start instant to follow the pointer and the
  **duration is preserved**; **(2) 1h / 30min / 15min tiers, default 30min** — the tier drives both
  the snapping grid and the scale (a constant 8 CSS pixel grid step), so the finer tiers are what
  make fine adjustment possible. The
  intent source is the human's own statements (the vertical axis mixes a date and a time; there is
  no unified coordinate system; the time scale should ride the horizontal axis that carries the week
  dates), not a PRD — the human directed the spec form directly, and `docs/prd/` belongs to another
  line.
- **Why 011 is a new slice and not a reopened 010.** 010 is **CLOSED** with a recorded verdict —
  SATISFIED WITH ONE CLAUSE WAIVED BY THE HUMAN, 2026-10-21 — and its frozen scope excludes view
  changes, so reopening it would rewrite the surface its verdict was measured against. 011 carries
  `parent_contract: specs/010-week-start-reachability/spec.md` for provenance and does not touch
  010's contract, verdict, ledger or baseline.
- **What 010 delivered (for provenance; its evidence lives in its own ledger).** 010.1 — the
  workspace **write path** for `weekStart` (core `setWeekStart` mirroring `setDailyCapacityMinutes`,
  `PATCH /api/workspace` accepting `weekStart`, an adapter method, the prototype's `commitWeekStart`
  — deliberately NOT on the undo stack). 010.2 — the **周起始 field** in the settings popover (a
  native controlled `<select>` 周一/周日, the client re-reading the server's answer, the zh-CN
  strings, the `.popover-field select` rule, five e2e pins, an axe scan over the open popover, and
  the `workspace-settings` truth layer updated through change-proposal → archive). Verdicts: 010.1
  and 010.2 Checker `ALL GREEN` / `SATISFIED_CANDIDATE`; slice Reviewer `PASS` / risk low /
  **Goal trust: PASS** (7 low findings: F-1/F-2/F-6 fixed, F-7 fixed with its own mutation proof,
  F-3/F-4/F-5 deferred with their reasons); the closure write then went to an incremental Reviewer
  (round 1 BLOCK → round 2 PASS).
- **The one 010 waiver (2026-10-21, "豁免该项").** Acceptance item 9's clause "the final `git status
  --porcelain` is empty" is **WAIVED, not met** — it cannot hold while another line's live,
  still-unaccepted `docs/prd/` drafts stay in the tree, and 010's contract forbids touching them. The
  criterion text was NOT re-written; the waiver is recorded in 010's ledger, `loop/CURRENT.md`,
  `loop/STATE.md` and `loop/VERIFIERS.md`'s 010 section — deliberately NOT in the OpenSpec truth
  layer, which carries BEHAVIOR truth. The rest of item 9 is MET and verified: root vitest 32 files
  / 212 tests, three typechecks exit 0, the full Playwright suite 284 passed, `build:gate` exit 0,
  `web/next-env.d.ts` still importing `./.next/dev/types/routes.d.ts`, 3210 untouched (PID 53795) and
  3211 free. **011 therefore carries NO tree-empty clause** (the same condition holds); the
  always-applicable forms — tracked-clean and no stray artifacts in the source/test paths — are its
  gate.
- **What exists for 011 (records only — no product source yet).**
  `specs/011-gantt-time-axis/spec.md` (the ACCEPTED contract, with the mainstream tick research and
  the four gate decisions in it), `specs/011-gantt-time-axis/tasks.md` (the ledger: the 011.0
  acceptance row ACCEPTED 2026-10-23, the human's decisions recorded, the two units NOT STARTED,
  and the **map of the existing pins and truth-layer scenarios that 011 replaces or reverses**), and
  the 011 section of `loop/VERIFIERS.md` (drafted with the contract so the pointer's
  `verifier_anchor` resolves, turned ACTIVE at acceptance).
- **The pin map that matters at review.** `web/e2e/timeline-view.spec.ts:240-264` (the row-label
  `HH:mm`/`M/D` pin) and `:368-401` ("dragging a timed bar to another day keeps its time range")
  are **replaced** — the second one is the pin that directly conflicts with the human's 挂钟拖拽
  decision; `:674-690` ("a time_block bar has no timeline resize handles") is **reversed** by 011.2;
  `:170-195`, `:197-238`, `:266-278` and the three span-geometry pins are re-pointed from day cells
  to axis instants. A replaced pin is updated **in place** with a comment naming the requirement it
  now serves — never deleted silently, never weakened without a stated reason. The pins that must
  stay green because they do not assert the removed geometry:
  `web/e2e/week-start-consistency.spec.ts:124-149` and the timeline's axe scan
  (`web/e2e/a11y.spec.ts:153`).
- **The 002 baseline does not move.** The capture asserts the **matrix** grid
  (`web/e2e/screenshots.spec.ts:13`) and never opens the timeline, so the captured view is untouched
  and no re-capture is justified.
- **Remaining gates / risks.** (1) **The Contract Gate** - opened 2026-10-22
  (`ask_642c37d616c69eb973f9291b` + `ask_c1fcb8819d8970e9f77c3374`); **all four decisions are the
  human's and settled**: the vertical axis carries the item's title (left column >=120px, sticky);
  the view opens scrolled to the current day; 011 carries no tree-empty clause; and **the ticks are
  a DRAG grid, not a ruler** - "我不需要可视的刻度，只要可拖拽的刻度即可". No time tick marks and no tick
  labels are drawn; the tier is the snapping grid AND the zoom, with a constant 8 CSS pixel grid
  step (1h -> the week is 1344px, 30min -> 2688px, 15min -> 5376px); the week dates stay visible as
  the axis's only markers; and the 006.UAT R4 56px readability floor is REVERSED (its reason moved
  to the left column), so a bar's width is its duration. That answer dissolved the geometric conflict
  the first draft was built around: the label-legibility constraint is gone, so the scale now buys
  aimable drag precision instead of label room. The researched mainstream answer behind it is
  recorded in the contract's "How mainstream products divide the ticks" section - (1) the axis is a
  LAYERED timescale (Nextedy's `H` level is *Day over hours*; Project's base unit auto-adjusts the
  layers above; VTable's `zoomScale.levels` are layer COMBINATIONS); (2) the zoom level is *time per
  pixel* (VTable's `millisecondsPerPixel`: 1000 ms/px shows 13.3 minutes in an 800px axis, 3600000
  ms/px shows 33.3 days); (3) **tick spacing and label frequency are decoupled** (Project's
  per-layer "count", VTable's `step: 6`); (4) sub-hour precision is usually an EDITING precision,
  not an axis layer (Nextedy's finest axis level is hours; Jira offers weekly/monthly only) - which
  is the rule the human picked; (5) the mainstream division of labour is a coarse view plus a day
  view, which this repo's 周议程 already is. (2) On acceptance: the contract's `status`
  → `accepted` with `accepted_on`, the ledger's 011.0 row records the acceptance, the 011 VERIFIERS
  section turns ACTIVE, and `base` advances to the acceptance commit in the pointer commit that
  follows it (a commit cannot contain its own hash — the 010 precedent). (3) `docs/prd/` stays
  untracked, unstaged, uncommitted and untouched by this line. (4) Direction 2 (team-project-workbench)
  comes **after** 011 per the human's ordering; it needs its own product-intent conversation and its
  own Contract Gate.
- **Harness facts on record.** `loop/hooks/pretool.sh`'s write guard reads a `status` field from
  `loop/CURRENT.md` — the house had only ever written `state`, so the guard refused EVERY
  product-source write and the check was inert; `status` is now written too, and `status`,
  `checker`, `reviewer` and `review_fingerprint` are stripped from the diff fingerprint, so writing
  them never invalidates a reviewed surface. `status: draft` is the value that CLOSES the surface
  pre-acceptance. The context pack's derived **Active Lessons cap had been set BELOW the section's
  own size** (8000 B against ~12000 B) and silently truncated the newest lessons; it is now 16000 B
  (the section is ~14700 B) and the pack renders about 57 KB of its 64000 budget — a deliberately
  APPROXIMATE figure, because the records that state it also change the pack's size; the "re-measure
  on every pointer advance" rule is in `loop/TODO.md`, and a prune rule for the section is a deferred
  capability. The `split_scope` manifest defect (the git pathspecs match nothing, so
  `changed_path_count` is 0 regardless of `base`) stays a deferred capability in `loop/TODO.md`.
  `loop/spec-flow.md`'s PRD-storage convention was written back on 2026-10-22 and is no longer
  missing.
- **Process notes.** Fingerprints are handoff-carried and are not written into the evidence file —
  the Checker's independent recomputation disagreed with the Builder's, so a recorded fingerprint is
  not evidence; and `cmd | tail && echo OK` takes tail's exit code — gate commands get an explicit
  `set -o pipefail`, an untruncated log, and `PATH="/opt/homebrew/bin:$PATH"`. One Orchestrator per
  worktree writes `CURRENT.md` / `STATE.md` / `VERIFIERS.md` / learning artifacts; a parallel session
  acted as Orchestrator on this worktree on 2026-10-20 and was rolled back by the human.

Replace this checkpoint rather than appending a progress log.

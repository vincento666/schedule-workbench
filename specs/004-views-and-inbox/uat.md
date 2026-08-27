# 004 Human UAT

status: pass
performed: 2026-08-25 → 2026-08-27, desktop, by Vincento against http://localhost:3210/prototype
(workspace: `.local-data/default-workspace/`)
accepted: 2026-08-27 by Vincento ("可以验收通过继续推进") after correction rounds 1–4.

## Leg Verdicts

| Leg | Verdict | Notes |
| --- | --- | --- |
| View switching (矩阵/日历, 月/周, refresh persistence) | PASS | |
| Month calendar (chips, +N 更多, click-create, day-drag, today) | PASS | +N popover redesigned in R2/R4 (slot rows, start/end times) |
| Week agenda (06:00–24:00, all-day strip, block geometry, overlap, drag move/resize/create, Alt snap) | PASS | Heavily reworked across R1–R4 (lanes, ghost, resize, all-day drag, "+") |
| Inbox (count, quick-add, 先放入收件箱, drag out/in, collapse) | PASS | |
| Stages (management UI, chip recolor, delete cascade, undo) | PASS | |
| Inspector editing (all fields, inline validation, cross-view select) | PASS | |
| Project rename/delete (inline confirm, cascade, undo) | PASS | |
| Localization (zh-CN chrome, date formats) | PASS | |
| Undo coverage (all mutation kinds, capacity 10) | PASS | |
| Keyboard-only walkthrough (known gap: week-agenda drag has no keyboard path) | PASS w/ known gap | gap stays deferred (below) |
| Visual / feel | PASS | hover/select/delete language unified in R3 |

## Correction History (all verified by e2e before delivery)

Round 1 (2026-08-25, Vincento UAT findings 1–5):

1. **FIXED ✅ (Checker ALL GREEN)** — Week overlap ordering non-deterministic after drag-merge
   (`layoutBlocks` sorts by `startsAt` only; ties fall back to array order, so a moved block
   lands left or right unpredictably). Fix: deterministic tie-break (startsAt → endsAt → id),
   logic extracted to `web/app/components/week-agenda-layout.ts` + 3 unit tests.
2. **FIXED ✅** — Week all-day strip has no click-create (month cells have it; spec
   "calendar surfaces are read + click-create + drag-move" covers it). Fix: click empty
   all-day cell opens create popover for a date-level item on that date.
   Sub-point "all-day items cannot be reordered" → deferred (see below).
3. **DEFER** — Month view same-time-slot tasks side-by-side in one row. Enhancement;
   candidate for next slice (005) layout work.
4. **FIXED ✅ (bounded; superseded by Round-2 redesign)** — Resize drag gave no live feedback.
   R1 shipped a floating label; the user rejected it in R2 review and it was replaced by
   translucent live-stretch (see Round 2 item 1 for the final design).
5. **FIXED ✅** — Today highlight only on the week header cell. Fix: whole day column
   + all-day cell carry the same highlight (theme-variable CSS, dark/light safe).

Round-1 gates (Checker agent-19, independent re-run): root vitest 45/45, typecheck ×3 clean,
playwright 129/129 (isolated 3211 pattern — 3210 UAT server has no test endpoints), build exit 0.

Round-1 incident (remediated, recorded for process): a Checker e2e invocation without
`SCHEDULE_WORKBENCH_ROOT` exported let `today-timezone.spec.ts` write into
`.local-data/default-workspace` (timezone flip + 4 junk records). All junk removed and
`workspace.json` restored; user UAT data verified intact. Hazard remains: any e2e run against
a foreign/reused server can mutate the default workspace — fix candidate below.

Round 2 (2026-08-25, Vincento re-review of Round-1 fixes) — BOTH FIXED ✅, awaiting human re-verify:
1. **FIXED ✅ (supersedes R1 item 4)** — Resize feedback redesigned: during a bottom-edge
   resize drag the block gets `week-block-resizing` (opacity 0.5, same language as the
   move drag) and its height stretches live to the snapped tick (30-min, 15 with Alt,
   cap 24:00); release confirms and restores opacity. `week-resize-hint` label removed
   (component + strings + R1 test replaced).
2. **FIXED ✅** — Month "+N 更多" popover: `groupMonthSlots()` groups items by identical
   startsAt+endsAt onto one `.month-slot-row` per slot (date-level group trails); popover
   chip variant shows startsAt top-left / endsAt bottom-left; in-cell chips unchanged.

Round 3 (2026-08-25/26, Vincento findings; item 1 design refined by follow-up message)
— ALL 9 FIXED ✅ (Checker agents 24/25 ALL GREEN), awaiting human re-verify:

1. **FIXED ✅** — Chip hover hides the status glyph
   (`globals.css:440` `.node:hover .node-status { display:none }` — 003 "macOS-style"
   swap). Design ruling: hover-revealed actions are mainstream (Notion/Linear/Things),
   but *replacing* the status glyph is not. Refined fix shipped: hover shows "x" delete
   as an absolute right-edge overlay (status always visible; two-step delete unchanged);
   accent ring belongs to click-select + dragging only, never hover. Matrix unified.
2. **FIXED ✅** — Week-agenda block drag gives no landing preview (matrix
   drag reorders adaptively; a time axis cannot "make way" — position encodes time and
   other blocks must not shift — but the landing spot must be visible). Fix: translucent
   `.week-drop-preview` ghost at the snapped target position following the pointer
   (`weekPreviewFor()` mirrors handleDragEnd math — delta-based grab-offset, 30-min /
   Alt 15, axis-clamped); inbox time_block over grid gets a 60-min ghost; date-level
   kinds intentionally get no axis ghost (they land in the strip).
3. **FIXED ✅** — Matrix view: during click-drag the highlight landed on the wrong block.
   Root cause: cell `onFocus` ("inspector follows focus") selected the cell's first node.
   Fix: handleDragStart selects the dragged id; the ring follows the dragged chip.
4. **FIXED ✅** — Matrix view: during drag the chip showed delete button AND status glyph,
   and its length flickered. Root cause: mousedown focus-within revealed the inline icon
   for the whole drag + icon reflowed chip width. Fix: absolute-overlay delete (no reflow)
   + `.dnd-dragging` suppression; e2e asserts width equals pre-drag width.
5. **FIXED ✅** — Week view all-day items were not draggable. Fix: AllDayChip joins the
   outer DndContext; strip→strip moves date (times kept); strip→grid follows 004.6 kind
   rules; undo via the existing node-schedule entry.
6. **FIXED ✅** — Hover "+" affordance: month cells get pure-CSS "+" (bottom-right,
   pointer-events:none); week columns get a pointer-tracked `.week-plus` at the snapped
   tick (suppressed over blocks / during draft / during drag).
7. **FIXED ✅** — Matrix chips now fill the cell width (`.matrix-cell .node` align-self
   stretch; month/all-day/inbox chips were already 100%).
8. **FIXED ✅** — DragOverlay keeps source size in every view: dropped `scale(1.05)`,
   clone fills dnd-kit's PositionedOverlay wrapper (which already pins to the source
   rect); week timed `block:` drags translate the source directly (no overlay).
9. **FIXED ✅** — e2e isolation: stock playwright config now owns port 3211 + dedicated
   `SCHEDULE_WORKBENCH_ROOT=.local-data/e2e-workspace` (prod build + next start), and
   `today-timezone.spec.ts` fails fast when ROOT is unset. Verified: full stock gate
   144/144 green WITH the 3210 UAT server live, default-workspace manifest byte-identical
   before/after. The three-incident hazard class is closed.

Round-3 gates (Checkers agent-24 items 1–8, agent-25 item 9; independent re-runs):
root vitest 45/45, typecheck ×3, playwright 144/144 (stock config), build exit 0.

Round 4 (2026-08-26, Vincento findings) — ALL 4 FIXED ✅ (Checker agent-26 ALL GREEN),
awaiting human re-verify:

1. **FIXED ✅** — Week overlap lanes swapped when a dragged block's time changed
   (R1's deterministic sort re-assigns columns by startsAt→endsAt→id). Fix: sticky lanes —
   `layoutBlocks(blocks, prev)` keeps each block's prior column while free at its start
   (hole-padded), greedy fallback otherwise, compaction provably preserves occupied-lane
   order; component feeds per-day prev layouts via a ref. User repro covered by unit test.
2. **FIXED ✅** — Week all-day strip ordered by creation (actually id-alphabetical from the
   API — Builder discovery), so a dragged-in chip could jump ahead. Fix: sort by
   `updatedAt` ascending (arrival order; drag bumps it → lands last), threaded end-to-end
   (core → fixtures → itemToNode → strip sort) with optimistic bump so in-session order
   matches post-reload. Documented side effect: any edit also moves the chip to the end.
3. **FIXED ✅** — Ghost could diverge from the drop target. Root cause inside dnd-kit
   6.3.1: `onDragMove` receives a one-render-stale `over` (over-state syncs in a later
   effect). Fix: shared `resolveWeekGridTarget(weekPointerFrom(event))` hit-tests the
   pointer against live column rects; preview AND drop use the same call — ghost ≡ drop
   by construction. Side benefit: dated-untimed time_block chips now get a ghost too.
4. **FIXED ✅** — Week hover "+" now fixed at the hovered column's top-right corner
   (pointer tracking removed); month bottom-right untouched. Follow-up (same day):
   matrix hover "+" was left-aligned — right-aligned via `.matrix-cell .cell-plus
   { align-self: flex-end }`; full gate 146/146 re-verified after the change.

Round-4 gates (Checker agent-26, independent): root vitest 47/47, typecheck ×3,
playwright 146/146 (stock self-isolating config), build exit 0 (inside gate),
default-workspace manifest identical before/after.

Round-4 delivery incident (2026-08-26, "还没有修复"): the fixes were green but the UAT
dev server served STALE chunks — every gate's `next build` wrote into the same `web/.next`
the dev server serves from, corrupting its cache/hot-reload. Orchestrator remediation:
clean restart (deleted `.next`, verified R4 markers in served chunks) + permanent fix —
`next.config.ts` honors `SCHEDULE_WORKBENCH_NEXT_DIST_DIR`, the playwright webServer sets
it to `.next-e2e` (gitignored), so gate builds never touch the dev cache again.
Verified 2026-08-26: stock gate 146/146 green with the UAT server live on 3210; build
artifacts (`BUILD_ID` etc.) exist only in `.next-e2e`; `web/.next` holds no build output
(its manifest churn is the dev server's own trace/cache, confirmed artifact-free).

## Deferred Observations (accepted into follow-up queues)

Carried from automated review (already recorded, do not re-report unless behavior surprises):

- Week-agenda drag/resize has no keyboard equivalent (pointer-only).
- Collapsed inbox rail is not a drop target.
- API error JSON messages stay English (UI chrome is fully zh-CN).
- Optimistic-update failure paths have no user-facing error notice (silent rollback).
- New surfaces (month/week/inbox/stage manager) have no axe scan yet.
- `localhost:3210` note: Playwright's webServer occupies 3210 during e2e runs; for manual UAT
  stop background test runs first.

From Round 1 UAT (005 candidates):

- All-day strip items cannot be reordered (week view).
- Month view: same-time-slot tasks side-by-side in one row instead of stacked rows.
- Week agenda: hover to inspect overlapping blocks / auto-expand width to reveal titles.
- ~~e2e hygiene hazard~~ **RESOLVED by Round-3 item 9**: stock playwright config owns
  port 3211 + isolated root; `today-timezone.spec.ts` fails fast without
  `SCHEDULE_WORKBENCH_ROOT`. Verified zero default-workspace writes with 3210 live.

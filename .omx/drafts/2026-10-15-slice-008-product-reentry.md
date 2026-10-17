# Slice 008 Product Re-entry Review (DRAFT — not a canonical contract)

date: 2026-10-15 (revised 2026-10-17)
status: direction selected — **Direction 1 (debt and integrity)**, user 2026-10-17. Draft only:
no canonical spec/code write until the Contract Gate passes.

## Closed Milestone Evidence

- Slice 5 (007 multi-day items + true Gantt) closed 2026-10-15 at `3892ce8`, GOAL_SATISFIED.
- Slice gate re-run same day: root vitest 183/183, typecheck ×3 exit 0, playwright 266/266 (2.6m),
  `.next-gate` production build OK. Seven slices (001–007) now delivered on `main`.
- UAT closure is human-authorized, not a separate human click-through — see the provenance block
  in `specs/007-multiday-gantt/uat.md`. Two open points carried forward there are spec gaps, not
  defects.

## Product Re-entry Inputs

- **The PRD is the project's accepted product truth, but the file is not in the repository.**
  `900 产品管理/920 Spec/定制日程管理 Web 站产品规划-v0.1.md` is cited as the source of product
  behavior and visual intent by every slice spec — `002:39`, `003:55`, `004:92`, and onward — with
  specific line citations (`:46`, `:95`, `:99`, `:155-158`, `:189`, `:200`, `:328-330`, `:332`,
  `:389`). A filesystem search of the repo plus `~/Documents`, `~/Desktop`, `~/work`, and
  `~/Library/Mobile Documents` found no such file and no `920 Spec` / `900 产品管理` directory. The
  path shape (PARA-style numbering) indicates an external notes vault.
- **Why the PRD is absent (human statement, 2026-10-17).** The project *did* start from an initial
  PRD (`定制日程管理 Web 站产品规划-v0.1.md`, in an external notes vault). After the bootstrap
  slices, work was driven by directly raised requirements in session rather than by maintaining the
  PRD, so the document was never updated and no longer exists on this machine. Consequence to be
  honest about: the PRD is a **historical** source for slices 001–007 and must not be treated as
  current product truth without re-confirmation. The current source of product intent is the
  accepted slice specs plus the recorded grill-me decisions. Re-reading the PRD would be a
  deliberate act, not an assumption.
- Reconstructed roadmap mapping: 002 = Slice 0, 003 = Slice 1, 004 = Slice 2, 005 = Slice 3,
  006 = Slice 4, 007 = Slice 5.
- **PRD §12 named Slice 2 as "搜索筛选、虚拟化、移动议程、可访问性、DST/时区"** (quoted verbatim in
  `specs/003-local-first-core/product-reentry.md:19-20`). The delivered 004 Slice 2 turned out to
  be Views & Inbox instead, so the PRD's Slice 2 content was never picked up under that name.
  Status of each named item in the delivered product:

  | PRD §12 item | Delivered status |
  |---|---|
  | 搜索筛选 | **Table view only.** `strings.ts:233-238` is scoped "006.1 table view: read-only grid with search/filter/sort chrome". Matrix, month, week, and timeline have no search or filter. |
  | 虚拟化 | **Not present anywhere** in `web/app`. Never started. |
  | 移动议程 | **Not delivered**, and every slice 002–007 lists "no mobile" in frozen scope. |
  | 可访问性 | Largely delivered (ARIA grid + roving focus, non-color status, 44px targets, light/dark, reduced-motion/transparency/contrast fallbacks) with two deferred items (Candidate C). |
  | DST/时区 | Partial. `defaultTimeZone` exists in the workspace schema and `today-timezone.spec.ts` pins today-in-timezone, but there is no timezone UI string and no per-user timezone handling in the views. |

- Caveat: this reconstruction rests on **one citation line** in 003 plus the delivered slice specs.
  The real §12 may list further slices beyond the five items quoted there. Confirm against the
  source document before committing to a feature slice built on this reading.


## Candidate A — e2e gate writes outside its own sandbox (harness integrity)

- Observation: `web/e2e/screenshots.spec.ts` captures to
  `../specs/002-interaction-prototype/screenshots/` — a **tracked, locked** UAT baseline, outside
  the sandbox on all three isolation axes the project enforces (port 3211, `.local-data/
  e2e-workspace`, `.next-e2e`).
- Observed impact today: one full gate run overwrote both 002 baseline PNGs with 007-era UI and
  left `web/next-env.d.ts` pointing at `.next-e2e`. Both restored via `git checkout --`.
- Why first: it silently destroys locked acceptance evidence and will keep doing so for every
  future slice. Every gate run is currently a small risk of corrupting the record it is meant to
  protect. Small, fully bounded fix (write into the e2e sandbox, or gate the capture behind an
  explicit opt-in).
- Risk: low. Needs a decision on whether the capture stays in the suite at all.

## Candidate B — timeline ignores the `weekStart` workspace setting (latent, not user-visible today)

- Observation: `web/app/lib/timeline-layout.ts:86-89` `weekDates()` hardcodes
  `mondayOfWeek(anchorIso)`. `week-agenda.tsx:45-47` implements `mondayOfWeek(d, weekStart)` and
  honors both values; `month-calendar.tsx:35-38` does the same for the month grid.
  `weekStart: z.enum(["monday","sunday"])` is a first-class field in
  `packages/core/src/domain/workspace.ts:50`.
- **Severity correction (verified 2026-10-17):** there is **no write path** for `weekStart` in the
  web app. The field in `web/app/actions.ts:10` belongs to the `WorkspaceState` *read* type, not a
  write action; `web/app/api/state/route.ts:44` and `web/app/api/seed-fixtures/route.ts:77` both
  hardcode `"monday"`; no settings control exists. Only a direct `workspace.json` edit or an
  import can set `sunday`. So this is **latent**: no user can hit it through the UI today, but the
  moment anything sets it, month and week shift while the timeline silently does not, with no
  warning anywhere.
- Already deferred once, explicitly, at 006 close-out ("weekStart gap CONFIRMED real …
  deferred to close-out candidates") and never picked up by 007. Now a third view exists, so the
  sync surface has grown.
- Risk: low-medium. Touches timeline layout and the 007 span geometry pins (fractional
  coordinates, first/last-day clip, 56px floor); those must survive the change.
- The alternative reading — delete or hide the unused `weekStart` field — would break
  `week-agenda.tsx` and `month-calendar.tsx`, which genuinely honor it. Fixing the timeline is the
  coherent option.

## Candidate C — two accessibility deferrals already specced with remove-on-land instructions

- `web/e2e/a11y.spec.ts:19-23`: `.month-cell-out` at opacity 0.45 mutes out-of-month day numbers
  below 4.5:1 (`color-contrast`, scope `month`).
- `web/e2e/a11y.spec.ts:14-18`: the selected matrix chip nests a pointer-only delete button inside
  the draggable `role="button"` node (`nested-interactive`, scope `failure-notice`) — 002 chrome,
  deferred restructure.
- Both are narrow, both carry explicit "remove this entry when it lands" instructions, so the
  suite re-tightens automatically.
- Risk: low. The month contrast fix may need a token-level change to avoid shifting in-month cells.

## Candidate D — rollover panel shows a span's start date, not its range (product taste)

- Observation: for an overdue spanning item the panel shows e.g. `10月10日` for a 10/10→10/13 span.
  The ◦ pin in `specs/007/spec.md` specifies the `M/D–M/D` range for the **table view only**; the
  rollover panel is unspecified, so this is a spec gap, not a violation.
- Needs a product call, not just engineering. Small if approved.
- Risk: low.

## Candidate E — maintainability debt (007 Reviewer, MEDIUM/LOW, no user-visible impact)

- Span-shift expression repeated at 6 sites with diverged guards (partly consolidated by the
  007 `shiftedSpanEnd` helper; the call-site guard divergence remains).
- `timeline-layout.ts` header/phase layering flagged as mis-layered.
- `TimelineBar` / `TimelineSpanBar` markup duplication.
- `plainDate` / `date` / `endsDate` naming asymmetry (the `date` in contract prose vs `plainDate`
  in the schema).
- Pairs naturally with B, since both edit timeline layout.

## Candidate F — regression pins that exist only as unit tests

- Month-boundary and matrix render-edge cases are unit-covered but have no e2e pin. The month
  boundary case just mattered concretely: `UAT7-C` (10-27→11-04) crossing into November is
  exactly the seam a pixel- or render-edge regression would hide.
- Risk: low, additive only.

## Recommendation

Two defensible directions; pick one, do not mix them in a single slice.

### Direction 1 — debt and integrity (no new product surface)

Every candidate A–F is already evidenced and specified, so this needs no product-intent input.
Suggested unit order: **A → B → C → F**, with E folded into B and D held pending a product call.

- **A before B** if the priority is protecting the evidence chain; **B before A** if it is
  user-visible correctness. My own ordering puts **A first** — it is the only candidate actively
  destroying records rather than merely leaving something unfinished, and it compounds across every
  remaining slice.
- C is small and already carries remove-on-land instructions. F is additive only.

### Direction 2 — PRD capability gap (reconstructed from §12)

The PRD named capability that the delivered roadmap never picked up. The strongest candidate is
**search/filter as a cross-view capability** rather than a table-only chrome:

- It is the one PRD item that is *partially* delivered, so the product question is sharp and
  answerable: does 搜索筛选 mean "filter the table", or "find anything anywhere in the board"?
  Today a user can only search titles inside the table view.
- It has a real value story on a board that now holds 28-day ranges, spanning Gantt bars, stages,
  timers, and capacity — the table-only scope has stopped being sufficient.
- It is bounded, testable, and needs no architectural change.

Lower-confidence alternatives from the same §12 line: **虚拟化** (never started; likely premature
until the board provably has a scale problem) and **DST/时区** (partial — a real correctness area
given `plainDate` wall-clock semantics plus a separate timezone field, but it touches core date
math and should not ride along with a view-chrome slice). **移动议程** is the weakest: every slice
has explicitly frozen mobile, so it would be a deliberate unfreeze.

### What I would not do

- Build a feature slice on the §12 reconstruction without confirming it against the source
  document. If you can point me at the file — even by pasting §12 — Direction 2 becomes as solid
  as Direction 1.
- Backfill Slices 001–007 into the OpenSpec capability-truth layer. It is currently an inert
  store; the first real capability spec should land with 008's first delta change, per
  `loop/spec-flow.md` ("never maintain permanent dual writes").

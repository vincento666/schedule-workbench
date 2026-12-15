# 013.2 round 0 — the raw logs, and what each one proves

Every file in this directory is a **byte-for-byte capture of one run**. None of them was
edited, post-processed or re-captured; the `.gitattributes` rule that disables the
trailing-whitespace check for `specs/013-board-view/evidence/**` exists so these files can
stay raw.

The pins live in three files. This directory holds their logs, not their text:

- `tests/core/stage-wip-limit.test.ts` — the stage field, its five stage paths, and the two
  counter-proofs (acceptance items 2 and 6).
- `tests/harness/board-move-write-paths.test.ts` — one item-write funnel, one landing
  resolver, and the board's imports (items 1, 3).
- `tests/harness/board-move-truth-layer.test.ts` — the truth layer carries this unit once,
  and nothing was weakened (item 7).
- `web/e2e/board-move.spec.ts` — the move in the browser, the WIP limit, its emphasis and
  its stage surface (items 1, 3, 4, 5).

## The RED captures

| Log | What it is |
| --- | --- |
| `red-01-core-wip-limit.txt` | The core pin file, run BEFORE any product code existed: 9 failed / 2 passed. Every failure is an assertion — `received undefined`, a `toEqual` missing `wipLimit`, `expected 'undefined' to be 'function'`. The two passes are item 2's counter-proofs, which assert EXISTING behaviour and are supposed to hold. |
| `red-02-e2e-board-move.txt` | The browser pin file, run BEFORE any product code existed: 8 failed / 1 passed, every failure an assertion — `Expected: 1 Received: 0` for the write count, `data-over-limit` resolving to null, `Expected 200 Received 400`, `toHaveCount(1)` receiving 0. |

**One disclosure about `red-02`.** After `red-02` was captured, ONE assertion in
`web/e2e/board-move.spec.ts` was made STRICTER: the "equal to the limit is not over it"
case had been proved with a column of 2 cards against a limit of 3, which is *under* the
limit and therefore cannot tell `>` from `>=`. The fixture now sets the limit to the
column's own count, so equality is what is measured. A stricter pin cannot turn a red into
a green, so the RED capture still stands; the boundary assertion it now carries has its own
recorded, reverted RED in `mutation-ME6-over-limit-inclusive.txt`, which fails at exactly
that line.

## The GREEN captures

| Log | What it is |
| --- | --- |
| `green-01-e2e-board-move.txt` | `web/e2e/board-move.spec.ts` alone, green. |
| `green-02-e2e-full.txt` | The whole Playwright suite in ONE serial run, green. |
| `green-03-root-suite.txt` | The root vitest suite. |
| `run-e2e-full-1-flake-004.7.txt` | An EARLIER full-suite run that ended 355 passed / 1 failed on `e2e/inspector-edit.spec.ts` — a 004.7 pin this unit does not touch. It is kept under a name that says what it is rather than being overwritten by the green run that followed. Re-running that one file alone passed 11 of 11. **CORRECTED in repair round 1, because this row described the mechanism wrongly.** What the log and the spec actually show: the 晚间块 is created by a direct `POST /api/items` with `kind: "time_block"` (it is NOT a node dragged out of the matrix), the pin then switches the inspector's 类型 select to 任务, and the red is `expect(block?.kind).toBe("task")` receiving `"time_block"` — in a spec that touches neither the board, the stage surface nor the item write path. **The likely mechanism, and it is a hypothesis, not a measurement:** that test waits for the zh-CN notice `已更新` twice, and `已更新` is the SAME string for both writes while the notice lives about 2500 ms (`window.setTimeout(() => setNotice(null), 2500)` in `web/app/prototype/workspace.tsx`), so the SECOND wait can be satisfied by the FIRST notice and the export can be read before the kind write lands. That the notice outlives the test's own two writes is measured above; that a later `toBeVisible` passes on a status that is ALREADY there follows from the assertion's own semantics, not from a run; that this is what happened HERE is supported but NOT proven — no trace in this capture pins the notice's identity. What IS established: the red is in a spec this unit does not touch, and the file passes alone, so it does not show a regression this unit introduced — the unit's own new pins were green in the same run. |

## The mutation proofs

Every row is a mutation that was APPLIED to the product, run against the FULL pin file (not
a filtered subset, so a pin the mutation also reds cannot be missed), captured, and then
REVERTED. Where a core file was mutated, `@schedule-workbench/core` was rebuilt
before the run, because `dist/` is what the tests import.

**What this directory does NOT carry, corrected in repair round 1.** It carries no md5
receipt. This round's reverts were checked in-session with `md5 -q` against values held in
that session's memory, and nothing wrote those values down — so the earlier sentence here,
which said every revert was verified byte-identical against a recorded value, claimed a
record that does not exist and has been removed. Repair round 1 archives real receipts, one
per mutation it ran, with a BEFORE / MUTATED / AFTER digest taken around each revert:
`specs/013-board-view/evidence/0132-repair1/md5-receipts.txt`. Nothing can be retrofitted
for the 28 round-0 mutations — the tree those digests belonged to has moved — and this
paragraph is the honest statement of that gap, not a substitute for the proof.

Two of these are MANDATORY by the contract: `ME1` (a write beside `stageId`) and `MC1`
(`addStage` dropping the new field).

**MC1, MC2 and MC3 were re-run in repair round 1 against the FINAL pin file.** This round
edited `tests/core/stage-wip-limit.test.ts`, so the three logs below are round-0 captures
whose embedded assertion locations no longer name the right lines of the file on disk, and
the pin the delete/undo path used to be pinned by has been REPLACED (see the repair round's
own index). The current captures live in `specs/013-board-view/evidence/0132-repair1/` as
`mutation-MC1-addStage-writes-no-path-final.txt`,
`mutation-MC2-rename-recolor-rebuild-final.txt` and
`mutation-MC3-moveStage-rebuild-final.txt`; they red the SAME pin titles, and the counts in
the table below (3 / 2 / 1) are re-derived identically there. The round-0 logs stay exactly
as captured.

### Core pins — `tests/core/stage-wip-limit.test.ts`

| Log | The mutation | Pins that went red |
| --- | --- | --- |
| `mutation-MC1-addStage-drops-wipLimit.txt` | `addStage` replaces an existing stage by building a fresh object, dropping `wipLimit` | 3: keeps the limit of the stage it replaces, writes an explicit limit for a recreated stage, delete-undo restores the limit |
| `mutation-MC2-rename-recolor-drop-wipLimit.txt` | `renameStage` and `recolorStage` rebuild the stage object instead of spreading it | 2: rename keeps the limit, recolour keeps the limit |
| `mutation-MC3-moveStage-drops-wipLimit.txt` | `moveStage` rebuilds the swapped stage | 1: moveStage moves the stage without dropping its limit |
| `mutation-MC4-schema-accepts-non-positive.txt` | The stage schema loses its positivity rule | 1: the schema carries an optional positive-integer limit |
| `mutation-MC5-read-path-strips-wipLimit.txt` | The workspace reader picks only three stage fields | 8: the workspace-compatibility pin plus every stage path that has to carry the field |
| `mutation-MC6-clear-is-a-noop.txt` | Clearing the limit becomes a no-op instead of removing the field | 1: the limit can be set and cleared |
| `mutation-MC7-ai-write-applies-directly.txt` | The proposal funnel's manual-review clause is shorted out, so an `ai` actor's write applies directly | 1: the move's shape from an `ai` actor under `manual_each` stays a PENDING proposal |
| `mutation-MC8-assignee-rule-disabled.txt` | The item schema's assignee referential rule is replaced by a bare type check | 1: a dangling assignee is still rejected |

### Harness pins — write paths and the truth layer

| Log | The mutation | Pins that went red |
| --- | --- | --- |
| `mutation-MH1-second-putItem-caller.txt` | A second `putItem(` call site is added to the state route | 1: every item write goes through the ONE funnel |
| `mutation-MH2-board-imports-dndkit.txt` | The board imports `@dnd-kit/core` | 1: the board consults no dnd-kit and no HTTP write surface |
| `mutation-MH3-keyboard-step-not-shared.txt` | The keyboard steps through its own column id instead of calling the shared resolver | 1: the landing resolution is ONE function shared by the preview and the drop |
| `mutation-MH4-truth-scenario-removed.txt` | A surviving scenario is deleted from the truth file | 2: no existing requirement block was weakened or deleted, and the claims that survive a renamed requirement are still stated |
| `mutation-MH5-second-archived-carrier.txt` | This unit's requirement is appended to 013.1's ARCHIVED delta, so two proposals carry it | 1: exactly one archived change proposal carries this unit |
| `mutation-MH6-retired-heading-restored.txt` | A renamed heading is put back under its OLD name in the truth file | 2: the move and the WIP limit live in the board-view capability, and the two renamed headings are gone under their old names |
| `mutation-MH7-second-truth-capability.txt` | The WIP requirement is appended to a SECOND capability (`matrix-view`) | 1: the move and the WIP limit are in no other spec source |
| `mutation-MH8-second-items-writer.txt` | A NEW core module writes the items directory through `writeJsonAtomic`, bypassing the funnel | 1: no second file writes the items directory |
| `mutation-MH9-direct-item-fetch.txt` | The board's move calls `fetch` on the item route directly instead of going through the adapter | 1: the item HTTP surface is named in exactly one client module |
| `mutation-MH10-scan-narrowed-roots.txt` | The scan's own root list loses `src`, so its coverage claim goes false | 2: the scan covers every product source root, and the funnel's caller set loses the CLI |
| `mutation-MH11-delta-heading-drift.txt` | The ARCHIVED proposal's heading is reworded so the delta and the truth file disagree | 2: the archived proposal is the one the truth file was written from, and the write-carrier count |

`aborted-MH11a-suffix-drift-kept-the-marker.txt` records an attempt that PROVED NOTHING and is
kept rather than deleted: the first version of MH11 appended a suffix to the heading, which left
the pinned marker intact as a substring, so all 7 pins stayed green. The finding is worth
carrying — the marker pins are SUBSTRING tests, so a drift that preserves the literal prefix is
not a drift they can see. The real mutation reworded the marker itself.

Two of the harness mutations are unusual and are disclosed as such. `MH10` mutates the SCAN's own
root list rather than the product, because a non-vacuity guard's only falsifier is the set it
claims to cover; and `MH8` introduces a temporary core module, which is why its revert is the
removal of a file rather than a byte-identical restore of one.

### Browser pins — `web/e2e/board-move.spec.ts`

Each of these needs a fresh `.next-e2e` build, so the server was free of listeners on 3211
before every run and every run left it free.

| Log | The mutation | Pins that went red |
| --- | --- | --- |
| `mutation-ME1-move-writes-other-fields.txt` | **MANDATORY.** The move writes `assigneeId` and `timelineRank` beside `stageId` | 4: the "writes only stageId" pin, the pointer pin, the keyboard pin and the catch-all pin — all four fail on the request body's key set |
| `mutation-ME2-pointer-ignored.txt` | The pointer branch of the landing resolver always returns the first column | 4: writes-only-stageId, the pointer preview, the catch-all and undo pins |
| `mutation-ME3-arrow-right-no-step.txt` | `ArrowRight` maps to no direction, so the keyboard cursor cannot advance | 1: the keyboard pin |
| `mutation-ME4-catch-all-writes-column-id.txt` | The catch-all column sends its own column id instead of an explicit null | 1: the catch-all pin |
| `mutation-ME5-no-undo-entry.txt` | The move stops pushing its undo snapshot | 1: the undo pin |
| `mutation-ME6-over-limit-inclusive.txt` | The emphasis becomes inclusive, so a column AT its limit is emphasised | 1: the WIP pin, at the equality assertion |
| `mutation-ME7-route-accepts-zero.txt` | The stage route stops refusing a non-positive limit | 1: the invalid-limit pin, which sees 500 where it requires 400 |
| `mutation-ME8-empty-does-not-clear.txt` | Emptying the panel's limit field stops clearing the value | 1: the stage-surface pin, whose header keeps `上限 1 · 超出上限` |
| `mutation-ME9-board-own-control.txt` | The board grows an ordering control of its own | 1: the "no ordering mechanism" pin |

## Re-deriving a run

The gate commands are the ones the ledger cites; this directory records their output rather
than redefining them. Two properties are worth stating plainly because they decided how the
browser captures were taken: a filtered run proves nothing about the pins it did not run, so
every browser mutation was run against the whole spec file; and `page.on("request")` proves
only that a request left the page, so the pins that claim a write also await the response
status and the file on disk.

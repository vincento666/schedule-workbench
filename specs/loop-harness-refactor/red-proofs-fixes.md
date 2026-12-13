# Red proofs — the fixes (the limitations this unit disclosed, now closed)

The seven limitations the previous unit disclosed are fixed, not just disclosed. Every NEW or CHANGED
check has an individual red proof below: one mutation, on a copy of the real tree, the exact command,
the exit code and the printed violation line(s). The proofs that a change is *not* a false positive
carry their control with them.

| | |
|---|---|
| worktree | `/Users/vincento/work/develop/schedule-workbench-loop-refactor` |
| branch | `hygiene/loop-compound-refactor` |
| checker under test | `loop/check-loop.py`, md5 `e3081392d4dec2f985473eee165334ba` |
| python | `/usr/bin/python3` = 3.9.6 (standard library only) |
| frozen clock | `--today 2026-12-12` on every run |
| the copy | `rsync -a --exclude .git <worktree>/ <copy>/`, plus the main line's `specs/013-board-view/` |

The copy carries the main line's `specs/013-board-view/` because the branch worktree's reconciled
`loop/CURRENT.md` points at it (see `specs/loop-harness-refactor/merge-reconciliation.md` §4). Without
that directory the copy is red with two path violations that have nothing to do with the checks below;
with it, the copy is green and every violation printed below is the one the mutation caused.

## The seven limitations, one by one

| # | Limitation | Status | Evidence |
|---|---|---|---|
| 1 | `loop/README.md` was 159 lines against the 150-line target | **FIXED** | 149 lines; §6 |
| 2 | the inbox total-budget check could never fire alone | **FIXED** | §1 |
| 3 | a malformed rules row was skipped, dropping its rule name from the active set | **FIXED** | §2 |
| 4 | a literal `\|` inside a table cell was a false positive | **FIXED** | §3 |
| 5 | an unresolvable ACTIVE verifier command was only reported | **FIXED** | §4 |
| 6 | the exception-handler catch-all had no red proof | **NOT FIXABLE — see §5** | §5 |
| 7 | the documented fixture was stale and not byte-reproducible | **FIXED** | §7 |

## §1 — the inbox total budget counts EVERY field of the entry

**The change.** The four per-field caps (Context 200, Observation 800, Next use 200, Why not executable
300) sum to exactly 1500, which is the total budget, so a total counted over those four fields alone
could never exceed it. The total now counts every field value of the entry — `Evidence`, `Source roles`,
`Seen`, `Status`, `Class`, `Date`, `LastSeen`, `Reconfirmed`, `Promotion candidate` and the four
budgeted ones. **No budget number changed**: the caps are 200 / 800 / 200 / 300 and the total is 1500.

**The red proof.** One mutation on a copy of the real tree: `L-003`'s four budgeted fields are set to
EXACTLY their caps, so not one of them is over its own cap.

```
cd <copy> && python3 loop/check-loop.py --root . --today 2026-12-12
```

exit **1**, stderr — one line:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 has 1631 characters across all its fields, over the budget of 1500
```

No per-field line is printed: each budgeted field sits exactly at its cap, and the 1631 characters are
the entry's 13 field values together. This is what the old check could not reach — its total was the
same 1500 characters, so it printed nothing.

**The control.** The old message was `%s has %d characters of budgeted fields, over the budget of %d`;
it is now `%s has %d characters across all its fields, over the budget of %d`, and the sweep's C41 case
proves the new template.

## §2 — a malformed rules row keeps its rule name

**The change.** A rules row with the wrong cell count is still a rule row: its first cell names a rule,
so it reaches the active set. Only the cell-count violation is reported, and
`loop/LESSONS-RULES.lock` no longer misattributes the rule as belonging to neither table.

**The red proof.** One mutation on a copy of the real tree: the row

```
| Kill processes only by port-verified PID | `loop/VERIFIERS.md` | the Global gates section carries it; nothing enforces it | partial |
```

loses its Evidence cell, so the row has 3 cells.

```
cd <copy> && python3 loop/check-loop.py --root . --today 2026-12-12
```

exit **1**, stderr — one line:

```
loop/LESSONS.md: rules row 13 has 3 cells, expected 4
```

**The control.** The same tree and the same mutation, with the old rules logic restored in the copy's
`loop/check-loop.py` (the rule name is registered only for a well-formed row):

```
loop/LESSONS.md: rules row 13 has 3 cells, expected 4
loop/LESSONS-RULES.lock: the baseline rule 'Kill processes only by port-verified PID' is in neither the active rules table nor the retired rules
```

The second line is the misattribution the fix removes: the rule had left the active set, so the lock's
entry dangled. The sweep's C46 case now prints exactly one line; §4 of
`specs/loop-harness-refactor/red-proofs-sweep.md` carries that change.

## §3 — an escaped pipe is a literal character inside a cell

**The change.** The table parser splits a row on the UNESCAPED pipes only; a backslash-escaped pipe
(`\|`) is a literal character inside the cell it appears in, and the escape is removed from the cell.

**The red proof.** One mutation on a copy of the real tree: the Reason cell of the first retired-lessons
row gains an escaped pipe.

```
cd <copy> && python3 loop/check-loop.py --root . --today 2026-12-12
```

exit **0** — the row still has 5 cells, so nothing is reported:

```
loop check passed: active 12/12 blocks (21954 B / 22000, oldest last-seen 51 days), inbox 2/15, rules 16/20 (10 enforced), retired lessons 5, retired rules 0, todo 25/25, unresolved verifier tokens: pnpm, the
```

**The control.** The same cell with a BARE pipe — the same tree, one mutation, the pipe unescaped:

```
loop/LESSONS-RETIRED.md: ### Retired lessons row 1 has 6 cells, expected 5
```

exit **1**. The pair shows the parser is sensitive to the escape and only to the escape: the old parser
could not tell the two rows apart, so it reported the escaped one as malformed.

## §4 — `--require-resolvable` turns an unresolvable ACTIVE command into a violation

**The change.** A new opt-in flag. The DEFAULT is unchanged: an ACTIVE verifier row whose command
cannot be resolved on this shell is still only REPORTED (in the summary's `unresolved verifier tokens`),
so the gate keeps passing on a shell without the project's toolchain. With `--require-resolvable`, each
such row is a violation.

**The red proof.** One mutation on a copy of the real tree: the `## Global gates` table gains one ACTIVE
row whose command cannot be resolved on any shell.

```
cd <copy> && python3 loop/check-loop.py --root . --today 2026-12-12 --require-resolvable
```

exit **1**, stderr — 11 lines, of which the mutation's is the seventh:

```
loop/VERIFIERS.md: an ACTIVE row's command '`pnpm run test`' cannot be resolved on this shell
loop/VERIFIERS.md: an ACTIVE row's command '`pnpm run typecheck`' cannot be resolved on this shell
loop/VERIFIERS.md: an ACTIVE row's command '`pnpm --filter web run typecheck`' cannot be resolved on this shell
loop/VERIFIERS.md: an ACTIVE row's command '`pnpm --filter @schedule-workbench/core run typecheck`' cannot be resolved on this shell
loop/VERIFIERS.md: an ACTIVE row's command '`pnpm --filter web exec playwright test`' cannot be resolved on this shell
loop/VERIFIERS.md: an ACTIVE row's command '`pnpm --filter web run build:gate`' cannot be resolved on this shell
loop/VERIFIERS.md: an ACTIVE row's command '`sweep-missing-tool --flag`' cannot be resolved on this shell
loop/VERIFIERS.md: an ACTIVE row's command "`pnpm --filter web exec playwright test e2e/<the unit's spec file>`" cannot be resolved on this shell
loop/VERIFIERS.md: an ACTIVE row's command '`pnpm --filter web exec playwright test e2e/a11y.spec.ts`' cannot be resolved on this shell
loop/VERIFIERS.md: an ACTIVE row's command '`pnpm --filter web exec playwright test e2e/localization.spec.ts`' cannot be resolved on this shell
loop/VERIFIERS.md: an ACTIVE row's command "the unit's own capture path under `specs/013-board-view/screenshots/` — the 002 capture config must NOT be run, and the locked 002 PNGs are never re-captured" cannot be resolved on this shell
```

**The control.** The SAME tree, WITHOUT the flag — report-only, exit **0**:

```
loop check passed: active 12/12 blocks (21954 B / 22000, oldest last-seen 51 days), inbox 2/15, rules 16/20 (10 enforced), retired lessons 5, retired rules 0, todo 25/25, unresolved verifier tokens: pnpm, sweep-missing-tool, the
```

`sweep-missing-tool` is in the summary's unresolved list and nowhere else: the default is report-only.

**The one-line proof.** On the synthetic fixture (§7), where every other command resolves, the same
mutation prints exactly one line:

```
loop/VERIFIERS.md: an ACTIVE row's command '`sweep-missing-tool --flag`' cannot be resolved on this shell
```

**A note for the human.** The last line of the run above is the reconciled `loop/VERIFIERS.md`'s
`## 013-board-view` row, whose Command cell holds PROSE ("the unit's own capture path under …"), not a
command. It is reported as an unresolved token today, and `--require-resolvable` would make it a
violation. The row is the concurrent worker's file, not this unit's; the fix belongs to whoever owns
`loop/VERIFIERS.md` (a cell that names no runnable command is not a verifier row).

## §5 — the exception-handler catch-all: no record state reaches it

**The limitation.** `main()`'s `except Exception` turns an exception raised inside `checker.run()` into a
violation. The previous unit could not prove it, because it had no record state that made the checker
raise.

**What was tried.** Seventeen record shapes, each one a mutation on a copy of the real tree, each run
through the checker, looking for the catch-all's own line
(`internal error while checking the records: %r`). All seventeen are re-runnable:

```
$ python3 specs/loop-harness-refactor/harness/shapes.py
```

which prints one line per shape — the exit code, whether the catch-all's line appeared, and the
first line the checker printed — and ends with `shapes run: 17, catch-all reached: 0`. The measured
results, on the checker of md5 `e3081392d4dec2f985473eee165334ba`:

| Shape (`harness/shapes.py` name) | Measured result |
|---|---|
| `nul_active_index_executor` — a NUL byte in the Active index `Executor` | not reached (an ordinary violation: the index row's Executor must be `none`) |
| `nul_inbox_executor` — a NUL byte in an inbox entry's `Executor` | not reached (an ordinary violation: a judgment entry must not carry an Executor) |
| `nul_rules_evidence` — a NUL byte in the rules table `Evidence` | not reached — and **NO violation at all** (exit 0): the first rules row is in `GRANDFATHERED`, so its Evidence paths are never checked |
| `nul_retired_evidence` — a NUL byte in the retired table `Evidence` | not reached (an ordinary violation: the retired row's Evidence path is missing) |
| `nul_archive_path_token` — a NUL byte in a `loop/LESSONS-ARCHIVE.md` path token | not reached (an ordinary violation: the archive points at a missing path) |
| `nul_current_contract` — a NUL byte in `loop/CURRENT.md`'s `contract` | not reached (an ordinary violation: path does not exist under the root) |
| `nul_current_verifier` — a NUL byte in `loop/CURRENT.md`'s `verifier` | not reached (an ordinary violation: path does not exist under the root) |
| `nul_verifiers_command` — a NUL byte in a `loop/VERIFIERS.md` command cell | not reached — and **NO violation at all** (exit 0): an unresolvable ACTIVE command is only REPORTED by default |
| `nul_todo_cell` — a NUL byte in a `loop/TODO.md` cell | not reached — and **NO violation at all** (exit 0): TODO cells carry row-count, closed-marker and cell-length checks only, no path check |
| `invalid_utf8_lessons` — invalid UTF-8 bytes in `loop/LESSONS.md` | not reached (`cannot be read as UTF-8 text`) |
| `state_is_dir` — a record file replaced by a directory (`loop/STATE.md`) | not reached (`missing or unreadable`) |
| `todo_dangling_symlink` — a dangling symlink (`loop/TODO.md`) | not reached (an ordinary violation: the archive points at the now-missing path) |
| `verifiers_symlink_loop` — a symlink loop (`loop/VERIFIERS.md`) | not reached (an ordinary violation: an enforced rule's Executor path does not exist) |
| `empty_lessons` — an empty `loop/LESSONS.md` | not reached (an ordinary violation: the `## Active Lessons` section is missing) |
| `long_line_lessons` — a 200000-character line in `loop/LESSONS.md` | not reached — and **NO violation at all** (exit 0) |
| `inbox_entry_no_field` — an inbox entry with no recognised field | not reached (an ordinary violation: the entry is missing the Seen field) |
| `rules_row_bare_pipe` — a bare `|` line inside the rules table | not reached (an ordinary violation: `rules row 1 has 1 cells, expected 4`) |

**Two corrections to the earlier record.** The previous version of this table said every shape
produced "an ordinary violation"; measured, four of them (`nul_rules_evidence`,
`nul_verifiers_command`, `nul_todo_cell`, `long_line_lessons`) leave the tree GREEN and print
nothing — which still means the catch-all is not reached, but the earlier wording was wrong. And the
seventeenth shape was recorded as "a rules row with 0 cells": a zero-cell row cannot be
constructed, because `split_cells` always returns at least one cell (a bare `|` yields one empty
cell), so the shape is a bare `|` line and the checker reports one cell.

**Why the NUL byte does not raise — measured, not assumed.** The limitation's candidate was a NUL byte
inside a backticked path token, on the belief that `Path.exists()` raises `ValueError` for it. On this
interpreter it does not:

```
$ /usr/bin/python3 -c "import pathlib; print(pathlib.Path('/tmp/x\x00y').exists())"
False
$ /usr/bin/python3 -c "import os; os.stat('/tmp/x\x00y')"
ValueError: embedded null byte
```

`os.stat` raises, but `pathlib.Path.exists()` (3.8+) catches the `ValueError` and returns `False`. Every
path lookup in the checker goes through `Path.exists()`, so a NUL byte yields an ordinary "path does
not exist under the root" violation, never a traceback.

**Verdict.** The catch-all stays what it is: a defensive net that turns an internal bug into a
reportable violation instead of a traceback. **It is not dead code in the strict sense, but no red proof
can be constructed for it from the record surface, because no record shape makes the checker raise.** It
is documented as a safety net; `loop/check-loop.py` was not weakened to manufacture one.

## §6 — the README compression (159 → 149 lines)

`loop/README.md` was 159 lines against the contract's 150-line target (acceptance item 11). It is now
**149 lines**. No rule and no pointer was dropped: every markdown link and every path reference in the
old file is still present, and the wording that was reworded or de-duplicated is quoted VERBATIM in
`loop/RATIONALE.md`'s new dated section "2026-12-13 — the README compression (the removed wording,
verbatim)".

```
$ wc -l loop/README.md
149 loop/README.md
```

The growth gate stays non-positive:

```
$ python3 loop/check-loop.py --today 2026-12-12 --growth-base 4ea11d1 --require-nonpositive-growth
growth: loop/README.md +93 -217 net -124
growth: total +93 -217 net -124
loop check passed: active 12/12 blocks (21954 B / 22000, oldest last-seen 51 days), inbox 2/15, rules 16/20 (10 enforced), retired lessons 5, retired rules 0, todo 25/25, unresolved verifier tokens: pnpm, the
```

exit **0**.

## §7 — the byte-reproducible fixture

The old fixture was stale (it no longer satisfied the required-field rules) and was given as md5s for 8
of its 16 files, so it could not be rebuilt byte for byte. The new fixture is written by a script —
`specs/loop-harness-refactor/harness/build.py` (archived in this repository) — so every file is quoted VERBATIM in
`specs/loop-harness-refactor/red-proofs.md` with its md5, and a reader can rebuild the same tree.

Green run:

```
$ cd "$LOOP_FIXTURE_SCRATCH/fixture" && python3 loop/check-loop.py --root . --today 2026-12-12   # default /tmp/loop-fixture/fixture
loop check passed: active 2/12 blocks (609 B / 22000, oldest last-seen 11 days), inbox 2/15, rules 3/20 (2 enforced), retired lessons 1, retired rules 1, todo 1/25, unresolved verifier tokens: none
```

exit **0**, stderr empty.

## §8 — the sweep after these changes

The sweep harness is `specs/loop-harness-refactor/harness/run.sh` (archived in this repository); it writes only under `$LOOP_SWEEP_SCRATCH` (default `/tmp/loop-sweep`).

```
$ bash specs/loop-harness-refactor/harness/run.sh
GREEN CONTROL  exit=0  stdout=loop check passed: active 12/12 blocks (21954 B / 22000, oldest last-seen 51 days), inbox 2/15, rules 16/20 (10 enforced), retired lessons 5, retired rules 0, todo 25/25, unresolved verifier tokens: pnpm, the
coverage: 94 templates, 94 proved, 0 unproved
```

**94 templates, 94 proved, 0 unproved.** The template count rose from 93 to 94 because of the new
`--require-resolvable` message; the call-site count rose from 99 to 100 because the malformed-rules-row
branch now registers the rule name. No template changed index, so every earlier case still proves the
template it was written for.

**The harness changed in three ways, all of them mechanical and none of them touching the measurement
method** (the AST census and the regex attribution are unchanged):

1. a per-case `extra` argument, so a case can run the checker with a flag (used by C94);
2. case C94, the red proof for the new template — one ACTIVE row with an unresolvable command, run with
   `--require-resolvable`;
3. the case anchors re-pointed at the reconciled records (the concurrent worker's reconciliation
   replaced `012.1`'s records with `013.1`'s, so the anchors named records that no longer exist), and
   C24's entry count raised from 13 to 14 (the inbox now holds two entries, so 14 make 16).

The green control needs the main line's `specs/013-board-view/`, so the harness copies it into its
scratch copy; without it the control is red with the two path violations above.

**The cases whose recorded output changed** (their templates are unchanged, their measured lines are
not):

| case | before | after |
|---|---|---|
| C41 | `... has 1631 characters of budgeted fields, over the budget of 1500` + a per-field line | `... has 1631 characters across all its fields, over the budget of 1500` — one line, no per-field line |
| C46 | the cell-count line + a dangling-baseline line | the cell-count line only |
| C94 | — | the new `--require-resolvable` line |

## §9 — the gate and the hooks

The branch worktree's own gate is red with two violations that the concurrent worker's reconciliation
introduced (`loop/CURRENT.md` points at the main line's unit directory, which is not in this worktree);
the merged tree is green:

```
$ python3 specs/loop-harness-refactor/measure.py   # builds the merged tree and prints the gate and hooks lines below
loop check passed: active 12/12 blocks (21954 B / 22000, oldest last-seen 51 days), inbox 2/15, rules 16/20 (10 enforced), retired lessons 5, retired rules 0, todo 25/25, unresolved verifier tokens: pnpm, the
```

exit **0**.

```
$ python3 specs/loop-harness-refactor/measure.py   # same run; the hooks line is `hooks merged`
PASS loop hook and context-pack smoke tests
```

exit **0**.

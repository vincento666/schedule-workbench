# Red proofs — `loop/check-loop.py`

The checks proved RED here are the ones in the case table and in the addenda; the
proofs are recorded as they were measured: the command, the exit code and the
violation lines the checker printed. **This file alone is not the complete coverage.**
The per-template sweep in `specs/loop-harness-refactor/red-proofs-sweep.md` gives an
individual red proof to every violation template of the final checker (md5
`28e500b61d1fdfb0af3bbbe9b3973267`); the "Coverage" section at the end records what
was still missing BEFORE that sweep, measured on the earlier checker (md5
`dad00625f85b8ed030a9aabbe04de0a7`). GREEN is proved by a copy of the real tree, which
the sweep records as its green control; the synthetic fixture below is stale for the
final checker, as Addendum 2 says.

## The tree these numbers belong to

| Item | Value |
|---|---|
| Checker under test | `loop/check-loop.py` (in the worktree `schedule-workbench-loop-refactor`) |
| Checker md5 | `643735d73407b07528817bbb63408c12` — the worker version these fixture cases were measured on; the final checker is `28e500b61d1fdfb0af3bbbe9b3973267` (Addendum 2) |
| Worktree root | `/Users/vincento/work/develop/schedule-workbench-loop-refactor` |
| Worktree HEAD | `4ea11d1f408e02a45127b933db8d72ed1af803b1` (branch `hygiene/loop-compound-refactor`) |
| Interpreter | `/usr/bin/python3` = Python 3.9.6 (standard library only) |
| Git | `git version 2.39.5 (Apple Git-154)` |
| Frozen clock | `--today 2026-12-12` in EVERY command below |
| `ACTIVE_BYTE_BUDGET` | 22000 (corrected from 20000) |

The proofs run against a SYNTHETIC fixture tree in a `mktemp -d` directory, not
against the repository's own records — so they measure the checker, not the
repo's current state. The repository's own records are measured separately, in
the last section.

## The fixture (GREEN)

The fixture is a minimal tree that satisfies every check. `loop/check-loop.py`
inside it is a byte-for-byte copy of the checker under test, so every case runs
the same command:

```
python3 loop/check-loop.py --root . --today 2026-12-12
```

with the case directory as the working directory.

Build it with:

```
FIXTURE=$(mktemp -d)/fixture && mkdir -p "$FIXTURE"/{loop/hooks,specs/demo,docs,scripts,web/e2e}
```

Files (md5 of each, so a reader can prove they rebuilt the same fixture):

| File | md5 |
|---|---|
| `AGENTS.md` | `e13c16c07eae9887de2fbbc2b9654dbe` |
| `docs/demo.md` | `ee4f422aa2e59ac35c164f100a028741` |
| `loop/CURRENT.md` | `89b017a42cde1da10be9a8eaba2a1bbb` |
| `loop/LESSONS-ARCHIVE.md` | `28daa3f3592b6aef0bb2b5cb4ecf09ec` |
| `loop/LESSONS-RETIRED.md` | `6ca51c609090a2ae34bc1ad543fcbbd6` |
| `loop/LESSONS-RULES.lock` | `fd575091ffe498d42b375db079388910` |
| `loop/LESSONS.md` | `6fefe6f1bff20a7181d62966c836ec60` |
| `loop/README.md` | `5af6c05a0c79b37cf09f9fef5846bbe5` |
| `loop/STATE.md` | `920da86143e1b6fdca6810867a81258c` |
| `loop/TODO.md` | `0c5bcaa48b76c0a73f46342db2f9ab23` |
| `loop/VERIFIERS.md` | `26d80cff772ba9b9c566fd696f9f1f6f` |
| `loop/hooks/pretool.sh` | `3137797405b96cc753a4be46add9fdce` |
| `scripts/demo.sh` | `3137797405b96cc753a4be46add9fdce` |
| `specs/demo/spec.md` | `294ebacf08bc9f9c2872db35f329ced6` |
| `specs/demo/tasks.md` | `30bb329a987cb711e8511217cc6b4ce3` |
| `web/e2e/fixtures.ts` | `9192488f70235ec36076ec66693e5f96` |

The stub files (`docs/demo.md`, `scripts/demo.sh`, `specs/demo/spec.md`,
`specs/demo/tasks.md`, `web/e2e/fixtures.ts`, `loop/hooks/pretool.sh`) exist so
that every path token the fixture references resolves. `loop/LESSONS.md` is
quoted in full below because it carries most of the checks.

`loop/LESSONS.md` (the fixture's copy):

```markdown
# Loop Lessons

## Active Lessons

Intro prose for the active section: every fenced block below is one distilled
lesson, and the index table above lists them in the same order.

### Active index

| ID | Topic | Class | Last seen | Executor |
|---|---|---|---|---|
| A-01 | Test-collection scope | judgment | 2026-12-01 | none |
| A-02 | Clock-freeze discipline | executable | 2026-12-05 | `web/e2e/fixtures.ts` |

```text
Block one: check the domain precondition a criterion silently assumes before
writing the criterion itself.
```

```text
Block two: freeze the clock and assert the exact instant, not that two reads
differ.
```

## Candidate Inbox

Candidates are digested into the active section and the root AGENTS.md at every
Compound Gate.

### L-01 A judgment lesson that no gate can enforce yet

- Seen: 2026-12-08
- Status: inbox
- Class: judgment
- Date: 2026-12-08
- LastSeen: 2026-12-10
- Context: the fixture unit wrote a rule that only a reviewer can check.
- Observation: keep the rule in prose until an executor can enforce it.
- Reconfirmed: `docs/demo.md`
- Next use: any new rule that only a reviewer can check.
- Why not executable: no gate reads the rule yet.

### L-02 An executable lesson whose executor already exists

- Seen: 2026-12-09
- Status: inbox
- Class: executable
- Date: 2026-12-09
- LastSeen: 2026-12-11
- Context: the fixture checker enforces the todo row cap from a script.
- Observation: the todo row cap is enforced by a script, so it can be an executor.
- Executor: `scripts/demo.sh`
- Reconfirmed: `docs/demo.md`
- Next use: when the todo table grows past its cap.

## Rules

### Rules ↔ executors

| Rule | Executor | Evidence | Status |
|---|---|---|---|
| The hook pair passes its smoke test | `loop/hooks/pretool.sh` | `docs/demo.md` | enforced |
| The inbox cap is enforced | `scripts/demo.sh` | red proof — `docs/demo.md` | enforced |
| The prose-only rule stays prose | none | none | prose-only |
```

`loop/LESSONS-RETIRED.md`:

```markdown
# Retired lessons

### Retired lessons

| Lesson | Last seen | Reason | Evidence | Date |
|---|---|---|---|---|
| The old todo cap | 2026-11-20 | The cap moved into the checker. | `docs/demo.md` | 2026-11-20 |

### Retired rules

| Rule | Original executor | Reason | Evidence | Date |
|---|---|---|---|---|
| Retired rule one | `scripts/demo.sh` | Merged into the checker. | `docs/demo.md` | 2026-11-20 |
```

`loop/LESSONS-RULES.lock`:

```
# active rule name baseline: keep in step with the rules table
The hook pair passes its smoke test
The inbox cap is enforced
The prose-only rule stays prose
Retired rule one
```

`loop/LESSONS-ARCHIVE.md`:

```markdown
# Lessons archive

- 2026-12-01 — promoted. Destination: ## Active Lessons — block one. Context: `docs/demo.md`
- 2026-12-02 — promoted. Destination: ## Active Lessons — block two. Context: `specs/demo/spec.md`
```

`loop/CURRENT.md`:

```markdown
# Current Loop

project: demo
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/demo/spec.md
contract_anchor: Demo unit 1
current_unit: 001.1
state: UNIT_001_1_OPEN
status: contracted
verifier: loop/VERIFIERS.md
verifier_anchor: demo-verifier
evidence_location: specs/demo/tasks.md
branch: main
base: demo-base
merge_target: main
review_fingerprint: 0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
success_predicate: the fixture's acceptance text.
goal_gate: the fixture's goal gate.
next: the fixture's next bounded action.
frozen_scope: the fixture's frozen scope.
```

`loop/STATE.md`:

```markdown
# Loop Recovery Snapshot

## Current Checkpoint
- The current unit is 001.1 and its candidate is on the tree.
- **Next bounded action:** run the fixture gate.
```

`loop/TODO.md`:

```markdown
# Deferred work

| Capability | Activation evidence | Initial state |
|---|---|---|
| A deferred capability | the evidence it needs | not started |
```

`loop/VERIFIERS.md`:

```markdown
# Verifiers

## Global gates

| Scope | Gate | Command |
|---|---|---|
| ACTIVE | root regression | `scripts/demo.sh` |
| ACTIVE | shell check | `test -z "x"` |

## demo-verifier

| Scope | Gate | Command |
|---|---|---|
| ACTIVE | unit gate | `scripts/demo.sh` |

## product-reentry

| Scope | Gate | Command |
|---|---|---|
| ACTIVE | reentry check | `unknown-tool --flag` |
```

### GREEN run

Command (working directory = the fixture root):

```
python3 loop/check-loop.py --root . --today 2026-12-12
```

Exit code: **0**

stdout:

```
loop check passed: active 2/12 blocks (615 B / 22000, oldest last-seen 11 days), inbox 2/15, rules 3/20 (2 enforced), retired lessons 1, retired rules 1, todo 1/25, unresolved verifier tokens: unknown-tool
```

stderr: empty.

`unknown-tool` is deliberately unresolvable: it exercises the REPORTED (not
failed) verifier-token list.

## The red cases

Each case copies the fixture into a fresh directory, breaks exactly ONE thing,
and runs the same command. The command for cases 01–24 is:

```
python3 loop/check-loop.py --root . --today 2026-12-12
```

(with the case directory as the working directory). Case 25 adds
`--growth-base` and `--require-nonpositive-growth`.

| # | Check | Mutation | Exit | First violation line |
|---|---|---|---|---|
| 01 | Active block count over cap (13 blocks) | 11 more blocks + 11 matching index rows | 1 | `loop/LESSONS.md: Active Lessons: 13 fenced blocks exceed the cap of 12` |
| 02 | Active section over the byte budget | 22000 B of prose added to the section | 1 | `loop/LESSONS.md: Active Lessons: the section body is 22617 B, over the budget of 22000 B` |
| 03 | Active index row missing for a block | delete the `A-02` index row | 1 | `loop/LESSONS.md: Active Lessons: the index has 1 rows for 2 fenced blocks` |
| 04 | Active `executable` row whose Executor path does not exist | Executor → `web/e2e/missing.ts` | 1 | `loop/LESSONS.md: Active Lessons: index row A-02 Executor: path does not exist under the root: web/e2e/missing.ts` |
| 05 | Inbox over cap (16 entries) | add `L-03`…`L-16` | 1 | `loop/LESSONS.md: Candidate Inbox: 16 entries have Status: inbox, over the cap of 15` |
| 06 | Inbox `executable` entry without `Executor` | delete the `Executor` bullet of `L-02` | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-02 is executable but names no Executor path` |
| 07 | Inbox `judgment` entry with `LastSeen` 91 days before `--today` | `L-01` Date → `2026-09-01`, LastSeen → `2026-09-12` | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-01 is a judgment last seen 91 days ago, over the 90 day lifetime` |
| 08 | Inbox `one-off` entry left in the inbox | `L-01` Class → `one-off` | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-01 is a one-off lesson left in the inbox; archive it instead` |
| 09 | Inbox entry whose `Observation` exceeds its field budget | `L-02` Observation → 801 chars | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-02 has a Observation field of 801 characters, over the budget of 800` |
| 10 | Rules table with a duplicate rule name | repeat the `prose-only` row | 1 | `loop/LESSONS.md: the rules table repeats the rule 'The prose-only rule stays prose'` |
| 11 | New `enforced` row whose Evidence lacks `red proof` | Evidence → `` `docs/demo.md` `` | 1 | `loop/LESSONS.md: the enforced rule 'The inbox cap is enforced' must carry the literal token 'red proof' in its Evidence` |
| 12 | `enforced` row whose Executor path does not exist | Executor → `scripts/missing.sh` | 1 | `loop/LESSONS.md: the enforced rule 'The inbox cap is enforced' Executor: path does not exist under the root: scripts/missing.sh` |
| 13 | Retired lesson row without an evidence path | Evidence → `none` | 1 | `loop/LESSONS-RETIRED.md: ### Retired lessons row 'The old todo cap' has no evidence path` |
| 14 | Baseline lock naming a rule in neither table | add `A rule nobody registered` | 1 | `loop/LESSONS-RULES.lock: the baseline rule 'A rule nobody registered' is in neither the active rules table nor the retired rules` |
| 15 | Active rule missing from the baseline lock | delete `The prose-only rule stays prose` | 1 | `loop/LESSONS-RULES.lock: the active rule 'The prose-only rule stays prose' is missing from the baseline` |
| 16 | Archive pointer to a missing path | `docs/demo.md` → `docs/missing.md` | 1 | `loop/LESSONS-ARCHIVE.md: line 3 points at the missing path docs/missing.md` |
| 17 | CURRENT `status` outside the allow-list | `status: contracted` → `status: draft` | 1 | `loop/CURRENT.md: status 'draft' is outside the allow-list (contracted/active/implementing/closed-loop/repairing)` |
| 18 | CURRENT `goal_gate` over 1200 bytes | 1300 B of indented value lines under `goal_gate` | 1 | `loop/CURRENT.md: the goal_gate field is 1300 B over its value lines, over the budget of 1200 B` |
| 19 | CURRENT comment block over 600 bytes | a 714 B column-0 `#` comment block | 1 | `loop/CURRENT.md: the comment lines total 714 B, over the budget of 600 B` |
| 20 | STATE not naming the current unit | `001.1` → `001.2` | 1 | `loop/STATE.md: does not name the current unit '001.1'` |
| 21 | TODO row containing `RESOLVED` | third cell → `RESOLVED by the fixture gate` | 1 | `loop/TODO.md: row 1 carries the closed marker 'RESOLVED'` |
| 22 | TODO cell over 400 characters | second cell → 401 chars | 1 | `loop/TODO.md: row 1 has a cell of 401 characters, over the budget of 400` |
| 23 | VERIFIERS section outside the allow-list | `## demo-verifier` → `## demo-verifier-old` | 1 | `loop/VERIFIERS.md: the section 'demo-verifier-old' is outside the allow-list (Global gates, demo-verifier, product-reentry)` |
| 24 | VERIFIERS `ACTIVE` row whose command starts with `rtk` | command → `` `rtk run demo` `` | 1 | `loop/VERIFIERS.md: an ACTIVE row runs the command '`rtk run demo`', whose first token is 'rtk'` |
| 25 | `--require-nonpositive-growth` against a base with net growth | 4 lines added to `AGENTS.md`, 2 to `loop/README.md` | 1 | `AGENTS.md: the growth against base 3fce7b0fd94dcfaf6796a6fbea95836700141100 is net +6 lines (added 4, deleted 0); the gate requires non-positive growth` |

Each case printed EXACTLY ONE violation line (the table shows that line) and
exited 1. No case produced a traceback.

### The exact mutations

Every case starts from a fresh copy of the fixture:

```
CASE=$(mktemp -d)/case-NN && cp -R "$FIXTURE" "$CASE" && cd "$CASE"
```

and then applies one of the following (python3, run with the case directory as
the working directory).

**01 — Active block count over cap (13 blocks).** 11 index rows and 11 matching
fenced blocks are appended, so the row/block correspondence stays intact and
the CAP is the only thing broken:

```python
rows = "".join("| A-%02d | Extra lesson %d | judgment | 2026-12-06 | none |\n" % (n, n) for n in range(3, 14))
text = text.replace("| A-02 | Clock-freeze discipline | executable | 2026-12-05 | `web/e2e/fixtures.ts` |\n",
                    "| A-02 | Clock-freeze discipline | executable | 2026-12-05 | `web/e2e/fixtures.ts` |\n" + rows)
blocks = "".join("\n```text\nBlock %d: an extra lesson that only exists to push the section over the cap.\n```\n" % n for n in range(3, 14))
text = text.replace("\n## Candidate Inbox\n", blocks + "\n## Candidate Inbox\n")
```

**02 — Active section over the byte budget.** 22000 B of prose (no fence, no
table) is inserted before the index table:

```python
filler = ("The fixture keeps this paragraph long on purpose. " * 500)[:22000]
text = text.replace("### Active index\n", filler + "\n\n### Active index\n")
```

**03 — Active index row missing for a block.** One row is deleted, both blocks
stay:

```python
text = text.replace("| A-02 | Clock-freeze discipline | executable | 2026-12-05 | `web/e2e/fixtures.ts` |\n", "")
```

**04 — Active `executable` row whose Executor path does not exist.** The path
is renamed, not deleted:

```python
text = text.replace("`web/e2e/fixtures.ts`", "`web/e2e/missing.ts`")
```

**05 — Inbox over cap (16 entries).** 14 well-formed entries are added, so the
CAP is the only thing broken:

```python
for n in range(3, 17):
    entries += ("\n### L-%02d A filler candidate %d\n\n- Seen: 2026-12-09\n- Status: inbox\n"
                "- Class: judgment\n- Date: 2026-12-09\n- LastSeen: 2026-12-09\n"
                "- Context: the fixture needs more candidates to reach the cap.\n"
                "- Observation: the cap is a number, so the fixture fills the inbox with it.\n"
                "- Next use: when the fixture is rebuilt.\n"
                "- Why not executable: the filler entry has no executor.\n" % (n, n))
text = text.replace("\n## Rules\n", entries + "\n## Rules\n")
```

**06 — Inbox `executable` entry without `Executor`.**

```python
text = text.replace("- Executor: `scripts/demo.sh`\n", "")
```

**07 — Inbox `judgment` entry with `LastSeen` 91 days before `--today`**
(2026-12-12 − 91 days = 2026-09-12; Date is moved back so `Date ≤ LastSeen`
still holds):

```python
text = text.replace("- Date: 2026-12-08\n", "- Date: 2026-09-01\n")
text = text.replace("- LastSeen: 2026-12-10\n", "- LastSeen: 2026-09-12\n")
```

**08 — Inbox `one-off` entry left in the inbox.**

```python
text = text.replace("- Class: judgment\n", "- Class: one-off\n")
```

**09 — Inbox entry whose `Observation` exceeds its field budget** (801 chars
against the 800 cap; the four-field total stays under 1500):

```python
text = text.replace("- Observation: the todo row cap is enforced by a script, so it can be an executor.\n",
                    "- Observation: " + ("x" * 801) + "\n")
```

**10 — Rules table with a duplicate rule name.**

```python
row = "| The prose-only rule stays prose | none | none | prose-only |\n"
text = text.replace(row, row + row)
```

**11 — New `enforced` row whose Evidence lacks `red proof`.** The rule is not
in `GRANDFATHERED`, so its Evidence must carry the literal token:

```python
text = text.replace("| The inbox cap is enforced | `scripts/demo.sh` | red proof — `docs/demo.md` | enforced |",
                    "| The inbox cap is enforced | `scripts/demo.sh` | `docs/demo.md` | enforced |")
```

**12 — `enforced` row whose Executor path does not exist.**

```python
text = text.replace("| The inbox cap is enforced | `scripts/demo.sh` | red proof — `docs/demo.md` | enforced |",
                    "| The inbox cap is enforced | `scripts/missing.sh` | red proof — `docs/demo.md` | enforced |")
```

**13 — Retired lesson row without an evidence path.**

```python
text = text.replace("| The old todo cap | 2026-11-20 | The cap moved into the checker. | `docs/demo.md` | 2026-11-20 |",
                    "| The old todo cap | 2026-11-20 | The cap moved into the checker. | none | 2026-11-20 |")
```

**14 — Baseline lock naming a rule that is in neither table.**

```python
text = text.replace("Retired rule one\n", "Retired rule one\nA rule nobody registered\n")
```

**15 — Active rule missing from the baseline lock.**

```python
text = text.replace("The prose-only rule stays prose\n", "")
```

**16 — Archive pointer to a missing path.**

```python
text = text.replace("`docs/demo.md`", "`docs/missing.md`")
```

**17 — CURRENT `status` outside the allow-list.**

```python
text = text.replace("status: contracted\n", "status: draft\n")
```

**18 — CURRENT `goal_gate` over 1200 bytes.** The over-budget bytes are in the
field's INDENTED VALUE LINES, so the violation holds under either reading of
"the field's value lines (the key line excluded)":

```python
filler = ("  " + ("The fixture's goal gate records the measured facts. " * 40))[:1300]
text = text.replace("goal_gate: the fixture's goal gate.\n",
                    "goal_gate: the fixture's goal gate.\n" + filler + "\n")
```

**19 — CURRENT comment block over 600 bytes.** The comment lines are at column
0, as the budget defines them:

```python
filler = ("# " + ("The fixture's comment line explains the measurement. " * 20))[:700]
text = text + "\n" + filler + "\n"
```

**20 — STATE not naming the current unit.**

```python
text = text.replace("001.1", "001.2")
```

**21 — TODO row containing `RESOLVED`.**

```python
text = text.replace("| A deferred capability | the evidence it needs | not started |",
                    "| A deferred capability | the evidence it needs | RESOLVED by the fixture gate |")
```

**22 — TODO cell over 400 characters.**

```python
text = text.replace("| A deferred capability | the evidence it needs | not started |",
                    "| A deferred capability | " + ("y" * 401) + " | not started |")
```

**23 — VERIFIERS section outside the allow-list.**

```python
text = text.replace("## demo-verifier\n", "## demo-verifier-old\n")
```

**24 — VERIFIERS `ACTIVE` row whose command starts with `rtk`.**

```python
text = text.replace('| ACTIVE | shell check | `test -z "x"` |', "| ACTIVE | shell check | `rtk run demo` |")
```

**25 — `--require-nonpositive-growth` against a base with net growth.** A
THROWAWAY git repository is created in the temp directory; the repository's own
git state is never touched:

```
GROW=$(mktemp -d)/case-25 && cp -R "$FIXTURE" "$GROW" && cd "$GROW"
git init -q .
git add -A
git -c user.email=fixture@example.com -c user.name=Fixture commit -q -m "fixture base"
BASE=$(git rev-parse HEAD)
printf '\n## A new section the fixture grew\n\nOne more line.\n' >> AGENTS.md
printf '\nA new line in the loop README.\n' >> loop/README.md
python3 loop/check-loop.py --root . --today 2026-12-12 --growth-base "$BASE" --require-nonpositive-growth
```

Exit code: **1**

stderr:

```
AGENTS.md: the growth against base 3fce7b0fd94dcfaf6796a6fbea95836700141100 is net +6 lines (added 4, deleted 0); the gate requires non-positive growth
```

stdout (the growth report):

```
growth: AGENTS.md +4 -0 net +4
growth: loop/README.md +2 -0 net +2
growth: total +6 -0 net +6
```

Without `--require-nonpositive-growth` the same run reports the growth and
exits 0 (report-only), which is the behaviour the flag is meant to switch.

## The run against a tree with NO new structure

The fixture's `loop/LESSONS.md` is replaced by a tree that has only the
`## Active Lessons` section with its fenced blocks — no index table, no inbox,
no rules table — and the two new files are removed:

```
NOSTRUCT=$(mktemp -d)/case-no-structure && cp -R "$FIXTURE" "$NOSTRUCT" && cd "$NOSTRUCT"
rm -f loop/LESSONS-RETIRED.md loop/LESSONS-RULES.lock
# loop/LESSONS.md replaced by:
#   # Loop Lessons
#   ## Active Lessons
#   <intro prose>
#   ```text ... ```   (two blocks)
python3 loop/check-loop.py --root . --today 2026-12-12
```

Exit code: **1** — violations are REPORTED, and there is NO traceback:

```
loop/LESSONS.md: Active Lessons: the '### Active index' table is missing
loop/LESSONS.md: the '## Candidate Inbox' section is missing
loop/LESSONS.md: the '### Rules ↔ executors' table is missing
loop/LESSONS-RETIRED.md: missing or unreadable
```

## The run against the repository's own records

The same checker, run against the real records in
`/Users/vincento/work/develop/schedule-workbench-loop-refactor` at HEAD
`4ea11d1f408e02a45127b933db8d72ed1af803b1`:

```
python3 loop/check-loop.py --today 2026-12-12
```

Exit code: **1**, 52 violation lines on the earlier checker (the final checker prints 61 — see `specs/loop-harness-refactor/red-proofs-sweep.md` §6), no traceback. The tree does not carry the
new structure yet, so the checker reports it — this is the standing RED for the
refactor. The first lines:

```
loop/LESSONS.md: Active Lessons: the section body is 23756 B, over the budget of 22000 B
loop/LESSONS.md: Active Lessons: 23 fenced blocks exceed the cap of 12
loop/LESSONS.md: Active Lessons: the '### Active index' table is missing
loop/LESSONS.md: Candidate Inbox: no '### L-<digits> <title>' entry is present
loop/LESSONS.md: the '### Rules ↔ executors' table is missing
loop/LESSONS-RETIRED.md: missing or unreadable
loop/CURRENT.md: the goal_gate field is 10449 B over its value lines, over the budget of 1200 B
loop/CURRENT.md: the next field is 1212 B over its value lines, over the budget of 1200 B
loop/CURRENT.md: the comment lines total 2268 B, over the budget of 600 B
loop/STATE.md: the file is 5288 B, over the budget of 3000 B
loop/TODO.md: the table has 33 rows, over the cap of 25
```

These numbers are assertions about THAT tree at THAT commit. Re-measure them
after the records change.

## Robustness checks (not red cases, but they are part of the deliverable)

| Check | Command | Exit | Observed |
|---|---|---|---|
| Usage error: bad `--today` | `python3 loop/check-loop.py --root . --today not-a-date` | 2 | `usage error: --today is not an ISO date: not-a-date` |
| Usage error: unknown flag | `python3 loop/check-loop.py --nope` | 2 | argparse usage error |
| Usage error: `--root` is not a directory | `python3 loop/check-loop.py --root /tmp/definitely-not-here-12345` | 2 | `usage error: --root is not a directory: /tmp/definitely-not-here-12345` |
| The checker writes nothing | `find . -type f` before and after a run | — | identical file set; the checker creates no file |
| A fenced TEMPLATE block in the inbox is not an entry | insert a ```text block listing `- Seen:` … `- Next use:` into the Candidate Inbox | 0 | still GREEN; the template is neither an entry nor a field of one |
| `shutil.which` and the builtins decide the VERIFIERS report | the fixture's `unknown-tool` command | 0 | reported, not failed: `unresolved verifier tokens: unknown-tool` |

## Documented interpretations

The brief left a few points open. Each was resolved once, and the resolution
is recorded here rather than left implicit in the code.

1. **A field's byte budget in `loop/CURRENT.md`** is measured on the field's
   VALUE LINES, with the key line excluded, exactly as the brief words it. The
   brief's parenthetical is ambiguous between "the key line is excluded" and
   "the key's own text is excluded"; the red case 18 puts the over-budget
   bytes in the INDENTED VALUE LINES, so the violation holds under BOTH
   readings.
2. **`Original executor` in the retired-rules table** must be non-empty; when
   it is not the literal `none` it must name at least one existing path. The
   brief only says it "may be the literal `none`".
3. **The `red proof` token** is matched as an exact, case-sensitive substring
   of the Evidence cell (a faithful port of the reference checker's literal
   `红证` match).
4. **The closed-row markers in `loop/TODO.md`** (`RESOLVED`, `DONE by`,
   `This row is closed`, `REFUTED`) are matched as exact, case-sensitive
   substrings.
5. **A path token** is a token that starts with one of the known repository
   roots (`loop`, `specs`, `openspec`, `web`, `packages`, `tests`, `src`,
   `docs`, `scripts`, `artifacts`), taken both from backticked spans and from
   bare tokens; a trailing `#anchor` and trailing `,.;:)` punctuation are
   stripped before the path is looked up.
6. **The Candidate Inbox's required-field, class and budget checks apply to
   EVERY entry in the section**, not only to the ones whose `Status` is
   `inbox`; the CAP counts only the `Status: inbox` entries. The
   `one-off`-in-the-inbox and the 90-day judgment lifetime are checked as
   written.
7. **An inbox entry's fields are single-line bullets** (`- Name: value`), as
   the brief states; a field's value is the text after the colon on its own
   line. `loop/CURRENT.md` keeps the multi-line continuation rule, which the
   brief specifies separately.
8. **A missing `loop/LESSONS-RETIRED.md` is a violation** (the brief marks only
   `loop/LESSONS-RULES.lock` and `loop/LESSONS-ARCHIVE.md` as "skip silently
   when absent"), and the same applies to a missing `loop/LESSONS.md`.
9. **The `## Active Lessons` byte budget** is measured on the section body from
   the heading line to the line before the next column-0 `## ` heading, joined
   with `\n` — so the intro prose and the `### Active index` table that sit
   between the heading and the first fence are part of the measurement.
10. **`git rev-parse --verify <base>^{commit}`** is the only git probe used
    for the `base` field. When `--root` is not inside a git work tree the
    command fails with "not a git repository", and the check is SKIPPED
    SILENTLY (a base that is absent for any other reason is a violation). No
    other git subcommand is invoked.

## Addendum 2026-12-12 — the checker's CURRENT-field measurement changed after those proofs

### What moved, and what did not

The 25 fixture cases and the GREEN fixture run above were measured on the worker
version of the checker, md5 `643735d73407b07528817bbb63408c12`. The file in this
worktree is now md5 `dad00625f85b8ed030a9aabbe04de0a7`. The two differ by exactly
three hunks, all inside the `loop/CURRENT.md` field measurement:

1. the module docstring — a field's byte budget is measured on the WHOLE field
   (its key line plus its continuation lines) instead of on its value lines alone;
2. `parse_current_fields` returns `(values, value_lines, key_lines)` instead of
   `(values, value_lines)` and records each key's raw key line;
3. `measure_field(key_line, continuation_lines)` measures the whole field, both
   call sites pass the key line, and the violation reads
   `the %s field is %d B, over the budget of %d B` instead of
   `the %s field is %d B over its value lines, over the budget of %d B`.

The reason for the change: under the former measurement a field whose entire
value sat on its key line measured 0 B, so a long single-line value could not be
caught by its budget.

Those hunks reach no other check. Cases 01–17 and 19–25 therefore exercise code
this change does not touch, and they were NOT re-run against the new md5; the
disclosure is in this unit's ledger. Case 18 was re-measured on the new file and
case 26 was added, both on a copy of the real tree — the fixture directory was
deleted after the proofs above were recorded.

### The runs measured on the current file

All of them use `/usr/bin/python3` (3.9.6) and `--today 2026-12-12`.

#### The pre-refactor tree (the contract's acceptance item 2)

```
base=$(mktemp -d) && git archive 4ea11d1 | tar -x -C "$base" \
  && python3 loop/check-loop.py --root "$base" --today 2026-12-12
```

Exit code: **1**. stdout: 0 lines. stderr: 53 violation lines, no traceback.

```
loop/LESSONS.md: Active Lessons: the section body is 23756 B, over the budget of 22000 B
loop/LESSONS.md: Active Lessons: 23 fenced blocks exceed the cap of 12
loop/LESSONS.md: Active Lessons: the '### Active index' table is missing
loop/LESSONS.md: Candidate Inbox: no '### L-<digits> <title>' entry is present
loop/LESSONS.md: the '### Rules ↔ executors' table is missing
loop/LESSONS-RETIRED.md: missing or unreadable
loop/CURRENT.md: the goal_gate field is 10696 B, over the budget of 1200 B
loop/CURRENT.md: the next field is 1325 B, over the budget of 1200 B
loop/CURRENT.md: the success_predicate field is 1916 B, over the budget of 600 B
loop/CURRENT.md: the comment lines total 2268 B, over the budget of 600 B
loop/STATE.md: the file is 5288 B, over the budget of 3000 B
loop/TODO.md: the table has 33 rows, over the cap of 25
loop/TODO.md: row 9 has a cell of 1160 characters, over the budget of 400
loop/TODO.md: row 10 has a cell of 3750 characters, over the budget of 400
loop/TODO.md: row 13 has a cell of 1298 characters, over the budget of 400
loop/TODO.md: row 14 has a cell of 1020 characters, over the budget of 400
loop/TODO.md: row 15 carries the closed marker 'RESOLVED'
loop/TODO.md: row 15 has a cell of 765 characters, over the budget of 400
loop/TODO.md: row 16 has a cell of 410 characters, over the budget of 400
loop/TODO.md: row 17 has a cell of 578 characters, over the budget of 400
loop/TODO.md: row 18 has a cell of 1518 characters, over the budget of 400
loop/TODO.md: row 19 carries the closed marker 'RESOLVED'
loop/TODO.md: row 19 has a cell of 831 characters, over the budget of 400
loop/TODO.md: row 20 carries the closed marker 'DONE by'
loop/TODO.md: row 20 has a cell of 1064 characters, over the budget of 400
loop/TODO.md: row 21 carries the closed marker 'RESOLVED'
loop/TODO.md: row 21 carries the closed marker 'DONE by'
loop/TODO.md: row 21 has a cell of 1654 characters, over the budget of 400
loop/TODO.md: row 22 carries the closed marker 'RESOLVED'
loop/TODO.md: row 22 carries the closed marker 'This row is closed'
loop/TODO.md: row 22 has a cell of 1012 characters, over the budget of 400
loop/TODO.md: row 23 carries the closed marker 'REFUTED'
loop/TODO.md: row 23 has a cell of 1880 characters, over the budget of 400
loop/TODO.md: row 24 has a cell of 1375 characters, over the budget of 400
loop/TODO.md: row 25 has a cell of 1018 characters, over the budget of 400
loop/TODO.md: row 26 has a cell of 713 characters, over the budget of 400
loop/TODO.md: row 27 has a cell of 1005 characters, over the budget of 400
loop/TODO.md: row 28 has a cell of 895 characters, over the budget of 400
loop/TODO.md: row 30 has a cell of 711 characters, over the budget of 400
loop/TODO.md: row 31 has a cell of 623 characters, over the budget of 400
loop/TODO.md: row 32 carries the closed marker 'RESOLVED'
loop/TODO.md: row 32 has a cell of 743 characters, over the budget of 400
loop/TODO.md: row 33 has a cell of 601 characters, over the budget of 400
loop/VERIFIERS.md: the section '010-week-start-reachability' is outside the allow-list (012-team-dimension-model, Global gates, product-reentry)
loop/VERIFIERS.md: the section 'verification-hygiene (closed)' is outside the allow-list (012-team-dimension-model, Global gates, product-reentry)
loop/VERIFIERS.md: the section '011-gantt-time-axis' is outside the allow-list (012-team-dimension-model, Global gates, product-reentry)
loop/VERIFIERS.md: the section '009-view-consistency-completion (closed)' is outside the allow-list (012-team-dimension-model, Global gates, product-reentry)
loop/VERIFIERS.md: the section '008-consistency-and-integrity' is outside the allow-list (012-team-dimension-model, Global gates, product-reentry)
loop/VERIFIERS.md: the section '007-multiday-gantt' is outside the allow-list (012-team-dimension-model, Global gates, product-reentry)
loop/VERIFIERS.md: the section '006-table-timeline-estimates (closed)' is outside the allow-list (012-team-dimension-model, Global gates, product-reentry)
loop/VERIFIERS.md: the section '005-execution-layer (closed)' is outside the allow-list (012-team-dimension-model, Global gates, product-reentry)
loop/VERIFIERS.md: the section '004-views-inbox (closed)' is outside the allow-list (012-team-dimension-model, Global gates, product-reentry)
loop/VERIFIERS.md: the section 'Closed-Loop Command Candidates' is outside the allow-list (012-team-dimension-model, Global gates, product-reentry)
```

#### A copy of the real tree, unmutated

```
copy=$(mktemp -d) && mkdir -p "$copy/tree" && rsync -a --exclude .git ./ "$copy/tree/" \
  && python3 "$copy/tree/loop/check-loop.py" --root "$copy/tree" --today 2026-12-12
```

Exit code: **0**. stdout:

```
loop check passed: active 12/12 blocks (21953 B / 22000, oldest last-seen 51 days), inbox 3/15, rules 16/20 (10 enforced), retired lessons 5, retired rules 0, todo 25/25, unresolved verifier tokens: pnpm
```

#### Case 18, re-measured — CURRENT `goal_gate` over 1200 bytes

Mutation, on a fresh copy of the real tree: one indented continuation line of
1300 B is inserted immediately before the `next:` key line, so it becomes the
last value line of `goal_gate` (752 B before the mutation).

```
python3 "$case/tree/loop/check-loop.py" --root "$case/tree" --today 2026-12-12
```

Exit code: **1**. The single violation line:

```
loop/CURRENT.md: the goal_gate field is 2052 B, over the budget of 1200 B
```

#### Case 26, new — a single-line value the former measurement could not see

Mutation, on a fresh copy of the real tree: the whole `success_predicate` field
is replaced by ONE key line of 719 B with no continuation line.

```
python3 "$case/tree/loop/check-loop.py" --root "$case/tree" --today 2026-12-12
```

Exit code: **1**. The single violation line:

```
loop/CURRENT.md: the success_predicate field is 719 B, over the budget of 600 B
```

Control: the former measurement (the field's value lines, key line excluded),
re-implemented inline because the worker-version file is retained neither in the
tree nor in git, reads **0 B over 1 (blank) value line** on that same tree — the
old checker could not have fired on it.

#### The pack's overflow behaviour (the contract's acceptance item 12)

Both runs read this worktree's records; only the pack code differs (the base
script runs through process substitution):

```
LOOP_CONTEXT_LESSONS_MAX_BYTES=8000 loop/context-pack.sh --role orchestrator
LOOP_CONTEXT_LESSONS_MAX_BYTES=8000 bash <(git show 4ea11d1:loop/context-pack.sh) --role orchestrator
```

| Pack | Bytes | Index rows | Fenced blocks kept | Overflow line |
|---|---|---|---|---|
| this branch | 19806 | 12 | 3 (the newest) | `[omitted the 9 oldest Active Lessons blocks (A-01 A-02 A-03 A-04 A-05 A-06 A-07 A-08 A-09) to fit 8000 — the full set is in loop/LESSONS.md]` |
| base `4ea11d1` | 23061 | 12 | 7 (the oldest bytes) | `[truncated at 8000 bytes — the full set is in loop/LESSONS.md]` |

#### The growth gate

```
python3 loop/check-loop.py --today 2026-12-12 --growth-base 4ea11d1 --require-nonpositive-growth
```

Exit code: **0**. stdout:

```
growth: loop/README.md +99 -213 net -114
growth: total +99 -213 net -114
loop check passed: active 12/12 blocks (21953 B / 22000, oldest last-seen 51 days), inbox 3/15, rules 16/20 (10 enforced), retired lessons 5, retired rules 0, todo 25/25, unresolved verifier tokens: pnpm
```

#### The hooks and the four role packs

```
loop/hooks/test-hooks.sh
```

Exit code: **0**, `PASS loop hook and context-pack smoke tests`. The packs:
orchestrator 34943 B, builder 34947 B, checker 34947 B, reviewer 34949 B.

## Coverage — the message templates this file did NOT prove before the sweep

**Scope: measured on the earlier checker (md5 `dad00625f85b8ed030a9aabbe04de0a7`), before the five
missing checks were added and before the sweep. It is kept as the record of what was missing then; for
the final checker the authoritative per-template proofs are in
`specs/loop-harness-refactor/red-proofs-sweep.md`.**

Measured on 2026-12-12 on this worktree (checker md5 `dad00625f85b8ed030a9aabbe04de0a7`): an AST walk over
`loop/check-loop.py` collected every `self.add(` message template (90 distinct), and each was matched
against the 81 distinct recorded violation lines in this file (the 53-line base-tree block, the case
table's first-violation column, the addendum's runs and the robustness table). 29 templates are matched;
the 61 below are not. They are live code, not dead branches — the incremental Reviewer probed several
of them on 2026-12-12 and they fire.

The same Reviewer rebuilt the fixture from this file and re-ran every case against the CURRENT checker:
the green run's stdout was byte-identical, 23 of the 24 fixture cases reproduced byte-identically, case 18
fired with the whole-field wording, and cases 25 and 26 reproduced byte-identically.

- `%s has %d characters of budgeted fields, over the budget of %d`
- `%s has Class %r, expected one of %s`
- `%s has Date %s later than LastSeen %s`
- `%s has LastSeen %s, later than today`
- `%s has LastSeen later than Date and needs a Reconfirmed path`
- `%s has Status %r, expected one of %s`
- `%s has the non-ISO Date %r`
- `%s has the non-ISO LastSeen %r`
- `%s is a judgment and must carry a 'Why not executable:' field`
- `%s is a judgment and must not carry an Executor field`
- `%s is executable and must not carry a 'Why not executable:' field`
- `%s is missing the %s field`
- `%s is missing the Observation / Lesson field`
- `%s names no path: %r`
- `%s repeats the name %r`
- `%s row %d has %d cells, expected 5`
- `%s row %d has an empty %s`
- `%s row %r has an Original executor that names no path`
- `%s row %r has no Original executor`
- `%s row %r has no Reason`
- `%s row %r has the Date %s, later than today`
- `%s row %r has the non-ISO Date %r`
- `Active Lessons: duplicate index ID %s`
- `Active Lessons: fenced block %d is never closed`
- `Active Lessons: index row %d has %d cells, expected 5`
- `Active Lessons: index row %d has the malformed ID %r`
- `Active Lessons: index row %s has 'Last seen' %s, later than today`
- `Active Lessons: index row %s has Class %r, expected one of %s`
- `Active Lessons: index row %s has an empty Topic`
- `Active Lessons: index row %s has the non-ISO 'Last seen' %r`
- `Active Lessons: index row %s is executable but its Executor names no path`
- `Active Lessons: index row %s is judgment but its Executor is %r, expected 'none'`
- `Active Lessons: the '### Active index' section has no table`
- `Active Lessons: the index header is %r, expected %r`
- `Candidate Inbox: duplicate entry ID %s`
- `Candidate Inbox: entry %s has no title`
- `an ACTIVE row has an empty command`
- `an ACTIVE row runs the command %r, whose first token is 'rtk'`
- `base %s does not resolve to a commit`
- `cannot be read (%s)`
- `cannot be read as UTF-8 text (%s)`
- `contract must not be a tasks.md file: %r`
- `has no 'Next bounded action:' line`
- `internal error while checking the records: %r`
- `review_fingerprint is not 64 hex characters: %r`
- `rules row %d has %d cells, expected 4`
- `the %r section has no table`
- `the %s header is %r, expected %r`
- `the '## Active Lessons' section is missing`
- `the '### Rules ↔ executors' section has no table`
- `the baseline repeats the rule %r`
- `the current unit is unknown, so the unit name cannot be checked`
- `the enforced rule %r has an Executor that names no path`
- `the enforced rule %r must carry an existing path in its Evidence`
- `the enforced rule %r must carry the literal token 'red proof' in its Evidence`
- `the growth against base %s is net %+d lines (added %d, deleted %d); the gate requires non-positive growth`
- `the required field %s is missing`
- `the retired rule %r is still in the active rules table`
- `the rule %r has Status %r, expected it to start with enforced, partial or prose-only`
- `the rules header is %r, expected %r`
- `the rules table has %d rows, over the cap of %d`

## Addendum 2 — the checker changed again after the review, and the fixture is no longer green

The Reviewer's BLOCK (2026-12-12) was cleared by the human's ruling: add the missing red proofs, do
not change the contract and do not weaken the checker. Five checks the review found missing were
implemented first, so their proofs belong to the same sweep:

- `checker`, `reviewer` and `review_fingerprint` are now required fields of `loop/CURRENT.md`
  (DECIDED-4 names them);
- a retired lesson's `Last seen` must be an ISO date, its `Reason` must name the DECIDED-1 criterion
  (`non-core`), and its original text must sit under a `### <lesson>` heading in
  `loop/LESSONS-ARCHIVE.md`;
- `loop/LESSONS-RULES.lock` must exist, and a retired RULE missing from the lock is now a violation;
- the `rtk` command check covers every verifier row, not only the `ACTIVE` ones.

The checker is now md5 `28e500b61d1fdfb0af3bbbe9b3973267`, so two records above are stale for this
file: the 53-line pre-refactor-tree output (the re-recorded run is in
`specs/loop-harness-refactor/red-proofs-sweep.md`), and the GREEN fixture — the quoted fixture's
`loop/CURRENT.md` carries no `checker:` and no `reviewer:` line, so it no longer satisfies the new
required fields. The green side is now the real-tree copy, which the sweep records as its green
control.

Measured by the incremental Reviewer on 2026-12-12: at cap 8000 the pack built from the BASE tree is
41,624 B with 11 complete blocks; the 23,061 B / 7-block figure recorded above is the base SCRIPT run
against this branch's records, which is the same-tree control that isolates the pack change.

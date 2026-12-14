# Red-proof sweep — `loop/check-loop.py`

Every violation-message template the checker can print has an individual red proof: one mutation, on a copy of the real tree, that makes the checker print exactly that message. The checker itself is not modified and is not weakened; the contract is not changed. This file records the runs that back the contract's acceptance item 3.

## 1. The tree this belongs to

| | |
|---|---|
| worktree | `/Users/vincento/work/develop/schedule-workbench-loop-refactor` |
| branch | `hygiene/loop-compound-refactor` |
| base commit | `4ea11d1` |
| checker | `loop/check-loop.py`, md5 `e3081392d4dec2f985473eee165334ba` (was `28e500b61d1fdfb0af3bbbe9b3973267`; see the addendum at the end) |
| python | `Python 3.9.6` (the checker is 3.9-compatible and dependency-free) |
| frozen clock | `--today 2026-12-12` on every run |
| harness | `specs/loop-harness-refactor/harness/run.sh` (archived in this repository; rebuilds the copies under `$LOOP_SWEEP_SCRATCH`, default `/tmp/loop-sweep`, reruns every case, prints the table below) |

The copy is made with

```sh
tmp=$(mktemp -d) && mkdir -p "$tmp/tree" \
  && rsync -a --exclude .git /Users/vincento/work/develop/schedule-workbench-loop-refactor/ "$tmp/tree/"
```

and every case runs the same command on the mutated copy:

```sh
python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12
```

Nothing inside the repository is written by the sweep. The only file this task adds to the repository is this one.

### Green control

```sh
python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12
```

exit code **0**, stdout:

```
loop check passed: active 12/12 blocks (21954 B / 22000, oldest last-seen 51 days), inbox 2/15, rules 16/20 (10 enforced), retired lessons 5, retired rules 0, todo 25/25, unresolved verifier tokens: pnpm, the
```

stderr: empty.

### Coverage summary

| | |
|---|---|
| `self.add(...)` call sites in the checker | 100 |
| distinct violation-message templates (AST census) | **94** |
| templates with an individual red proof | **94** |
| templates without a red proof | **0** |

The census follows the agreed method exactly: `loop/check-loop.py` is parsed with `ast`; for every `self.add(rel_path, message, ...)` call site the string literals that form the message expression are taken (when the message is `"..." % (...)`, only the left side is kept); the literals are joined into one template per call site; the templates are de-duplicated. Each template is then turned into a regex by replacing `%s`, `%d` and `%r` with `.+?` and escaping the rest, and it is tested against every violation line the sweep recorded.

**Census count note.** The briefing said 90 templates; the method above, applied verbatim to this file, yields **94** distinct templates from 100 `self.add` call sites (`missing or unreadable` is shared by 6 of those sites and `the %s field is %d B, over the budget of %d B` by 2). The 94 templates proved here are a superset of any 90-template subset of the same census, so the acceptance item holds under either count. Two further templates exist outside the `self.add` census because they are emitted by `checker.add` in `main()`; they are covered in section 5.

**The count moved on 2026-12-13** (the addendum at the end of this file): the checker's six changes took
the census from 93 templates / 99 call sites to **94 / 100** — one new template (`an ACTIVE row's command
%r cannot be resolved on this shell`) and one new call site (the malformed-rules-row branch registers
the rule name). No template changed index, so every case below still proves the template it was written
for.

Where one recorded line matches more than one template (a generic `%s has ...` template also matches a prefixed message), the line is attributed to the **most specific** template — the one with the most literal text — so no template is credited with another one's proof.

## 2. The cases

| case | template proved | mutation (one line) | exit | violation line(s) printed |
|---|---|---|---|---|
| C01 | `cannot be read as UTF-8 text (%s)` | loop/TODO.md gets invalid UTF-8 bytes | 1 | `loop/TODO.md: cannot be read as UTF-8 text ('utf-8' codec can't decode byte 0xff in position 10759: invalid start byte)`<br>_(+ 1 more line(s), same run: `missing or unreadable …` — full output in section 3)_ |
| C02 | `%s: path does not exist under the root: %s` | CURRENT.md contract points at a path that does not exist | 1 | `loop/CURRENT.md: contract: path does not exist under the root: specs/999-team-dimension-model/spec.md` |
| C03 | `the '## Active Lessons' section is missing` | the '## Active Lessons' heading is renamed | 1 | `loop/LESSONS.md: the '## Active Lessons' section is missing` |
| C04 | `Active Lessons: the section body is %d B, over the budget of %d B` | the Active Lessons section body grows past 22000 B | 1 | `loop/LESSONS.md: Active Lessons: the section body is 22114 B, over the budget of 22000 B` |
| C05 | `Active Lessons: %d fenced blocks exceed the cap of %d` | a 13th Active lesson block (+ its index row) is added | 1 | `loop/LESSONS.md: Active Lessons: 13 fenced blocks exceed the cap of 12` |
| C06 | `Active Lessons: fenced block %d is never closed` | the last Active fenced block loses its closing fence | 1 | `loop/LESSONS.md: Active Lessons: fenced block 12 is never closed` |
| C07 | `Active Lessons: the '### Active index' table is missing` | the '### Active index' heading is renamed | 1 | `loop/LESSONS.md: Active Lessons: the '### Active index' table is missing` |
| C08 | `Active Lessons: the '### Active index' section has no table` | the Active index table is deleted | 1 | `loop/LESSONS.md: Active Lessons: the '### Active index' section has no table` |
| C09 | `Active Lessons: the index header is %r, expected %r` | the Active index header is changed | 1 | `loop/LESSONS.md: Active Lessons: the index header is '\| ID \| Topic \| Class \| Seen \| Executor \|', expected '\| ID \| Topic \| Class \| Last seen \| Executor \|'` |
| C10 | `Active Lessons: the index has %d rows for %d fenced blocks` | one Active index row is deleted | 1 | `loop/LESSONS.md: Active Lessons: the index has 11 rows for 12 fenced blocks` |
| C11 | `Active Lessons: index row %d has %d cells, expected 5` | an Active index row is given 4 cells | 1 | `loop/LESSONS.md: Active Lessons: index row 5 has 4 cells, expected 5` |
| C12 | `Active Lessons: index row %d has the malformed ID %r` | an Active index row carries a malformed ID | 1 | `loop/LESSONS.md: Active Lessons: index row 5 has the malformed ID 'A5'` |
| C13 | `Active Lessons: duplicate index ID %s` | two Active index rows share an ID | 1 | `loop/LESSONS.md: Active Lessons: duplicate index ID A-11` |
| C14 | `Active Lessons: index row %s has an empty Topic` | an Active index row has an empty Topic | 1 | `loop/LESSONS.md: Active Lessons: index row A-05 has an empty Topic` |
| C15 | `Active Lessons: index row %s has Class %r, expected one of %s` | an Active index row has an unknown Class | 1 | `loop/LESSONS.md: Active Lessons: index row A-05 has Class 'judgement', expected one of executable/judgment` |
| C16 | `Active Lessons: index row %s has the non-ISO 'Last seen' %r` | an Active index row has a non-ISO Last seen | 1 | `loop/LESSONS.md: Active Lessons: index row A-05 has the non-ISO 'Last seen' '2026-13-40'` |
| C17 | `Active Lessons: index row %s has 'Last seen' %s, later than today` | an Active index row is seen later than today | 1 | `loop/LESSONS.md: Active Lessons: index row A-05 has 'Last seen' 2026-12-13, later than today` |
| C18 | `Active Lessons: index row %s is executable but its Executor names no path` | an executable Active index row names no Executor path | 1 | `loop/LESSONS.md: Active Lessons: index row A-05 is executable but its Executor names no path` |
| C19 | `Active Lessons: index row %s is judgment but its Executor is %r, expected 'none'` | a judgment Active index row names an Executor other than 'none' | 1 | `` loop/LESSONS.md: Active Lessons: index row A-05 is judgment but its Executor is '`loop/check-loop.py`', expected 'none' `` |
| C20 | `the '## Candidate Inbox' section is missing` | the '## Candidate Inbox' heading is renamed | 1 | `loop/LESSONS.md: the '## Candidate Inbox' section is missing` |
| C21 | `Candidate Inbox: no '### L-<digits> <title>' entry is present` | every inbox entry heading is renamed away from '### L-<digits>' | 1 | `loop/LESSONS.md: Candidate Inbox: no '### L-<digits> <title>' entry is present` |
| C22 | `Candidate Inbox: duplicate entry ID %s` | two inbox entries share an ID | 1 | `loop/LESSONS.md: Candidate Inbox: duplicate entry ID L-001` |
| C23 | `Candidate Inbox: entry %s has no title` | an inbox entry has no title | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 has no title` |
| C24 | `Candidate Inbox: %d entries have Status: inbox, over the cap of %d` | 13 extra inbox entries are added (16 > the cap of 15) | 1 | `loop/LESSONS.md: Candidate Inbox: 16 entries have Status: inbox, over the cap of 15` |
| C25 | `%s is missing the %s field` | an inbox entry is missing its 'Next use' field | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 is missing the Next use field` |
| C26 | `%s is missing the Observation / Lesson field` | an inbox entry is missing its Observation field | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 is missing the Observation / Lesson field` |
| C27 | `%s has Status %r, expected one of %s` | an inbox entry has an unknown Status | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 has Status 'pending', expected one of inbox/active/promoted/rejected` |
| C28 | `%s has Class %r, expected one of %s` | an inbox entry has an unknown Class | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 has Class 'rules', expected one of executable/judgment/one-off` |
| C29 | `%s is a one-off lesson left in the inbox; archive it instead` | a one-off lesson is left in the inbox | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 is a one-off lesson left in the inbox; archive it instead` |
| C30 | `%s is executable and must not carry a 'Why not executable:' field` | an executable inbox entry carries a 'Why not executable:' field | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 is executable and must not carry a 'Why not executable:' field` |
| C31 | `%s is executable but names no Executor path` | an executable inbox entry names no Executor path | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 is executable but names no Executor path` |
| C32 | `%s is a judgment and must carry a 'Why not executable:' field` | a judgment inbox entry carries no 'Why not executable:' field | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 is a judgment and must carry a 'Why not executable:' field` |
| C33 | `%s is a judgment and must not carry an Executor field` | a judgment inbox entry carries an Executor field | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 is a judgment and must not carry an Executor field` |
| C34 | `%s has the non-ISO Date %r` | an inbox entry has a non-ISO Date | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 has the non-ISO Date '2026-13-45'` |
| C35 | `%s has the non-ISO LastSeen %r` | an inbox entry has a non-ISO LastSeen | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 has the non-ISO LastSeen '2026-13-45'` |
| C36 | `%s has Date %s later than LastSeen %s` | an inbox entry's Date is later than its LastSeen | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 has Date 2026-12-12 later than LastSeen 2026-10-23` |
| C37 | `%s has LastSeen %s, later than today` | an inbox entry's LastSeen is later than today (with a Reconfirmed path) | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 has LastSeen 2026-12-13, later than today` |
| C38 | `%s has LastSeen later than Date and needs a Reconfirmed path` | an inbox entry's LastSeen is later than its Date but has no Reconfirmed path | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 has LastSeen later than Date and needs a Reconfirmed path` |
| C39 | `%s is a judgment last seen %d days ago, over the %d day lifetime` | a judgment inbox entry is older than the 90 day lifetime | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 is a judgment last seen 133 days ago, over the 90 day lifetime` |
| C40 | `%s has a %s field of %d characters, over the budget of %d` | an inbox entry's Context field is over its 200 character budget | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 has a Context field of 250 characters, over the budget of 200` |
| C41 | `%s has %d characters of budgeted fields, over the budget of %d` | an inbox entry's budgeted fields total over 1500 characters | 1 | `loop/LESSONS.md: Candidate Inbox: entry L-003 has 1501 characters of budgeted fields, over the budget of 1500`<br>_(+ 1 more line(s), same run: `Candidate Inbox: entry L-003 has a Context field of 201 characters, ov …` — full output in section 3)_ |
| C42 | `the '### Rules ↔ executors' table is missing` | the '### Rules ↔ executors' heading is renamed | 1 | `loop/LESSONS.md: the '### Rules ↔ executors' table is missing`<br>_(+ 16 more line(s), same run: `the baseline rule 'Gate isolation on port, data root and distDir' is i …` — full output in section 3)_ |
| C43 | `the '### Rules ↔ executors' section has no table` | the rules table is deleted | 1 | `loop/LESSONS.md: the '### Rules ↔ executors' section has no table`<br>_(+ 16 more line(s), same run: `the baseline rule 'Gate isolation on port, data root and distDir' is i …` — full output in section 3)_ |
| C44 | `the rules header is %r, expected %r` | the rules table header is changed | 1 | `loop/LESSONS.md: the rules header is '\| Rule \| Executor \| Evidence \|', expected '\| Rule \| Executor \| Evidence \| Status \|'`<br>_(+ 16 more line(s), same run: `the baseline rule 'Gate isolation on port, data root and distDir' is i …` — full output in section 3)_ |
| C45 | `the rules table has %d rows, over the cap of %d` | 5 prose-only rules are added (21 rows > the cap of 20) | 1 | `loop/LESSONS.md: the rules table has 21 rows, over the cap of 20` |
| C46 | `rules row %d has %d cells, expected 4` | a rules row has 3 cells | 1 | `loop/LESSONS.md: rules row 13 has 3 cells, expected 4`<br>_(+ 1 more line(s), same run: `the baseline rule 'Kill processes only by port-verified PID' is in nei …` — full output in section 3)_ |
| C47 | `the rules table repeats the rule %r` | a rules row is duplicated | 1 | `loop/LESSONS.md: the rules table repeats the rule 'All other judgment rules'` |
| C48 | `the rule %r has Status %r, expected it to start with enforced, partial or prose-only` | a rules row has an unknown Status | 1 | `loop/LESSONS.md: the rule 'Lessons structure, budgets and lifetime' has Status 'active', expected it to start with enforced, partial or prose-only` |
| C49 | `the enforced rule %r has an Executor that names no path` | an enforced rule names no Executor path | 1 | `loop/LESSONS.md: the enforced rule 'Lessons structure, budgets and lifetime' has an Executor that names no path` |
| C50 | `the enforced rule %r must carry the literal token 'red proof' in its Evidence` | an enforced rule's Evidence carries no 'red proof' token | 1 | `loop/LESSONS.md: the enforced rule 'Lessons structure, budgets and lifetime' must carry the literal token 'red proof' in its Evidence` |
| C51 | `the enforced rule %r must carry an existing path in its Evidence` | an enforced rule's Evidence carries no path | 1 | `loop/LESSONS.md: the enforced rule 'Lessons structure, budgets and lifetime' must carry an existing path in its Evidence` |
| C52 | `missing or unreadable` | loop/LESSONS-RETIRED.md is removed | 1 | `loop/LESSONS-RETIRED.md: missing or unreadable`<br>_(+ 1 more line(s), same run: `line 97 points at the missing path loop/LESSONS-RETIRED.md …` — full output in section 3)_ |
| C53 | `the retired rule %r is still in the active rules table` | a retired rule is still in the active rules table | 1 | `loop/LESSONS-RETIRED.md: the retired rule 'Lessons structure, budgets and lifetime' is still in the active rules table` |
| C54 | `the %r section is missing` | the '### Retired lessons' heading is renamed | 1 | `loop/LESSONS-RETIRED.md: the '### Retired lessons' section is missing` |
| C55 | `the %r section has no table` | the retired lessons table is deleted | 1 | `loop/LESSONS-RETIRED.md: the '### Retired lessons' section has no table` |
| C56 | `the %s header is %r, expected %r` | the retired lessons table header is changed | 1 | `loop/LESSONS-RETIRED.md: the ### Retired lessons header is '\| Lesson \| Last seen \| Reason \| Evidence \|', expected '\| Lesson \| Last seen \| Reason \| Evidence \| Date \|'` |
| C57 | `%s row %d has %d cells, expected 5` | a retired lessons row has 4 cells | 1 | `loop/LESSONS-RETIRED.md: ### Retired lessons row 1 has 4 cells, expected 5` |
| C58 | `%s row %d has an empty %s` | a retired lessons row has an empty Lesson cell | 1 | `loop/LESSONS-RETIRED.md: ### Retired lessons row 1 has an empty Lesson` |
| C59 | `%s repeats the name %r` | a retired lesson name is repeated | 1 | `loop/LESSONS-RETIRED.md: ### Retired lessons repeats the name 'Root Vitest include/exclude when adding tests outside tests/'` |
| C60 | `%s row %r has no Reason` | a retired lessons row has no Reason | 1 | `loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has no Reason`<br>_(+ 1 more line(s), same run: `### Retired lessons row 'Root Vitest include/exclude when adding tests …` — full output in section 3)_ |
| C61 | `%s row %r has no evidence path` | a retired lessons row has no evidence path | 1 | `loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has no evidence path` |
| C62 | `%s row %r has the non-ISO Date %r` | a retired lessons row has a non-ISO Date | 1 | `loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has the non-ISO Date '2026-13-01'` |
| C63 | `%s row %r has the Date %s, later than today` | a retired lessons row is dated later than today | 1 | `loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has the Date 2026-12-13, later than today` |
| C64 | `%s row %r has the non-ISO Last seen %r` | a retired lessons row has a non-ISO Last seen | 1 | `loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has the non-ISO Last seen '2026-13-01'` |
| C65 | `%s row %r has a Reason that does not name the DECIDED-1 criterion 'non-core'` | a retired lesson's Reason does not name 'non-core' | 1 | `loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has a Reason that does not name the DECIDED-1 criterion 'non-core'` |
| C66 | `%s row %r has no archived original under a '### <lesson>' heading in loop/LESSONS-ARCHIVE.md` | a retired lesson has no archived original | 1 | `loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest sweep fixture' has no archived original under a '### <lesson>' heading in loop/LESSONS-ARCHIVE.md` |
| C67 | `%s row %r has no Original executor` | a retired rule row has no Original executor | 1 | `loop/LESSONS-RETIRED.md: ### Retired rules row 'Sweep fixture retired rule A' has no Original executor` |
| C68 | `%s row %r has an Original executor that names no path` | a retired rule's Original executor names no path | 1 | `loop/LESSONS-RETIRED.md: ### Retired rules row 'Sweep fixture retired rule B' has an Original executor that names no path` |
| C69 | `the baseline lock file is missing` | loop/LESSONS-RULES.lock is removed | 1 | `loop/LESSONS-RULES.lock: the baseline lock file is missing` |
| C70 | `the baseline repeats the rule %r` | the baseline lock repeats a rule | 1 | `loop/LESSONS-RULES.lock: the baseline repeats the rule 'All other judgment rules'` |
| C71 | `the baseline rule %r is in neither the active rules table nor the retired rules` | the baseline lock names a rule that exists nowhere | 1 | `loop/LESSONS-RULES.lock: the baseline rule 'Sweep fixture unknown rule' is in neither the active rules table nor the retired rules` |
| C72 | `the active rule %r is missing from the baseline` | an active rule is missing from the baseline lock | 1 | `loop/LESSONS-RULES.lock: the active rule 'Lessons structure, budgets and lifetime' is missing from the baseline`<br>_(+ 1 more line(s), same run: `the baseline rule 'Lessons structure, budgets and lifetime (renamed)'  …` — full output in section 3)_ |
| C73 | `the retired rule %r is missing from the baseline` | a retired rule is missing from the baseline lock | 1 | `loop/LESSONS-RULES.lock: the retired rule 'Sweep fixture retired rule C' is missing from the baseline` |
| C74 | `line %d points at the missing path %s` | the archive points at a path that does not exist | 1 | `loop/LESSONS-ARCHIVE.md: line 220 points at the missing path loop/NO-SUCH-FILE.md` |
| C75 | `the required field %s is missing` | CURRENT.md is missing a required field | 1 | `loop/CURRENT.md: the required field readiness_level is missing` |
| C76 | `status %r is outside the allow-list (%s)` | CURRENT.md's status is outside the allow-list | 1 | `loop/CURRENT.md: status 'in-progress' is outside the allow-list (contracted/active/implementing/closed-loop/repairing)` |
| C77 | `%s names no path: %r` | CURRENT.md's contract names no path | 1 | `loop/CURRENT.md: contract names no path: 'none'` |
| C78 | `contract must not be a tasks.md file: %r` | CURRENT.md's contract is a tasks.md file | 1 | `loop/CURRENT.md: contract must not be a tasks.md file: 'specs/012-team-dimension-model/tasks.md'` |
| C79 | `review_fingerprint is not 64 hex characters: %r` | CURRENT.md's review_fingerprint is not 64 hex characters | 1 | `loop/CURRENT.md: review_fingerprint is not 64 hex characters: 'deadbeef'` |
| C80 | `the %s field is %d B, over the budget of %d B` | CURRENT.md's state field is over its 200 B budget | 1 | `loop/CURRENT.md: the state field is 275 B, over the budget of 200 B` |
| C81 | `the comment lines total %d B, over the budget of %d B` | CURRENT.md's comment lines total over 600 B | 1 | `loop/CURRENT.md: the comment lines total 670 B, over the budget of 600 B` |
| C82 | `base %s does not resolve to a commit` | CURRENT.md's base does not resolve to a commit | 1 | `loop/CURRENT.md: base deadbee does not resolve to a commit` |
| C83 | `cannot be read (%s)` | loop/STATE.md is not readable | 1 | `loop/STATE.md: cannot be read ([Errno 13] Permission denied: '/tmp/loop-sweep/work/case_C83/loop/STATE.md')` |
| C84 | `the file is %d B, over the budget of %d B` | loop/STATE.md is over its 3000 B budget | 1 | `loop/STATE.md: the file is 3095 B, over the budget of 3000 B` |
| C85 | `does not name the current unit %r` | loop/STATE.md no longer names the current unit | 1 | `loop/STATE.md: does not name the current unit '012.1'` |
| C86 | `the current unit is unknown, so the unit name cannot be checked` | CURRENT.md's current_unit is empty | 1 | `loop/STATE.md: the current unit is unknown, so the unit name cannot be checked` |
| C87 | `has no 'Next bounded action:' line` | loop/STATE.md has no 'Next bounded action:' line | 1 | `loop/STATE.md: has no 'Next bounded action:' line` |
| C88 | `the table has %d rows, over the cap of %d` | loop/TODO.md carries 26 rows (cap is 25) | 1 | `loop/TODO.md: the table has 26 rows, over the cap of 25` |
| C89 | `row %d carries the closed marker %r` | a TODO row carries a closed marker | 1 | `loop/TODO.md: row 1 carries the closed marker 'RESOLVED'` |
| C90 | `row %d has a cell of %d characters, over the budget of %d` | a TODO row has a cell over 400 characters | 1 | `loop/TODO.md: row 1 has a cell of 420 characters, over the budget of 400` |
| C91 | `the section %r is outside the allow-list (%s)` | VERIFIERS.md carries a section outside the allow-list | 1 | `loop/VERIFIERS.md: the section 'Sweep fixture section' is outside the allow-list (012-team-dimension-model, Global gates, product-reentry)` |
| C92 | `a row runs the command %r, whose first token is 'rtk'` | a VERIFIERS.md row runs a command whose first token is 'rtk' | 1 | `` loop/VERIFIERS.md: a row runs the command '`rtk run check`', whose first token is 'rtk' `` |
| C93 | `an ACTIVE row has an empty command` | an ACTIVE VERIFIERS.md row has an empty command | 1 | `loop/VERIFIERS.md: an ACTIVE row has an empty command` |

Every case exits **1** (violations found) and every case's recorded line matches its template. The cases below that print more than one line say so in section 4.

## 3. The exact mutation of every case

Each snippet is applied to the COPY after the common setup in section 1 (`$tmp/tree` is a fresh copy). `$tmp/tree` in the snippets is the copy's root; the paths are relative to it. The helper functions used by the snippets are:

```python
def read(tree, path):
    with open(os.path.join(tree, path), encoding="utf-8") as fh:
        return fh.read()

def write(tree, path, text):
    with open(os.path.join(tree, path), "w", encoding="utf-8") as fh:
        fh.write(text)

def sub(tree, path, old, new, count=1):
    text = read(tree, path)
    found = text.count(old)
    if found < count:
        raise AssertionError("anchor not found in %s (%d hit(s)): %r" % (path, found, old[:80]))
    write(tree, path, text.replace(old, new, count))

def sub_all(tree, path, old, new):
    text = read(tree, path)
    if old not in text:
        raise AssertionError("anchor not found in %s: %r" % (path, old[:80]))
    write(tree, path, text.replace(old, new))

def append(tree, path, text):
    with open(os.path.join(tree, path), "a", encoding="utf-8") as fh:
        fh.write(text)

def insert_before_heading(tree, path, heading, text):
    lines = lines_of(tree, path)
    index = lines.index(heading)
    lines[index:index] = text.splitlines()
    write(tree, path, "\n".join(lines) + "\n")

def entry_range(tree, entry_id):
    lines = lines_of(tree, "loop/LESSONS.md")
    head = None
    for index, line in enumerate(lines):
        if line.startswith("### " + entry_id + " "):
            head = index
            break
    if head is None:
        raise AssertionError("inbox entry %s not found" % entry_id)
    end = len(lines)
    for index in range(head + 1, len(lines)):
        if lines[index].startswith("### ") or lines[index].startswith("## "):
            end = index
            break
    return head, end

def edit_field(tree, entry_id, field, new_line):
    head, end = entry_range(tree, entry_id)
    lines = lines_of(tree, "loop/LESSONS.md")
    for index in range(head + 1, end):
        if lines[index].startswith("- " + field + ":"):
            lines[index] = new_line
            write(tree, "loop/LESSONS.md", "\n".join(lines) + "\n")
            return
    raise AssertionError("field %r not found in entry %s" % (field, entry_id))

def remove_field(tree, entry_id, field):
    head, end = entry_range(tree, entry_id)
    lines = lines_of(tree, "loop/LESSONS.md")
    for index in range(head + 1, end):
        if lines[index].startswith("- " + field + ":"):
            del lines[index]
            write(tree, "loop/LESSONS.md", "\n".join(lines) + "\n")
            return
    raise AssertionError("field %r not found in entry %s" % (field, entry_id))

def add_field(tree, entry_id, field, text, after):
    head, end = entry_range(tree, entry_id)
    lines = lines_of(tree, "loop/LESSONS.md")
    at = end - 1
    for index in range(head + 1, end):
        if lines[index].startswith("- " + after + ":"):
            at = index + 1
            break
    lines.insert(at, text)
    write(tree, "loop/LESSONS.md", "\n".join(lines) + "\n")

def setup_git_fixture(tree):
    """git init + one commit; CURRENT.md's `base` then resolves to that commit."""
    env = dict(os.environ)
    env.update({
        "GIT_AUTHOR_NAME": "sweep", "GIT_AUTHOR_EMAIL": "sweep@example.invalid",
        "GIT_COMMITTER_NAME": "sweep", "GIT_COMMITTER_EMAIL": "sweep@example.invalid",
    })
    subprocess.run(["git", "init", "-q"], cwd=tree, check=True, env=env)
    subprocess.run(["git", "add", "-A"], cwd=tree, check=True, env=env)
    subprocess.run(["git", "commit", "-q", "-m", "sweep fixture"], cwd=tree, check=True, env=env)
    sha = subprocess.run(
        ["git", "rev-parse", "--short=7", "HEAD"], cwd=tree, check=True, env=env,
        stdout=subprocess.PIPE, universal_newlines=True,
    ).stdout.strip()
    sub(tree, "loop/CURRENT.md", "base: 021e4a1", "base: " + sha)
    return sha
```

The harness that runs all of this is `specs/loop-harness-refactor/harness/sweep.py`; `bash specs/loop-harness-refactor/harness/run.sh` rebuilds the copies and reruns every case.

### C01 — loop/TODO.md gets invalid UTF-8 bytes

```python
def c01(t):
        with open(os.path.join(t, "loop/TODO.md"), "ab") as fh:
            fh.write(b"\n\xff\xfe not utf-8 \xc3\x28\n")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/TODO.md: cannot be read as UTF-8 text ('utf-8' codec can't decode byte 0xff in position 10759: invalid start byte)
loop/TODO.md: missing or unreadable
```

### C02 — CURRENT.md contract points at a path that does not exist

```python
lambda t: sub(t, "loop/CURRENT.md", "contract: specs/012-team-dimension-model/spec.md",
                       "contract: specs/999-team-dimension-model/spec.md"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/CURRENT.md: contract: path does not exist under the root: specs/999-team-dimension-model/spec.md
```

### C03 — the '## Active Lessons' heading is renamed

```python
lambda t: sub(t, "loop/LESSONS.md", "## Active Lessons", "## Active lesson"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: the '## Active Lessons' section is missing
```

### C04 — the Active Lessons section body grows past 22000 B

```python
def c04(t):
        insert_before_heading(t, "loop/LESSONS.md", "## Candidate Inbox",
               "Filler paragraph added by the red-proof sweep to push the Active Lessons section "
               "body over its 22000 B budget so that the checker's byte-budget violation fires.\n")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: the section body is 22114 B, over the budget of 22000 B
```

### C05 — a 13th Active lesson block (+ its index row) is added

```python
def c05(t):
        # one more Active lesson: a 13th fenced block + a 13th index row.
        # the intro prose is shortened by the same edit so the byte budget is not tripped.
        sub(t, "loop/LESSONS.md",
            "Read on every Loop entry. Budget: 12 blocks and 22000 B, enforced by `loop/check-loop.py`; an\n"
            "overflow fails the gate, and raising a budget is a human decision recorded in `loop/TODO.md`.\n",
            "Read on every Loop entry. Budget: 12 blocks and 22000 B, enforced by `loop/check-loop.py`.\n")
        sub(t, "loop/LESSONS.md", A12,
            A12 + "\n| A-13 | Sweep fixture lesson | judgment | 2026-12-12 | none |")
        insert_before_heading(t, "loop/LESSONS.md", "## Candidate Inbox",
               "```text\nSweep fixture block thirteen.\n```\n")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: 13 fenced blocks exceed the cap of 12
```

### C06 — the last Active fenced block loses its closing fence

```python
def c06(t):
        lines = lines_of(t, "loop/LESSONS.md")
        inbox = lines.index("## Candidate Inbox")
        opens = [i for i in range(inbox) if lines[i].rstrip() == "```text"]
        last = opens[-1]
        closer = next(i for i in range(last + 1, inbox) if lines[i].rstrip() == "```")
        del lines[closer]
        write(t, "loop/LESSONS.md", "\n".join(lines) + "\n")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: fenced block 12 is never closed
```

### C07 — the '### Active index' heading is renamed

```python
lambda t: sub(t, "loop/LESSONS.md", "### Active index", "### Active Index"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: the '### Active index' table is missing
```

### C08 — the Active index table is deleted

```python
def c08(t):
        lines = lines_of(t, "loop/LESSONS.md")
        head = lines.index("### Active index")
        end = head + 1
        while end < len(lines) and not lines[end].startswith("```text"):
            end += 1
        del lines[head + 1:end]
        write(t, "loop/LESSONS.md", "\n".join(lines) + "\n")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: the '### Active index' section has no table
```

### C09 — the Active index header is changed

```python
lambda t: m_lessons_index_header(t))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: the index header is '| ID | Topic | Class | Seen | Executor |', expected '| ID | Topic | Class | Last seen | Executor |'
```

### C10 — one Active index row is deleted

```python
lambda t: sub(t, "loop/LESSONS.md", A12 + "\n", ""))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: the index has 11 rows for 12 fenced blocks
```

### C11 — an Active index row is given 4 cells

```python
lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 | e2e clock, ports and PIDs | judgment | 2026-12-12 |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: index row 5 has 4 cells, expected 5
```

### C12 — an Active index row carries a malformed ID

```python
lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A5 | e2e clock, ports and PIDs | judgment | 2026-12-12 | none |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: index row 5 has the malformed ID 'A5'
```

### C13 — two Active index rows share an ID

```python
lambda t: sub(t, "loop/LESSONS.md", A12,
                       "| A-11 | \"Nothing changed\" pins see change | judgment | 2026-11-14 | none |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: duplicate index ID A-11
```

### C14 — an Active index row has an empty Topic

```python
lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 |  | judgment | 2026-12-12 | none |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: index row A-05 has an empty Topic
```

### C15 — an Active index row has an unknown Class

```python
lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 | e2e clock, ports and PIDs | judgement | 2026-12-12 | none |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: index row A-05 has Class 'judgement', expected one of executable/judgment
```

### C16 — an Active index row has a non-ISO Last seen

```python
lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 | e2e clock, ports and PIDs | judgment | 2026-12-12 | none |".replace(
                           "2026-12-12 | none", "2026-13-40 | none")))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: index row A-05 has the non-ISO 'Last seen' '2026-13-40'
```

### C17 — an Active index row is seen later than today

```python
lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 | e2e clock, ports and PIDs | judgment | 2026-12-13 | none |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: index row A-05 has 'Last seen' 2026-12-13, later than today
```

### C18 — an executable Active index row names no Executor path

```python
lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 | e2e clock, ports and PIDs | executable | 2026-12-12 | none |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: index row A-05 is executable but its Executor names no path
```

### C19 — a judgment Active index row names an Executor other than 'none'

```python
lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 | e2e clock, ports and PIDs | judgment | 2026-12-12 | `loop/check-loop.py` |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Active Lessons: index row A-05 is judgment but its Executor is '`loop/check-loop.py`', expected 'none'
```

### C20 — the '## Candidate Inbox' heading is renamed

```python
lambda t: sub(t, "loop/LESSONS.md", "## Candidate Inbox", "## Candidate Inboxes"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: the '## Candidate Inbox' section is missing
```

### C21 — every inbox entry heading is renamed away from '### L-<digits>'

```python
def c21(t):
        for old, new in (("### L-001 Never re-derive", "### Entry-001 Never re-derive"),
                         ("### L-002 dnd-kit", "### Entry-002 dnd-kit"),
                         (L003_HEADING, "### Entry-003 boundingBox() on a possibly-absent element "
                                       "auto-waits to the test timeout")):
            sub(t, "loop/LESSONS.md", old, new)
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: no '### L-<digits> <title>' entry is present
```

### C22 — two inbox entries share an ID

```python
lambda t: sub(t, "loop/LESSONS.md", L003_HEADING,
                       "### L-001 boundingBox() on a possibly-absent element auto-waits to the test timeout"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: duplicate entry ID L-001
```

### C23 — an inbox entry has no title

```python
lambda t: sub(t, "loop/LESSONS.md", L003_HEADING, "### L-003"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 has no title
```

### C24 — 13 extra inbox entries are added (16 > the cap of 15)

```python
def c24(t):
        block = ""
        for n in range(4, 17):
            block += INBOX_ENTRY % (n, n, n, n, n)
        sub(t, "loop/LESSONS.md", "## Convergence discipline", block + "## Convergence discipline")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: 16 entries have Status: inbox, over the cap of 15
```

### C25 — an inbox entry is missing its 'Next use' field

```python
lambda t: sub(t, "loop/LESSONS.md", L003_NEXT_USE + "\n", ""))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 is missing the Next use field
```

### C26 — an inbox entry is missing its Observation field

```python
lambda t: sub(t, "loop/LESSONS.md", L003_OBS + "\n", ""))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 is missing the Observation / Lesson field
```

### C27 — an inbox entry has an unknown Status

```python
lambda t: edit_field(t, "L-003", "Status", "- Status: pending"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 has Status 'pending', expected one of inbox/active/promoted/rejected
```

### C28 — an inbox entry has an unknown Class

```python
lambda t: edit_field(t, "L-003", "Class", "- Class: rules"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 has Class 'rules', expected one of executable/judgment/one-off
```

### C29 — a one-off lesson is left in the inbox

```python
lambda t: edit_field(t, "L-003", "Class", "- Class: one-off"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 is a one-off lesson left in the inbox; archive it instead
```

### C30 — an executable inbox entry carries a 'Why not executable:' field

```python
lambda t: (edit_field(t, "L-003", "Class", "- Class: executable"),
                    add_field(t, "L-003", "Executor", "- Executor: `loop/check-loop.py`",
                              "Why not executable")))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 is executable and must not carry a 'Why not executable:' field
```

### C31 — an executable inbox entry names no Executor path

```python
lambda t: (edit_field(t, "L-003", "Class", "- Class: executable"),
                    remove_field(t, "L-003", "Why not executable")))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 is executable but names no Executor path
```

### C32 — a judgment inbox entry carries no 'Why not executable:' field

```python
lambda t: remove_field(t, "L-003", "Why not executable"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 is a judgment and must carry a 'Why not executable:' field
```

### C33 — a judgment inbox entry carries an Executor field

```python
lambda t: add_field(t, "L-003", "Executor", "- Executor: `loop/check-loop.py`",
                             "Why not executable"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 is a judgment and must not carry an Executor field
```

### C34 — an inbox entry has a non-ISO Date

```python
lambda t: edit_field(t, "L-003", "Date", "- Date: 2026-13-45"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 has the non-ISO Date '2026-13-45'
```

### C35 — an inbox entry has a non-ISO LastSeen

```python
lambda t: edit_field(t, "L-003", "LastSeen", "- LastSeen: 2026-13-45"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 has the non-ISO LastSeen '2026-13-45'
```

### C36 — an inbox entry's Date is later than its LastSeen

```python
lambda t: edit_field(t, "L-003", "Date", "- Date: 2026-12-12"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 has Date 2026-12-12 later than LastSeen 2026-10-23
```

### C37 — an inbox entry's LastSeen is later than today (with a Reconfirmed path)

```python
lambda t: (edit_field(t, "L-003", "LastSeen", "- LastSeen: 2026-12-13"),
                    add_field(t, "L-003", "Reconfirmed", "- Reconfirmed: `loop/check-loop.py`",
                              "Why not executable")))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 has LastSeen 2026-12-13, later than today
```

### C38 — an inbox entry's LastSeen is later than its Date but has no Reconfirmed path

```python
lambda t: edit_field(t, "L-003", "LastSeen", "- LastSeen: 2026-12-12"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 has LastSeen later than Date and needs a Reconfirmed path
```

### C39 — a judgment inbox entry is older than the 90 day lifetime

```python
lambda t: (edit_field(t, "L-003", "Date", "- Date: 2026-08-01"),
                    edit_field(t, "L-003", "LastSeen", "- LastSeen: 2026-08-01")))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 is a judgment last seen 133 days ago, over the 90 day lifetime
```

### C40 — an inbox entry's Context field is over its 200 character budget

```python
def c40(t):
        edit_field(t, "L-003", "Context", "- Context: " + ("x" * 250))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 has a Context field of 250 characters, over the budget of 200
```

### C41 — an inbox entry's budgeted fields total over 1500 characters

```python
def c41(t):
        edit_field(t, "L-003", "Context", "- Context: " + ("c" * 201))
        edit_field(t, "L-003", "Observation", "- Observation: " + ("o" * 800))
        edit_field(t, "L-003", "Next use", "- Next use: " + ("n" * 200))
        edit_field(t, "L-003", "Why not executable", "- Why not executable: " + ("w" * 300))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: Candidate Inbox: entry L-003 has a Context field of 201 characters, over the budget of 200
loop/LESSONS.md: Candidate Inbox: entry L-003 has 1501 characters of budgeted fields, over the budget of 1500
```

### C42 — the '### Rules ↔ executors' heading is renamed

```python
lambda t: sub(t, "loop/LESSONS.md", "### Rules ↔ executors", "### Rules and executors"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: the '### Rules ↔ executors' table is missing
loop/LESSONS-RULES.lock: the baseline rule 'Gate isolation on port, data root and distDir' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'A gate that leaves a tracked file modified has failed' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'A mutation proof runs against the mutated code (core rebuild)' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'The out-of-tree mutation route while the surface is frozen' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Product writes need an accepted contract and an open surface' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'The context pack renders for every role' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'The hook pair passes its smoke test' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Lessons structure, budgets and lifetime' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Lessons retirement proof and baseline lock' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Loop record budgets and shapes' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Archive pointers resolve' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'e2e gates run serially in one worktree' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Kill processes only by port-verified PID' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Rules files do not grow net' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule "A pin's RED is an assertion failure, not a compile error" is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'All other judgment rules' is in neither the active rules table nor the retired rules
```

### C43 — the rules table is deleted

```python
def c43(t):
        lines = lines_of(t, "loop/LESSONS.md")
        head = lines.index("### Rules ↔ executors")
        end = head + 1
        while end < len(lines) and not lines[end].startswith("|"):
            end += 1
        while end < len(lines) and lines[end].startswith("|"):
            end += 1
        del lines[head + 1:end]
        write(t, "loop/LESSONS.md", "\n".join(lines) + "\n")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: the '### Rules ↔ executors' section has no table
loop/LESSONS-RULES.lock: the baseline rule 'Gate isolation on port, data root and distDir' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'A gate that leaves a tracked file modified has failed' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'A mutation proof runs against the mutated code (core rebuild)' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'The out-of-tree mutation route while the surface is frozen' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Product writes need an accepted contract and an open surface' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'The context pack renders for every role' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'The hook pair passes its smoke test' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Lessons structure, budgets and lifetime' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Lessons retirement proof and baseline lock' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Loop record budgets and shapes' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Archive pointers resolve' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'e2e gates run serially in one worktree' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Kill processes only by port-verified PID' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Rules files do not grow net' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule "A pin's RED is an assertion failure, not a compile error" is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'All other judgment rules' is in neither the active rules table nor the retired rules
```

### C44 — the rules table header is changed

```python
lambda t: sub(t, "loop/LESSONS.md", RULES_HEADER, "| Rule | Executor | Evidence |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: the rules header is '| Rule | Executor | Evidence |', expected '| Rule | Executor | Evidence | Status |'
loop/LESSONS-RULES.lock: the baseline rule 'Gate isolation on port, data root and distDir' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'A gate that leaves a tracked file modified has failed' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'A mutation proof runs against the mutated code (core rebuild)' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'The out-of-tree mutation route while the surface is frozen' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Product writes need an accepted contract and an open surface' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'The context pack renders for every role' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'The hook pair passes its smoke test' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Lessons structure, budgets and lifetime' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Lessons retirement proof and baseline lock' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Loop record budgets and shapes' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Archive pointers resolve' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'e2e gates run serially in one worktree' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Kill processes only by port-verified PID' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'Rules files do not grow net' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule "A pin's RED is an assertion failure, not a compile error" is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the baseline rule 'All other judgment rules' is in neither the active rules table nor the retired rules
```

### C45 — 5 prose-only rules are added (21 rows > the cap of 20)

```python
def c45(t):
        extra = ""
        names = []
        for n in range(1, 6):
            name = "Sweep fixture rule %d" % n
            names.append(name)
            extra += "| %s | none | — | prose-only |\n" % name
        sub(t, "loop/LESSONS.md", "| All other judgment rules | none | — | prose-only |",
            "| All other judgment rules | none | — | prose-only |\n" + extra.rstrip("\n"))
        append(t, "loop/LESSONS-RULES.lock", "\n".join(names) + "\n")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: the rules table has 21 rows, over the cap of 20
```

### C46 — a rules row has 3 cells

```python
lambda t: sub(t, "loop/LESSONS.md",
                       "| Kill processes only by port-verified PID | `loop/VERIFIERS.md` | "
                       "the Global gates section carries it; nothing enforces it | partial |",
                       "| Kill processes only by port-verified PID | `loop/VERIFIERS.md` | partial |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: rules row 13 has 3 cells, expected 4
loop/LESSONS-RULES.lock: the baseline rule 'Kill processes only by port-verified PID' is in neither the active rules table nor the retired rules
```

### C47 — a rules row is duplicated

```python
lambda t: sub(t, "loop/LESSONS.md", "| All other judgment rules | none | — | prose-only |",
                       "| All other judgment rules | none | — | prose-only |\n"
                       "| All other judgment rules | none | — | prose-only |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: the rules table repeats the rule 'All other judgment rules'
```

### C48 — a rules row has an unknown Status

```python
lambda t: sub(t, "loop/LESSONS.md", RULE_STRUCT,
                       "| Lessons structure, budgets and lifetime | `loop/check-loop.py` | red proof: "
                       "`specs/loop-harness-refactor/red-proofs.md` | active |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: the rule 'Lessons structure, budgets and lifetime' has Status 'active', expected it to start with enforced, partial or prose-only
```

### C49 — an enforced rule names no Executor path

```python
lambda t: sub(t, "loop/LESSONS.md", RULE_STRUCT,
                       "| Lessons structure, budgets and lifetime | none | red proof: "
                       "`specs/loop-harness-refactor/red-proofs.md` | enforced |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: the enforced rule 'Lessons structure, budgets and lifetime' has an Executor that names no path
```

### C50 — an enforced rule's Evidence carries no 'red proof' token

```python
lambda t: sub(t, "loop/LESSONS.md", RULE_STRUCT,
                       "| Lessons structure, budgets and lifetime | `loop/check-loop.py` | the structural "
                       "check is the executor | enforced |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: the enforced rule 'Lessons structure, budgets and lifetime' must carry the literal token 'red proof' in its Evidence
```

### C51 — an enforced rule's Evidence carries no path

```python
lambda t: sub(t, "loop/LESSONS.md", RULE_STRUCT,
                       "| Lessons structure, budgets and lifetime | `loop/check-loop.py` | red proof recorded "
                       "in prose only | enforced |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS.md: the enforced rule 'Lessons structure, budgets and lifetime' must carry an existing path in its Evidence
```

### C52 — loop/LESSONS-RETIRED.md is removed

```python
lambda t: os.remove(os.path.join(t, "loop/LESSONS-RETIRED.md")))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: missing or unreadable
loop/LESSONS-ARCHIVE.md: line 97 points at the missing path loop/LESSONS-RETIRED.md
```

### C53 — a retired rule is still in the active rules table

```python
def c53(t):
        sub(t, "loop/LESSONS-RETIRED.md",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|\n"
            "| Lessons structure, budgets and lifetime | none | non-core: superseded by the sweep | "
            "`loop/LESSONS-ARCHIVE.md` | 2026-12-12 |")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: the retired rule 'Lessons structure, budgets and lifetime' is still in the active rules table
```

### C54 — the '### Retired lessons' heading is renamed

```python
lambda t: sub(t, "loop/LESSONS-RETIRED.md", "### Retired lessons", "### Retired lesson"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: the '### Retired lessons' section is missing
```

### C55 — the retired lessons table is deleted

```python
def c55(t):
        lines = lines_of(t, "loop/LESSONS-RETIRED.md")
        head = lines.index("### Retired lessons")
        end = head + 1
        while end < len(lines) and not lines[end].startswith("|"):
            end += 1
        while end < len(lines) and lines[end].startswith("|"):
            end += 1
        del lines[head + 1:end]
        write(t, "loop/LESSONS-RETIRED.md", "\n".join(lines) + "\n")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: the '### Retired lessons' section has no table
```

### C56 — the retired lessons table header is changed

```python
lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_LESSONS_HEADER,
                       "| Lesson | Last seen | Reason | Evidence |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: the ### Retired lessons header is '| Lesson | Last seen | Reason | Evidence |', expected '| Lesson | Last seen | Reason | Evidence | Date |'
```

### C57 — a retired lessons row has 4 cells

```python
lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 | "
                       "non-core: superseded | `loop/LESSONS-ARCHIVE.md` |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: ### Retired lessons row 1 has 4 cells, expected 5
```

### C58 — a retired lessons row has an empty Lesson cell

```python
lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "|  | 2026-07-26 | non-core: the root `vitest.config.ts` carries the "
                       "include/exclude; 139 days without a recurrence or a confirmation | "
                       "`loop/LESSONS-ARCHIVE.md`, `vitest.config.ts` | 2026-12-12 |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: ### Retired lessons row 1 has an empty Lesson
```

### C59 — a retired lesson name is repeated

```python
lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1, RETIRED_ROW1 + "\n" + RETIRED_ROW1))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: ### Retired lessons repeats the name 'Root Vitest include/exclude when adding tests outside tests/'
```

### C60 — a retired lessons row has no Reason

```python
lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 |  | "
                       "`loop/LESSONS-ARCHIVE.md`, `vitest.config.ts` | 2026-12-12 |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has no Reason
loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has a Reason that does not name the DECIDED-1 criterion 'non-core'
```

### C61 — a retired lessons row has no evidence path

```python
lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 | "
                       "non-core: the root `vitest.config.ts` carries the include/exclude; 139 days "
                       "without a recurrence or a confirmation |  | 2026-12-12 |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has no evidence path
```

### C62 — a retired lessons row has a non-ISO Date

```python
lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 | "
                       "non-core: the root `vitest.config.ts` carries the include/exclude; 139 days "
                       "without a recurrence or a confirmation | `loop/LESSONS-ARCHIVE.md`, "
                       "`vitest.config.ts` | 2026-13-01 |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has the non-ISO Date '2026-13-01'
```

### C63 — a retired lessons row is dated later than today

```python
lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 | "
                       "non-core: the root `vitest.config.ts` carries the include/exclude; 139 days "
                       "without a recurrence or a confirmation | `loop/LESSONS-ARCHIVE.md`, "
                       "`vitest.config.ts` | 2026-12-13 |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has the Date 2026-12-13, later than today
```

### C64 — a retired lessons row has a non-ISO Last seen

```python
lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-13-01 | "
                       "non-core: the root `vitest.config.ts` carries the include/exclude; 139 days "
                       "without a recurrence or a confirmation | `loop/LESSONS-ARCHIVE.md`, "
                       "`vitest.config.ts` | 2026-12-12 |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has the non-ISO Last seen '2026-13-01'
```

### C65 — a retired lesson's Reason does not name 'non-core'

```python
lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 | "
                       "core: still needed | `loop/LESSONS-ARCHIVE.md`, `vitest.config.ts` | 2026-12-12 |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest include/exclude when adding tests outside tests/' has a Reason that does not name the DECIDED-1 criterion 'non-core'
```

### C66 — a retired lesson has no archived original

```python
lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest sweep fixture | 2026-07-26 | non-core: the root "
                       "`vitest.config.ts` carries the include/exclude; 139 days without a recurrence "
                       "or a confirmation | `loop/LESSONS-ARCHIVE.md`, `vitest.config.ts` | 2026-12-12 |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: ### Retired lessons row 'Root Vitest sweep fixture' has no archived original under a '### <lesson>' heading in loop/LESSONS-ARCHIVE.md
```

### C67 — a retired rule row has no Original executor

```python
def c67(t):
        sub(t, "loop/LESSONS-RETIRED.md",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|\n"
            "| Sweep fixture retired rule A |  | non-core: superseded by the sweep | "
            "`loop/LESSONS-ARCHIVE.md` | 2026-12-12 |")
        append(t, "loop/LESSONS-RULES.lock", "Sweep fixture retired rule A\n")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: ### Retired rules row 'Sweep fixture retired rule A' has no Original executor
```

### C68 — a retired rule's Original executor names no path

```python
def c68(t):
        sub(t, "loop/LESSONS-RETIRED.md",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|\n"
            "| Sweep fixture retired rule B | manual | non-core: superseded by the sweep | "
            "`loop/LESSONS-ARCHIVE.md` | 2026-12-12 |")
        append(t, "loop/LESSONS-RULES.lock", "Sweep fixture retired rule B\n")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RETIRED.md: ### Retired rules row 'Sweep fixture retired rule B' has an Original executor that names no path
```

### C69 — loop/LESSONS-RULES.lock is removed

```python
lambda t: os.remove(os.path.join(t, "loop/LESSONS-RULES.lock")))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RULES.lock: the baseline lock file is missing
```

### C70 — the baseline lock repeats a rule

```python
lambda t: append(t, "loop/LESSONS-RULES.lock", "All other judgment rules\n"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RULES.lock: the baseline repeats the rule 'All other judgment rules'
```

### C71 — the baseline lock names a rule that exists nowhere

```python
lambda t: append(t, "loop/LESSONS-RULES.lock", "Sweep fixture unknown rule\n"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RULES.lock: the baseline rule 'Sweep fixture unknown rule' is in neither the active rules table nor the retired rules
```

### C72 — an active rule is missing from the baseline lock

```python
lambda t: sub(t, "loop/LESSONS-RULES.lock",
                       "Lessons structure, budgets and lifetime\n",
                       "Lessons structure, budgets and lifetime (renamed)\n"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RULES.lock: the baseline rule 'Lessons structure, budgets and lifetime (renamed)' is in neither the active rules table nor the retired rules
loop/LESSONS-RULES.lock: the active rule 'Lessons structure, budgets and lifetime' is missing from the baseline
```

### C73 — a retired rule is missing from the baseline lock

```python
def c73(t):
        sub(t, "loop/LESSONS-RETIRED.md",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|\n"
            "| Sweep fixture retired rule C | none | non-core: superseded by the sweep | "
            "`loop/LESSONS-ARCHIVE.md` | 2026-12-12 |")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-RULES.lock: the retired rule 'Sweep fixture retired rule C' is missing from the baseline
```

### C74 — the archive points at a path that does not exist

```python
lambda t: append(t, "loop/LESSONS-ARCHIVE.md",
                          "\nSweep fixture pointer to `loop/NO-SUCH-FILE.md`.\n"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/LESSONS-ARCHIVE.md: line 220 points at the missing path loop/NO-SUCH-FILE.md
```

### C75 — CURRENT.md is missing a required field

```python
lambda t: sub(t, "loop/CURRENT.md", "readiness_level: L1\n", ""))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/CURRENT.md: the required field readiness_level is missing
```

### C76 — CURRENT.md's status is outside the allow-list

```python
lambda t: sub(t, "loop/CURRENT.md", "status: contracted", "status: in-progress"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/CURRENT.md: status 'in-progress' is outside the allow-list (contracted/active/implementing/closed-loop/repairing)
```

### C77 — CURRENT.md's contract names no path

```python
lambda t: sub(t, "loop/CURRENT.md", "contract: specs/012-team-dimension-model/spec.md",
                       "contract: none"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/CURRENT.md: contract names no path: 'none'
```

### C78 — CURRENT.md's contract is a tasks.md file

```python
lambda t: sub(t, "loop/CURRENT.md", "contract: specs/012-team-dimension-model/spec.md",
                       "contract: specs/012-team-dimension-model/tasks.md"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/CURRENT.md: contract must not be a tasks.md file: 'specs/012-team-dimension-model/tasks.md'
```

### C79 — CURRENT.md's review_fingerprint is not 64 hex characters

```python
lambda t: sub(t, "loop/CURRENT.md",
                       "review_fingerprint: baf764fb707ea71bc348fd4cb479660a975b5b5371a1b535e9eba4d07e39b465",
                       "review_fingerprint: deadbeef"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/CURRENT.md: review_fingerprint is not 64 hex characters: 'deadbeef'
```

### C80 — CURRENT.md's state field is over its 200 B budget

```python
lambda t: sub(t, "loop/CURRENT.md", "state: UNIT_012_1_CLOSED",
                       "state: UNIT_012_1_CLOSED " + ("s" * 250)))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/CURRENT.md: the state field is 275 B, over the budget of 200 B
```

### C81 — CURRENT.md's comment lines total over 600 B

```python
lambda t: append(t, "loop/CURRENT.md",
                          "\n# Sweep fixture comment " + ("c" * 120) + "\n"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/CURRENT.md: the comment lines total 670 B, over the budget of 600 B
```

### C82 — CURRENT.md's base does not resolve to a commit

```python
def c82(t):
        sha = setup_git_fixture(t)
        sub(t, "loop/CURRENT.md", "base: " + sha, "base: deadbee")
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/CURRENT.md: base deadbee does not resolve to a commit
```

### C83 — loop/STATE.md is not readable

```python
lambda t: os.chmod(os.path.join(t, "loop/STATE.md"), 0o000))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/STATE.md: cannot be read ([Errno 13] Permission denied: '/tmp/loop-sweep/work/case_C83/loop/STATE.md')
```

### C84 — loop/STATE.md is over its 3000 B budget

```python
lambda t: append(t, "loop/STATE.md", "\n" + ("s" * 120) + "\n"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/STATE.md: the file is 3095 B, over the budget of 3000 B
```

### C85 — loop/STATE.md no longer names the current unit

```python
lambda t: sub_all(t, "loop/STATE.md", "012.1", "012.9"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/STATE.md: does not name the current unit '012.1'
```

### C86 — CURRENT.md's current_unit is empty

```python
lambda t: sub(t, "loop/CURRENT.md", "current_unit: 012.1\n", "current_unit:\n"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/STATE.md: the current unit is unknown, so the unit name cannot be checked
```

### C87 — loop/STATE.md has no 'Next bounded action:' line

```python
lambda t: sub_all(t, "loop/STATE.md", "Next bounded action", "Next bounded step"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/STATE.md: has no 'Next bounded action:' line
```

### C88 — loop/TODO.md carries 26 rows (cap is 25)

```python
lambda t: append(t, "loop/TODO.md",
                          "\n| Sweep fixture capability | a sweep fixture | Not started |\n"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/TODO.md: the table has 26 rows, over the cap of 25
```

### C89 — a TODO row carries a closed marker

```python
lambda t: sub(t, "loop/TODO.md",
                       "| Host Hook registration | Current Codex, Claude Code, or OpenCode configuration "
                       "verified without overwriting existing settings | Not registered by template copy |",
                       "| Host Hook registration | Current Codex, Claude Code, or OpenCode configuration "
                       "verified without overwriting existing settings | Not registered by template copy "
                       "— RESOLVED |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/TODO.md: row 1 carries the closed marker 'RESOLVED'
```

### C90 — a TODO row has a cell over 400 characters

```python
lambda t: sub(t, "loop/TODO.md",
                       "| Host Hook registration | Current Codex, Claude Code, or OpenCode configuration "
                       "verified without overwriting existing settings | Not registered by template copy |",
                       "| Host Hook registration | Current Codex, Claude Code, or OpenCode configuration "
                       "verified without overwriting existing settings | " + ("x" * 420) + " |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/TODO.md: row 1 has a cell of 420 characters, over the budget of 400
```

### C91 — VERIFIERS.md carries a section outside the allow-list

```python
lambda t: append(t, "loop/VERIFIERS.md", "\n## Sweep fixture section\n"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/VERIFIERS.md: the section 'Sweep fixture section' is outside the allow-list (012-team-dimension-model, Global gates, product-reentry)
```

### C92 — a VERIFIERS.md row runs a command whose first token is 'rtk'

```python
lambda t: sub(t, "loop/VERIFIERS.md",
                       "| ACTIVE | 002 baseline PNGs stay byte-identical | "
                       "`git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |",
                       "| ACTIVE | 002 baseline PNGs stay byte-identical | "
                       "`git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |\n"
                       "| ACTIVE | sweep fixture rtk row | `rtk run check` |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/VERIFIERS.md: a row runs the command '`rtk run check`', whose first token is 'rtk'
```

### C93 — an ACTIVE VERIFIERS.md row has an empty command

```python
lambda t: sub(t, "loop/VERIFIERS.md",
                       "| ACTIVE | 002 baseline PNGs stay byte-identical | "
                       "`git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |",
                       "| ACTIVE | 002 baseline PNGs stay byte-identical | "
                       "`git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |\n"
                       "| ACTIVE | sweep fixture empty command |  |"))
```

Command: `python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12` → exit **1**.

Printed:

```
loop/VERIFIERS.md: an ACTIVE row has an empty command
```

## 4. Collateral violations

9 cases print extra line(s) besides their own. None of them weakens the proof: the target template's line is always present and is the one the case is named after.

| case | extra line(s) and why they are unavoidable |
|---|---|
| C01 | also prints `loop/TODO.md: missing or unreadable` — `read()` returns None after the decode error, so the caller adds its own message. |
| C41 | also prints the per-field line `... has a Context field of 201 characters, over the budget of 200`. The four per-field caps sum to exactly 1500, so the total-budget violation is UNREACHABLE without a per-field violation. |
| C42 | also prints 16 `loop/LESSONS-RULES.lock: the baseline rule '...' is in neither the active rules table nor the retired rules` lines: without a rules table the lock's names dangle. |
| C43 | also prints the same 16 dangling-baseline lines. |
| C44 | also prints the same 16 dangling-baseline lines. |
| C46 | also prints one dangling-baseline line: a row with the wrong cell count is skipped, so its rule name never reaches the active set. |
| C52 | also prints `loop/LESSONS-ARCHIVE.md: line 97 points at the missing path loop/LESSONS-RETIRED.md` — the archive points at the file that was deleted. |
| C60 | also prints the 'non-core' line: an empty Reason also fails the DECIDED-1 criterion check. |
| C72 | also prints one dangling-baseline line: the renamed lock entry is now unknown AND the active rule is missing from the baseline. |

Everything not listed above printed exactly one line.

## 5. Templates outside the `self.add` census

`main()` reports two further violations through `checker.add(...)`, so they are outside the census this sweep was asked to cover. Both are recorded here rather than dropped.

### S01 — `the growth against base %s is net %+d lines (added %d, deleted %d); the gate requires non-positive growth` — PROVED

This template needs the growth flags, so its command differs from the standard one:

```sh
python3 "$tmp/tree/loop/check-loop.py" --root "$tmp/tree" --today 2026-12-12 \
  --growth-base <base-sha> --require-nonpositive-growth
```

Mutation: `git init` + one commit in the copy, then append one line to `loop/README.md` and commit again, so the diff against the first commit is net-positive.

exit **1**, stdout:

```
growth: loop/README.md +2 -0 net +2
growth: total +2 -0 net +2
```

stderr:

```
loop/README.md: the growth against base 45c96dd is net +2 lines (added 2, deleted 0); the gate requires non-positive growth
```

(`loop/CURRENT.md: base 021e4a1 does not resolve to a commit` also appears, because the copy's fixture repository does not contain that commit. It is the fixture's doing, not the growth gate's. The base sha `45c96dd` is the fixture commit's sha and therefore differs on every re-run; the message's shape does not.)

### S02 — `internal error while checking the records: %r` — NOT PROVABLE

This is the catch-all in `main()` that converts an exception raised inside `checker.run()` into a violation. No mutation of the record files reaches it. Ten exotic record shapes were tried on copies — a record file replaced by a directory, a symlink loop, a dangling symlink, for each of `LESSONS.md`, `STATE.md`, `CURRENT.md`, `VERIFIERS.md`, `TODO.md`, `LESSONS-ARCHIVE.md`, `LESSONS-RETIRED.md` and `LESSONS-RULES.lock` — and none produced the internal-error line. Every one of them produced an ordinary, specific violation instead (`missing or unreadable`, `cannot be read as UTF-8 text`, or `cannot be read (...)`).

**Verdict: the code is not dead in the strict sense — it is a defensive catch-all that turns an internal bug into a reportable violation instead of a traceback — but no red proof can be constructed for it from the record surface, because no record shape makes the checker raise. This is reported, not patched: `loop/check-loop.py` was not modified.

## 6. The pre-refactor tree, re-recorded on the current checker

The previously recorded 53-line output is stale: the checker changed, so the run was recorded again. The command is

```sh
base=$(mktemp -d) \
  && git -C /Users/vincento/work/develop/schedule-workbench-loop-refactor archive 4ea11d1 | tar -x -C "$base" \
  && python3 loop/check-loop.py --root "$base" --today 2026-12-12
```

run from the worktree root, so `loop/check-loop.py` is the **current** checker and `--root` is the **pre-refactor** tree.

| | |
|---|---|
| exit code | **1** |
| stdout lines | 0 |
| stderr lines | **61** |

stdout (empty):

```

```

stderr, verbatim:

```
loop/LESSONS.md: Active Lessons: the section body is 23756 B, over the budget of 22000 B
loop/LESSONS.md: Active Lessons: 23 fenced blocks exceed the cap of 12
loop/LESSONS.md: Active Lessons: the '### Active index' table is missing
loop/LESSONS.md: Candidate Inbox: no '### L-<digits> <title>' entry is present
loop/LESSONS.md: the '### Rules ↔ executors' table is missing
loop/LESSONS-RETIRED.md: missing or unreadable
loop/LESSONS-RULES.lock: the baseline lock file is missing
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
loop/VERIFIERS.md: a row runs the command '`rtk pnpm run test`', whose first token is 'rtk'
loop/VERIFIERS.md: a row runs the command '`rtk pnpm run typecheck`', whose first token is 'rtk'
loop/VERIFIERS.md: a row runs the command '`rtk uv run --with pyyaml python /Users/vincento/.codex/skills/.system/skill-creator/scripts/quick_validate.py .agents/skills/schedule-workbench`', whose first token is 'rtk'
loop/VERIFIERS.md: a row runs the command '`rtk python3 /Users/vincento/.codex/skills/universal-work-loop/scripts/audit_loop.py --project-root . --target L1`', whose first token is 'rtk'
loop/VERIFIERS.md: a row runs the command '`rtk ./loop/hooks/test-hooks.sh`', whose first token is 'rtk'
loop/VERIFIERS.md: a row runs the command '`rtk pnpm --filter web run typecheck`', whose first token is 'rtk'
loop/VERIFIERS.md: a row runs the command '`rtk pnpm --filter web exec playwright test`', whose first token is 'rtk'
```

## 7. Observations on the checker — reported, not patched

These came out of the sweep. `loop/check-loop.py` was **not** modified; each item is a report for the reviewer.

1. **An unresolvable ACTIVE verifier command does not fail the gate.** `check_verifiers` collects the unresolved first tokens into `self.unresolved_tokens` and prints them in the success summary, but never turns them into a violation. Measured: adding the row

   ```
   | ACTIVE | sweep fixture missing binary | `totally-not-a-real-command --check` |
   ```

   to `loop/VERIFIERS.md` prints `unresolved verifier tokens: pnpm, totally-not-a-real-command` on **stdout** and the checker still exits **0**. The tree's own green control already carries `pnpm` as an unresolved token, because `pnpm` is not on PATH in the checking environment. So the `rtk` first-token rule is a violation, but an ordinary missing binary is not — the two halves of the same table are treated differently.

2. **`base` is never validated on a tree that is not a git repository.** `check_base_resolves` returns early when git says `not a git repository`, so the base of an exported or copied tree is unchecked. That is why the sweep's C82 case had to `git init` the copy before the base could be falsified.

3. **The total-budget check is unreachable on its own.** The four per-field caps (`Context` 200 + `Observation` 800 + `Next use` 200 + `Why not executable` 300) sum to exactly `ENTRY_TOTAL_CAP` (1500), so `total > 1500` requires at least one field to be over its own cap. The total violation is therefore always a second report of a per-field violation (case C41 shows both).

4. **One defect can be reported twice with different wording.** A UTF-8 decode failure is reported as `cannot be read as UTF-8 text (...)` and then again as `missing or unreadable` by the caller (C01). An empty `Reason` in a retired-lessons row is reported as `has no Reason` and then as `has a Reason that does not name the DECIDED-1 criterion 'non-core'` (C60).

5. **A malformed rules row silently drops its rule from the active set.** A row with the wrong cell count is `continue`d before its rule name is recorded, so the rule vanishes from the active-rule set and the baseline lock then reports it as `in neither the active rules table nor the retired rules` (C46). The malformed row itself is still reported, but the second report names the wrong file.

6. **A missing rules table cascades into 16 baseline violations.** Renaming or emptying the `### Rules ↔ executors` table leaves every name in `loop/LESSONS-RULES.lock` dangling, so one structural defect prints 17 lines (C42/C43/C44).

7. **Only paths under the known roots are checked for existence.** `PATH_TOKEN_RE` only matches `loop/`, `specs/`, `openspec/`, `web/`, `packages/`, `tests/`, `src/`, `docs/`, `scripts/`, `artifacts/` — a cited path outside those roots (e.g. `AGENTS.md`) is never checked, so a broken Evidence pointer under such a root name would pass.

8. **The `internal error while checking the records` catch-all appears unreachable** (S02 above). It is a safety net, not dead code, but it has no red proof.

## 8. Reproducing this

```sh
bash specs/loop-harness-refactor/harness/run.sh              # rebuild the copies, rerun every case, print the table
bash specs/loop-harness-refactor/harness/run.sh --only C42   # one case
bash specs/loop-harness-refactor/harness/run.sh --json out.json
```

The harness is archived in this repository at `specs/loop-harness-refactor/harness/` and writes only under
`$LOOP_SWEEP_SCRATCH/work` (default `/tmp/loop-sweep/work`) — never inside the repository. The recorded
outputs in this file were measured with the default scratch root; a re-run with a different
`LOOP_SWEEP_SCRATCH` changes only the scratch path printed inside case C83's message.

**This document is a record of a run, not a generated artifact.** The script that laid it out was
written against the pre-2026-12-13 sweep and is deliberately NOT archived: running it would rewrite
this file with the old checker md5, the old 012.1 case anchors and volatile `/tmp` pointers. What the
archived harness reproduces is the evidence itself — every one of the 94 cases, the coverage line and
the green control — plus `shapes.py` for the seventeen catch-all shapes of `red-proofs-fixes.md` §5.

## 9. Addendum — the checker changed on 2026-12-13 (the seven disclosed limitations are fixed)

The checker is now md5 `e3081392d4dec2f985473eee165334ba`. Its changes, their red proofs and the
limitations they close are in `specs/loop-harness-refactor/red-proofs-fixes.md`; this section records
what moved in THIS file — the case table, the collateral table and the coverage line.

### The measured coverage line

```
$ bash specs/loop-harness-refactor/harness/run.sh
GREEN CONTROL  exit=0  stdout=loop check passed: active 12/12 blocks (21954 B / 22000, oldest last-seen 51 days), inbox 2/15, rules 16/20 (10 enforced), retired lessons 5, retired rules 0, todo 25/25, unresolved verifier tokens: pnpm, the
coverage: 94 templates, 94 proved, 0 unproved
```

**94 templates, 94 proved, 0 unproved.** The census moved from 93 templates / 99 call sites to
94 / 100; every earlier case still proves the template it was written for, because no template changed
index.

### The new case

| case | template proved | mutation (one line) | exit | violation line(s) printed |
|---|---|---|---|---|
| C94 | `an ACTIVE row's command %r cannot be resolved on this shell` | one ACTIVE row whose command is `sweep-missing-tool --flag`, run with `--require-resolvable` | 1 | the 11 lines of the run — the 7 `pnpm` rows the tree already carried, the fixture's own `sweep-missing-tool --flag` row, and the reconciled `## 013-board-view` row whose Command cell holds prose |

The case needs the flag, so the harness grew a per-case `extra` argument; the census and the regex
attribution are unchanged.

### The cases whose recorded output changed

| case | before | after |
|---|---|---|
| C41 | `loop/LESSONS.md: Candidate Inbox: entry L-003 has 1631 characters of budgeted fields, over the budget of 1500` **and** the per-field line `... has a Context field of 201 characters, over the budget of 200` | `loop/LESSONS.md: Candidate Inbox: entry L-003 has 1631 characters across all its fields, over the budget of 1500` — ONE line, and no per-field line: the four budgeted fields sit exactly at their caps |
| C46 | the cell-count line **and** `loop/LESSONS-RULES.lock: the baseline rule 'Kill processes only by port-verified PID' is in neither the active rules table nor the retired rules` | the cell-count line only — the malformed row keeps its rule name in the active set |

**§4's collateral table is superseded for C41 and C46**: neither case prints a collateral line any
more. Every other case in §4 is unaffected.

### The cases whose ANCHORS were re-pointed

The concurrent reconciliation replaced `012.1`'s records with `013.1`'s (see
`specs/loop-harness-refactor/merge-reconciliation.md`), so the case anchors that named the old records
no longer existed and the cases errored instead of firing. Their mutations were re-pointed at the
reconciled records; the templates they prove are unchanged:

| case | old anchor | new anchor |
|---|---|---|
| C02, C77, C78 | `contract: specs/012-team-dimension-model/spec.md` | `contract: specs/013-board-view/spec.md` |
| C21 | `### L-001 Never re-derive` (deleted on the main line) | `### L-002 dnd-kit` and `### L-003 …` |
| C22 | the duplicate was made against `L-001` | the duplicate is made against `L-002` |
| C24 | 13 extra entries (16 entries with the old 3) | 14 extra entries (16 entries with the reconciled 2) |
| C76 | `status: contracted` | `status: repairing` |
| C79 | the reconciled `loop/CURRENT.md` carries no `review_fingerprint`, so the case now INSERTS one | `review_fingerprint: deadbeef` |
| C80 | `state: UNIT_012_1_CLOSED` | `state: UNIT_013_1_CLOSING` |
| C82 | the fixture's `base:` anchor | `base: 4ea11d1` |
| C85 | `012.1` in `loop/STATE.md` | `013.1` |
| C86 | `current_unit: 012.1` | `current_unit: 013.1` |

### The harness's other change

The green control needs the main line's `specs/013-board-view/`, which the branch worktree does not
have: the reconciled `loop/CURRENT.md` points at it, so the copy is red with two path violations that
have nothing to do with the checker. The harness copies that directory into its scratch copy — the same
clearance `specs/loop-harness-refactor/merge-reconciliation.md` §4 names — and writes nothing inside the
repository.

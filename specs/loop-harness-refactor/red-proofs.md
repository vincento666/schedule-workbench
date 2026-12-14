# Red proofs — `loop/check-loop.py`

The checks proved RED here are the ones in the case table and in the addenda; the
proofs are recorded as they were measured: the command, the exit code and the
violation lines the checker printed. **This file alone is not the complete coverage.**
The per-template sweep in `specs/loop-harness-refactor/red-proofs-sweep.md` gives an
individual red proof to every violation template of the final checker (md5
`e3081392d4dec2f985473eee165334ba`, Addendum 3); the "Coverage" section at the end records what
was still missing BEFORE that sweep, measured on the earlier checker (md5
`dad00625f85b8ed030a9aabbe04de0a7`). GREEN is proved by the synthetic fixture below, which
is byte-reproducible and satisfies every check; the sweep's green control is a copy of the
real tree.

## The tree these numbers belong to

| Item | Value |
|---|---|
| Checker under test | `loop/check-loop.py` (in the worktree `schedule-workbench-loop-refactor`) |
| Checker md5 | `e3081392d4dec2f985473eee165334ba` — the final checker (Addendum 3). The earlier ones: `643735d73407b07528817bbb63408c12` (the worker version the first fixture cases were measured on), `dad00625f85b8ed030a9aabbe04de0a7`, `28e500b61d1fdfb0af3bbbe9b3973267` |
| Worktree root | `/Users/vincento/work/develop/schedule-workbench-loop-refactor` |
| Worktree HEAD | `d0bb455` (branch `hygiene/loop-compound-refactor`; base `4ea11d1f408e02a45127b933db8d72ed1af803b1`). The section "The run against the repository's own records" below deliberately names the BASE commit, because its numbers are assertions about the pre-refactor tree |
| Interpreter | `/usr/bin/python3` = Python 3.9.6 (standard library only) |
| Git | `git version 2.39.5 (Apple Git-154)` |
| Frozen clock | `--today 2026-12-12` in EVERY command below |
| `ACTIVE_BYTE_BUDGET` | 22000 (corrected from 20000) |

The proofs run against a SYNTHETIC fixture tree in a `mktemp -d` directory, not
against the repository's own records — so they measure the checker, not the
repo's current state. The repository's own records are measured separately, in
the last section.

## The fixture (GREEN)

The fixture is a small synthetic tree that satisfies EVERY check. It is written by a script,
`specs/loop-harness-refactor/harness/build.py` (archived in this repository; it writes only under
`$LOOP_FIXTURE_SCRATCH`, default `/tmp/loop-fixture`), so it is byte-reproducible: every file is
quoted VERBATIM below with its md5, and a reader can rebuild the same tree and prove it with the
same md5s.

`loop/check-loop.py` inside it is a byte-for-byte copy of the checker under test, so every case
runs the same command:

```
python3 loop/check-loop.py --root . --today 2026-12-12
```

with the fixture root as the working directory. Build it with:

```
python3 specs/loop-harness-refactor/harness/build.py
```

| File | md5 |
|---|---|
| `AGENTS.md` | `876a0a286c8d08dda28ef6a468cc7c60` |
| `docs/demo.md` | `1ad743d8e3a245ec1c20eaed66bdc3ad` |
| `loop/CURRENT.md` | `ff12788ee161f900183c297af98e6da4` |
| `loop/LESSONS-ARCHIVE.md` | `79fac95cddaacc2e2236c6f1db19d0e8` |
| `loop/LESSONS-RETIRED.md` | `ff939be48f715e74dfce06e2c5f67a18` |
| `loop/LESSONS-RULES.lock` | `fd575091ffe498d42b375db079388910` |
| `loop/LESSONS.md` | `88ad87a65ce2f279fc4cb94fcd62b081` |
| `loop/STATE.md` | `920da86143e1b6fdca6810867a81258c` |
| `loop/TODO.md` | `0c5bcaa48b76c0a73f46342db2f9ab23` |
| `loop/VERIFIERS.md` | `632c8c6f5b84019eabf2452db0efa287` |
| `loop/check-loop.py` | `e3081392d4dec2f985473eee165334ba` |
| `loop/hooks/pretool.sh` | `d25ad2f7a6f4ec917541c3c63f9d5751` |
| `scripts/demo.sh` | `9eb1fac7f10d1fa2e1cc0124c6b7689b` |
| `specs/demo/spec.md` | `96d07fc7e17a47145c1eef955360bbdf` |
| `specs/demo/tasks.md` | `d6feaf6b66871f646868a7f1f97b92e8` |
| `web/e2e/fixtures.ts` | `69068032653bfa586de46169aaeb421a` |

Every file is quoted in full below.

`AGENTS.md`:

````markdown
# Demo project

One line of prose so the fixture has a root instructions file.
````

`docs/demo.md`:

````markdown
# Demo evidence

The fixture's evidence file. Every path token that points here resolves.
````

`loop/CURRENT.md`:

````markdown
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
success_predicate: the fixture's acceptance text.
goal_gate: the fixture's goal gate.
next: the fixture's next bounded action.
frozen_scope: the fixture's frozen scope.
````

`loop/LESSONS-ARCHIVE.md`:

````markdown
# Lessons archive

### The old todo cap

- 2026-11-20 — retired. The cap moved into `loop/check-loop.py`. Context: `docs/demo.md`
````

`loop/LESSONS-RETIRED.md`:

````markdown
# Retired lessons and rules

A lesson or a rule leaves the Active section or the rules table only with a row here.

### Retired lessons

| Lesson | Last seen | Reason | Evidence | Date |
|---|---|---|---|---|
| The old todo cap | 2026-11-20 | non-core: the cap moved into the checker. | `docs/demo.md` | 2026-11-20 |

### Retired rules

| Rule | Original executor | Reason | Evidence | Date |
|---|---|---|---|---|
| Retired rule one | `scripts/demo.sh` | Merged into the checker. | `docs/demo.md` | 2026-11-20 |
````

`loop/LESSONS-RULES.lock`:

````text
# active rule name baseline: keep in step with the rules table
The hook pair passes its smoke test
The inbox cap is enforced
The prose-only rule stays prose
Retired rule one
````

`loop/LESSONS.md`:

````markdown
# Loop Lessons

## Active Lessons

Intro prose for the active section: every fenced block below is one distilled lesson, and the index
table lists them in the same order.

### Active index

| ID | Topic | Class | Last seen | Executor |
|---|---|---|---|---|
| A-01 | Test-collection scope | judgment | 2026-12-01 | none |
| A-02 | Clock-freeze discipline | executable | 2026-12-05 | `web/e2e/fixtures.ts` |

```text
Block one: check the domain precondition a criterion silently assumes before writing the criterion
itself.
```

```text
Block two: freeze the clock and assert the exact instant, not that two reads differ.
```

## Candidate Inbox

Candidates are digested into the active section and the root AGENTS.md at every Compound Gate.

### L-01 A judgment lesson that no gate can enforce yet

- Seen: 1 (2026-12-08)
- Status: inbox
- Class: judgment
- Date: 2026-12-08
- LastSeen: 2026-12-10
- Context: the fixture unit wrote a rule that only a reviewer can check.
- Observation: keep the rule in prose until an executor can enforce it.
- Evidence: the fixture's own review record.
- Source roles: Reviewer.
- Reconfirmed: `docs/demo.md`
- Why not executable: no gate reads the rule yet.
- Next use: any new rule that only a reviewer can check.
- Promotion candidate: none

### L-02 An executable lesson whose executor already exists

- Seen: 1 (2026-12-09)
- Status: inbox
- Class: executable
- Date: 2026-12-09
- LastSeen: 2026-12-11
- Context: the fixture checker enforces the todo row cap from a script.
- Observation: the todo row cap is enforced by a script, so it can be an executor.
- Evidence: the fixture's own check log.
- Source roles: Checker.
- Executor: `scripts/demo.sh`
- Reconfirmed: `docs/demo.md`
- Next use: when the todo table grows past its cap.
- Promotion candidate: none

## Rules

### Rules ↔ executors

| Rule | Executor | Evidence | Status |
|---|---|---|---|
| The hook pair passes its smoke test | `loop/hooks/pretool.sh` | `docs/demo.md` | enforced |
| The inbox cap is enforced | `scripts/demo.sh` | red proof — `docs/demo.md` | enforced |
| The prose-only rule stays prose | none | none | prose-only |
````

`loop/STATE.md`:

````markdown
# Loop Recovery Snapshot

## Current Checkpoint
- The current unit is 001.1 and its candidate is on the tree.
- **Next bounded action:** run the fixture gate.
````

`loop/TODO.md`:

````markdown
# Deferred work

| Capability | Activation evidence | Initial state |
|---|---|---|
| A deferred capability | the evidence it needs | not started |
````

`loop/VERIFIERS.md`:

````markdown
# Verifiers

## Global gates

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `scripts/demo.sh` |
| ACTIVE | shell check | `test -z "x"` |

## demo-verifier

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | unit gate | `scripts/demo.sh` |

## product-reentry

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | reentry check | `scripts/demo.sh` |
````

`loop/check-loop.py`:

````text
#!/usr/bin/env python3
"""check-loop.py — a static checker for the Loop harness's record files.

The checker is READ-ONLY. It reads the records, reports every structural
problem it finds as ONE violation line on stderr, and exits 1. It never
writes, fixes, reformats or even creates a file. A structural problem is
always a reported violation — never a traceback — so the checker can run
against a tree that does not have the new structure yet.

Usage:
    python3 loop/check-loop.py [--root DIR] [--today YYYY-MM-DD]
                                [--growth-base SHA] [--require-nonpositive-growth]
                                [--require-resolvable]

    --root DIR    the repository root (default: the parent directory of the
                  script's own directory). Every path below is relative to it.
    --today DATE  the frozen clock, ISO date (default: date.today()).
    --growth-base SHA
                  when given, run `git diff --numstat <sha> -- loop/README.md
                  AGENTS.md` and print the growth report.
    --require-nonpositive-growth
                  with --growth-base, a positive TOTAL net growth is a
                  violation; without the flag it is report-only.
    --require-resolvable
                  an ACTIVE verifier row whose command cannot be resolved on
                  this shell is a violation; without the flag it is
                  report-only (the default keeps the gate green on a shell
                  that lacks the project's toolchain).

Exit codes: 0 = no violations, 1 = violations, 2 = usage error.

Measured conventions (so every number below is reproducible):

* A section body runs from its heading line to the line before the next
  column-0 `## ` heading. Its byte size is the UTF-8 length of the body's
  lines joined with "\\n" (no trailing newline). The `## Active Lessons`
  body therefore also carries the intro prose and the `### Active index`
  table that sit between the heading and the first fence.
* A fenced block in a section is the lines between a line that is exactly
  ```` ```text ```` and the next line that is exactly ```` ``` ````. The
  blocks are counted over the whole section, so prose and the index table
  may sit before, between or after them.
* A field in `loop/CURRENT.md` starts at column 0 with `key:` and continues
  through the following lines that are indented or blank, until the next
  column-0 `key:` line or column-0 `#` comment line. A field's byte budget
  is measured on the WHOLE field — its key line plus its continuation lines,
  so a long single-line value cannot hide from its budget.
* A Candidate Inbox entry is a `### L-<digits> <title>` heading followed by
  SINGLE-LINE bullet fields (`- Name: value`). The section may also carry a
  fenced TEMPLATE block that lists the field names without an entry heading:
  the lines inside a fence are blanked before the entries are read, so a
  template is never mistaken for an entry or for an entry's fields.
* A table row's cells are split on the UNESCAPED pipes only: a backslash-
  escaped pipe (`\|`) is a literal character inside a cell, not a separator.
* A Candidate Inbox entry's TOTAL budget is measured on EVERY field value of
  the entry, so an entry can exceed the total while each budgeted field stays
  under its own cap.
* A "path token" is a token that starts with one of the known repository
  roots and is therefore expected to exist under --root: loop, specs,
  openspec, web, packages, tests, src, docs, scripts, artifacts. A trailing
  `#anchor` and trailing `,.;:)` punctuation are stripped before the path is
  looked up.
* The rules table's `red proof` token is matched as an exact, case-sensitive
  substring of the Evidence cell.
"""

from __future__ import annotations

import argparse
import re
import shutil
import subprocess
import sys
from datetime import date
from pathlib import Path

# --------------------------------------------------------------------------
# Budgets and caps
# --------------------------------------------------------------------------

ACTIVE_BLOCK_CAP = 12
ACTIVE_BYTE_BUDGET = 22000
INBOX_CAP = 15
INBOX_LIFETIME_DAYS = 90
RULE_ROW_CAP = 20
TODO_ROW_CAP = 25
TODO_CELL_CAP = 400
CONTEXT_CAP = 200
OBSERVATION_CAP = 800
NEXT_USE_CAP = 200
WHY_CAP = 300
ENTRY_TOTAL_CAP = 1500
STATE_BYTE_CAP = 3000
COMMENT_BYTE_BUDGET = 600
DEFAULT_FIELD_BYTE_BUDGET = 3000

FIELD_BYTE_BUDGETS = {
    "goal_gate": 1200,
    "next": 1200,
    "frozen_scope": 3000,
    "success_predicate": 600,
    "state": 200,
}

ACTIVE_INDEX_HEADER = "| ID | Topic | Class | Last seen | Executor |"
RULES_HEADER = "| Rule | Executor | Evidence | Status |"
RETIRED_LESSONS_HEADER = "| Lesson | Last seen | Reason | Evidence | Date |"
RETIRED_RULES_HEADER = "| Rule | Original executor | Reason | Evidence | Date |"

ACTIVE_CLASSES = ("executable", "judgment")
INBOX_CLASSES = ("executable", "judgment", "one-off")
INBOX_STATUSES = ("inbox", "active", "promoted", "rejected")
STATUS_ALLOW_LIST = ("contracted", "active", "implementing", "closed-loop", "repairing")

# 2026-12-12 migration: rules registered then. A rule added after it must
# carry a red proof.
GRANDFATHERED = (
    "Gate isolation on port, data root and distDir",
    "A gate that leaves a tracked file modified has failed",
    "A mutation proof runs against the mutated code (core rebuild)",
    "The out-of-tree mutation route while the surface is frozen",
    "Product writes need an accepted contract and an open surface",
    "The context pack renders for every role",
    "The hook pair passes its smoke test",
)

SHELL_BUILTINS = ("test", "printf", "echo", "cd", "[")

TODO_CLOSED_MARKERS = ("RESOLVED", "DONE by", "This row is closed", "REFUTED")

PATH_TOKEN_RE = re.compile(
    r"^(?:loop|specs|openspec|web|packages|tests|src|docs|scripts|artifacts)/[^\s`|]+$"
)
CELL_SPLIT_RE = re.compile(r"(?<!\\)\|")
BACKTICK_RE = re.compile(r"`([^`\n]+)`")
ACTIVE_ID_RE = re.compile(r"^A-\d{2}$")
INBOX_ID_RE = re.compile(r"^L-\d+$")
FINGERPRINT_RE = re.compile(r"^[0-9a-fA-F]{64}$")
BASE_SHA_RE = re.compile(r"^[0-9a-fA-F]{7,64}$")
CURRENT_KEY_RE = re.compile(r"^([A-Za-z_][A-Za-z0-9_-]*):(.*)$")
FIELD_RE = re.compile(r"^-\s+([^:]+):\s*(.*)$")

# `checker`, `reviewer` and `review_fingerprint` are deliberately NOT required: the house clears them
# at every unit transition (a stale fingerprint freezes product writes), so a pointer between units
# carries none. They are validated when present.
CURRENT_REQUIRED_FIELDS = (
    "project",
    "mode",
    "shape",
    "readiness_level",
    "contract",
    "contract_anchor",
    "current_unit",
    "state",
    "status",
    "verifier",
    "evidence_location",
    "branch",
    "base",
    "merge_target",
)

TRAILING_PUNCT = ",.;:)'\u2019"


# --------------------------------------------------------------------------
# Text helpers
# --------------------------------------------------------------------------


def path_of(token: str) -> str:
    """Normalise a path token: drop a trailing '#anchor' and trailing punctuation."""
    text = token.strip()
    if "#" in text:
        text = text.split("#", 1)[0]
    text = text.strip()
    if text.endswith("'s") or text.endswith("\u2019s"):
        text = text[:-2].rstrip()
    previous = None
    while previous != text:
        previous = text
        text = text.rstrip(TRAILING_PUNCT).strip()
    return text


def backtick_path_tokens(text: str) -> list:
    """Path tokens that appear inside backticks."""
    found = []
    for raw in BACKTICK_RE.findall(text):
        candidate = raw.strip()
        if PATH_TOKEN_RE.match(candidate):
            found.append(path_of(candidate))
    return found


def path_tokens(text: str) -> list:
    """Every path token in a cell: backticked ones plus bare ones."""
    found = list(backtick_path_tokens(text))
    for raw in text.split():
        candidate = raw.strip("`([{'\u201c\u201d\"")
        if PATH_TOKEN_RE.match(candidate):
            found.append(path_of(candidate))
    seen = set()
    ordered = []
    for token in found:
        if token and token not in seen:
            seen.add(token)
            ordered.append(token)
    return ordered


def find_heading(lines, heading, start=0, end=None):
    """Index of the line whose stripped content equals `heading`, or None."""
    if end is None:
        end = len(lines)
    for index in range(start, end):
        if lines[index].strip() == heading:
            return index
    return None


def find_section(lines, heading):
    """(start, end) of a `## ` section, or None when the section is absent."""
    start = find_heading(lines, heading)
    if start is None:
        return None
    end = len(lines)
    for index in range(start + 1, len(lines)):
        if lines[index].startswith("## "):
            end = index
            break
    return (start, end)


def split_cells(line):
    """Split a table row into its cells.

    Only the UNESCAPED pipes separate cells: a backslash-escaped pipe (`\\|`)
    is a literal character inside a cell. The escape is removed from the cell
    it appears in.
    """
    body = line.strip()
    if body.startswith("|"):
        body = body[1:]
    if body.endswith("|") and not body.endswith("\\|"):
        body = body[:-1]
    cells = CELL_SPLIT_RE.split(body)
    return [cell.strip().replace("\\|", "|") for cell in cells]


def is_separator(cells):
    return bool(cells) and all(cell and set(cell) <= set("-: ") for cell in cells)


def parse_table(lines, heading_index, end=None):
    """Parse the markdown table under a heading.

    Returns (header, rows) where `header` is the stripped header line and
    `rows` is a list of (line, cells) for the data rows.
    """
    stop = end if end is not None else len(lines)
    for index in range(heading_index + 1, len(lines)):
        if lines[index].startswith("### ") or lines[index].startswith("## "):
            stop = index
            break
    header = None
    rows = []
    for line in lines[heading_index + 1 : stop]:
        stripped = line.strip()
        if stripped.startswith("|"):
            cells = split_cells(stripped)
            if is_separator(cells):
                continue
            if header is None:
                header = stripped
                continue
            rows.append((line, cells))
        elif header is not None:
            break
    return header, rows


def fenced_blocks(lines):
    """The fenced ```text blocks of a section."""
    blocks = []
    index = 0
    total = len(lines)
    while index < total:
        if lines[index].rstrip() == "```text":
            cursor = index + 1
            content = []
            closed = False
            while cursor < total:
                if lines[cursor].rstrip() == "```":
                    closed = True
                    break
                content.append(lines[cursor])
                cursor += 1
            blocks.append({"content": content, "closed": closed})
            index = cursor + 1
            continue
        index += 1
    return blocks


def strip_fenced(lines):
    """Blank out the lines inside a fenced block.

    The fence markers themselves are blanked too. This is what keeps a
    fenced TEMPLATE block (a list of field names with no entry heading) out
    of the entry parser.
    """
    masked = []
    inside = False
    for line in lines:
        stripped = line.rstrip()
        if not inside and stripped.startswith("```"):
            inside = True
            masked.append("")
            continue
        if inside and stripped.startswith("```"):
            inside = False
            masked.append("")
            continue
        masked.append("" if inside else line)
    return masked


def parse_entry_fields(block_lines):
    """Parse an entry's single-line `- Name: value` bullet fields."""
    fields = {}
    for line in block_lines:
        match = FIELD_RE.match(line)
        if not match:
            continue
        name = match.group(1).strip()
        value = match.group(2).strip()
        if name in fields:
            fields[name] = (fields[name] + " " + value).strip()
        else:
            fields[name] = value
    return fields


def parse_current_fields(lines):
    """Parse `loop/CURRENT.md`'s `key: value` fields.

    Returns (values, value_lines, key_lines) where `values` maps a key to the
    text after the colon on the key line, `value_lines` maps a key to the list
    of its continuation lines, and `key_lines` maps a key to its raw key line.
    """
    values = {}
    value_lines = {}
    key_lines = {}
    current = None
    for line in lines:
        match = CURRENT_KEY_RE.match(line)
        if match:
            current = match.group(1)
            values[current] = match.group(2).strip()
            value_lines.setdefault(current, [])
            key_lines[current] = line
            continue
        if line.startswith("#"):
            current = None
            continue
        if current is None:
            continue
        if line.startswith(" ") or line.startswith("\t") or not line.strip():
            value_lines[current].append(line)
            continue
        current = None
    return values, value_lines, key_lines


def iso_date(text):
    """Parse an ISO date, or None when the text is not one."""
    try:
        return date.fromisoformat(text)
    except (TypeError, ValueError):
        return None


def git_run(root, args):
    """Run a read-only git command; returns the CompletedProcess or None."""
    try:
        return subprocess.run(
            ["git"] + args,
            cwd=str(root),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            universal_newlines=True,
            timeout=60,
        )
    except (OSError, subprocess.SubprocessError):
        return None


# --------------------------------------------------------------------------
# The checker
# --------------------------------------------------------------------------


class LoopCheck(object):
    def __init__(self, root, today, require_resolvable=False):
        self.root = root
        self.today = today
        self.require_resolvable = require_resolvable
        self.violations = []
        self.active_blocks = 0
        self.active_bytes = 0
        self.oldest_age = 0
        self.inbox_count = 0
        self.rule_count = 0
        self.enforced_count = 0
        self.retired_lesson_count = 0
        self.retired_rule_count = 0
        self.todo_rows = 0
        self.unresolved_tokens = []
        self.current_unit = None
        self.verifier_anchor = None

    # -- reporting ------------------------------------------------------

    def add(self, rel_path, message):
        self.violations.append("%s: %s" % (rel_path, message))

    def exists(self, token):
        return (self.root / token).exists()

    def read(self, rel_path):
        path = self.root / rel_path
        if not path.is_file():
            return None
        try:
            return path.read_text(encoding="utf-8")
        except (OSError, UnicodeDecodeError) as exc:
            self.add(rel_path, "cannot be read as UTF-8 text (%s)" % (exc,))
            return None

    def check_paths_exist(self, rel_path, label, tokens):
        for token in tokens:
            if not self.exists(token):
                self.add(rel_path, "%s: path does not exist under the root: %s" % (label, token))

    # -- 1 + 2 + 3: loop/LESSONS.md --------------------------------------

    def check_active_lessons(self, rel_path, lines):
        section = find_section(lines, "## Active Lessons")
        if section is None:
            self.add(rel_path, "the '## Active Lessons' section is missing")
            return
        start, end = section
        body = "\n".join(lines[start:end])
        self.active_bytes = len(body.encode("utf-8"))
        if self.active_bytes > ACTIVE_BYTE_BUDGET:
            self.add(
                rel_path,
                "Active Lessons: the section body is %d B, over the budget of %d B"
                % (self.active_bytes, ACTIVE_BYTE_BUDGET),
            )

        blocks = fenced_blocks(lines[start:end])
        self.active_blocks = len(blocks)
        if self.active_blocks > ACTIVE_BLOCK_CAP:
            self.add(
                rel_path,
                "Active Lessons: %d fenced blocks exceed the cap of %d"
                % (self.active_blocks, ACTIVE_BLOCK_CAP),
            )
        for number, block in enumerate(blocks, 1):
            if not block["closed"]:
                self.add(
                    rel_path,
                    "Active Lessons: fenced block %d is never closed" % (number,),
                )

        index_heading = find_heading(lines, "### Active index", start, end)
        if index_heading is None:
            self.add(rel_path, "Active Lessons: the '### Active index' table is missing")
            return
        header, rows = parse_table(lines, index_heading, end)
        if header is None:
            self.add(rel_path, "Active Lessons: the '### Active index' section has no table")
            return
        if header != ACTIVE_INDEX_HEADER:
            self.add(
                rel_path,
                "Active Lessons: the index header is %r, expected %r"
                % (header, ACTIVE_INDEX_HEADER),
            )
            return
        if len(rows) != len(blocks):
            self.add(
                rel_path,
                "Active Lessons: the index has %d rows for %d fenced blocks"
                % (len(rows), len(blocks)),
            )
        seen_ids = set()
        ages = []
        for number, (line, cells) in enumerate(rows, 1):
            if len(cells) != 5:
                self.add(
                    rel_path,
                    "Active Lessons: index row %d has %d cells, expected 5"
                    % (number, len(cells)),
                )
                continue
            identifier, topic, klass, last_seen, executor = cells
            if not ACTIVE_ID_RE.match(identifier):
                self.add(
                    rel_path,
                    "Active Lessons: index row %d has the malformed ID %r" % (number, identifier),
                )
            elif identifier in seen_ids:
                self.add(rel_path, "Active Lessons: duplicate index ID %s" % (identifier,))
            seen_ids.add(identifier)
            if not topic:
                self.add(rel_path, "Active Lessons: index row %s has an empty Topic" % (identifier,))
            if klass not in ACTIVE_CLASSES:
                self.add(
                    rel_path,
                    "Active Lessons: index row %s has Class %r, expected one of %s"
                    % (identifier, klass, "/".join(ACTIVE_CLASSES)),
                )
            seen_date = iso_date(last_seen)
            if seen_date is None:
                self.add(
                    rel_path,
                    "Active Lessons: index row %s has the non-ISO 'Last seen' %r"
                    % (identifier, last_seen),
                )
            else:
                if seen_date > self.today:
                    self.add(
                        rel_path,
                        "Active Lessons: index row %s has 'Last seen' %s, later than today"
                        % (identifier, last_seen),
                    )
                ages.append((self.today - seen_date).days)
            if klass == "executable":
                tokens = path_tokens(executor)
                if not executor.strip() or not tokens:
                    self.add(
                        rel_path,
                        "Active Lessons: index row %s is executable but its Executor names no path"
                        % (identifier,),
                    )
                else:
                    self.check_paths_exist(
                        rel_path, "Active Lessons: index row %s Executor" % (identifier,), tokens
                    )
            elif klass == "judgment":
                if executor.strip() != "none":
                    self.add(
                        rel_path,
                        "Active Lessons: index row %s is judgment but its Executor is %r, expected 'none'"
                        % (identifier, executor),
                    )
        if ages:
            self.oldest_age = max(ages)

    def check_inbox(self, rel_path, lines):
        section = find_section(lines, "## Candidate Inbox")
        if section is None:
            self.add(rel_path, "the '## Candidate Inbox' section is missing")
            return
        start, end = section
        # The fenced lines are blanked: a template block carries field names
        # but no `### L-<digits>` heading, so it is neither an entry nor a
        # field of one.
        section_lines = strip_fenced(lines[start:end])
        headings = []
        for offset, line in enumerate(section_lines):
            match = re.match(r"^###\s+(L-\d+)\s*(.*)$", line)
            if match:
                headings.append((offset, match.group(1), match.group(2).strip()))
        if not headings:
            self.add(rel_path, "Candidate Inbox: no '### L-<digits> <title>' entry is present")
            return
        inbox = 0
        seen_ids = set()
        for position, (offset, entry_id, title) in enumerate(headings):
            stop = headings[position + 1][0] if position + 1 < len(headings) else len(section_lines)
            block = section_lines[offset + 1 : stop]
            if entry_id in seen_ids:
                self.add(rel_path, "Candidate Inbox: duplicate entry ID %s" % (entry_id,))
            seen_ids.add(entry_id)
            if not title:
                self.add(rel_path, "Candidate Inbox: entry %s has no title" % (entry_id,))
            fields = parse_entry_fields(block)
            self.check_inbox_entry(rel_path, entry_id, fields, inbox)
            status = fields.get("Status", "").strip()
            if status == "inbox":
                inbox += 1
        self.inbox_count = inbox
        if inbox > INBOX_CAP:
            self.add(
                rel_path,
                "Candidate Inbox: %d entries have Status: inbox, over the cap of %d"
                % (inbox, INBOX_CAP),
            )

    def check_inbox_entry(self, rel_path, entry_id, fields, inbox):
        prefix = "Candidate Inbox: entry %s" % (entry_id,)
        for name in ("Seen", "Status", "Class", "Date", "LastSeen", "Context", "Next use"):
            if not fields.get(name, "").strip():
                self.add(rel_path, "%s is missing the %s field" % (prefix, name))
        observation = fields.get("Observation", "").strip() or fields.get("Lesson", "").strip()
        if not observation:
            self.add(rel_path, "%s is missing the Observation / Lesson field" % (prefix,))

        status = fields.get("Status", "").strip()
        if status and status not in INBOX_STATUSES:
            self.add(
                rel_path,
                "%s has Status %r, expected one of %s" % (prefix, status, "/".join(INBOX_STATUSES)),
            )
        klass = fields.get("Class", "").strip()
        if klass and klass not in INBOX_CLASSES:
            self.add(
                rel_path,
                "%s has Class %r, expected one of %s" % (prefix, klass, "/".join(INBOX_CLASSES)),
            )
        if klass == "one-off" and status == "inbox":
            self.add(
                rel_path,
                "%s is a one-off lesson left in the inbox; archive it instead" % (prefix,),
            )
        if klass == "executable":
            if fields.get("Why not executable", "").strip():
                self.add(
                    rel_path,
                    "%s is executable and must not carry a 'Why not executable:' field" % (prefix,),
                )
            executor = fields.get("Executor", "").strip()
            tokens = path_tokens(executor)
            if not executor or not tokens:
                self.add(rel_path, "%s is executable but names no Executor path" % (prefix,))
            else:
                self.check_paths_exist(rel_path, "%s Executor" % (prefix,), tokens)
        if klass == "judgment":
            if not fields.get("Why not executable", "").strip():
                self.add(
                    rel_path,
                    "%s is a judgment and must carry a 'Why not executable:' field" % (prefix,),
                )
            if fields.get("Executor", "").strip():
                self.add(
                    rel_path,
                    "%s is a judgment and must not carry an Executor field" % (prefix,),
                )

        entry_date = iso_date(fields.get("Date", "").strip())
        last_seen = iso_date(fields.get("LastSeen", "").strip())
        if fields.get("Date", "").strip() and entry_date is None:
            self.add(
                rel_path,
                "%s has the non-ISO Date %r" % (prefix, fields.get("Date", "").strip()),
            )
        if fields.get("LastSeen", "").strip() and last_seen is None:
            self.add(
                rel_path,
                "%s has the non-ISO LastSeen %r" % (prefix, fields.get("LastSeen", "").strip()),
            )
        if entry_date is not None and last_seen is not None:
            if entry_date > last_seen:
                self.add(
                    rel_path,
                    "%s has Date %s later than LastSeen %s"
                    % (prefix, fields.get("Date", "").strip(), fields.get("LastSeen", "").strip()),
                )
            if last_seen > self.today:
                self.add(
                    rel_path,
                    "%s has LastSeen %s, later than today"
                    % (prefix, fields.get("LastSeen", "").strip()),
                )
            if last_seen > entry_date:
                reconfirmed = fields.get("Reconfirmed", "").strip()
                tokens = path_tokens(reconfirmed)
                if not reconfirmed or not tokens:
                    self.add(
                        rel_path,
                        "%s has LastSeen later than Date and needs a Reconfirmed path" % (prefix,),
                    )
                else:
                    self.check_paths_exist(
                        rel_path, "%s Reconfirmed" % (prefix,), tokens
                    )
            if klass == "judgment":
                age = (self.today - last_seen).days
                if age > INBOX_LIFETIME_DAYS:
                    self.add(
                        rel_path,
                        "%s is a judgment last seen %d days ago, over the %d day lifetime"
                        % (prefix, age, INBOX_LIFETIME_DAYS),
                    )

        context = fields.get("Context", "").strip()
        why = fields.get("Why not executable", "").strip()
        next_use = fields.get("Next use", "").strip()
        budgets = (
            ("Context", context, CONTEXT_CAP),
            ("Observation", observation, OBSERVATION_CAP),
            ("Next use", next_use, NEXT_USE_CAP),
            ("Why not executable", why, WHY_CAP),
        )
        for name, value, cap in budgets:
            if len(value) > cap:
                self.add(
                    rel_path,
                    "%s has a %s field of %d characters, over the budget of %d"
                    % (prefix, name, len(value), cap),
                )
        # The total budget counts EVERY field value of the entry, not only the
        # budgeted ones: the four caps above sum to exactly the total, so a
        # total counted over them alone could never fire.
        total = sum(len(value.strip()) for value in fields.values())
        if total > ENTRY_TOTAL_CAP:
            self.add(
                rel_path,
                "%s has %d characters across all its fields, over the budget of %d"
                % (prefix, total, ENTRY_TOTAL_CAP),
            )

    # -- 3: the rules table ---------------------------------------------

    def check_rules_table(self, rel_path, lines):
        heading_index = find_heading(lines, "### Rules \u2194 executors")
        if heading_index is None:
            self.add(rel_path, "the '### Rules \u2194 executors' table is missing")
            return set()
        header, rows = parse_table(lines, heading_index)
        if header is None:
            self.add(rel_path, "the '### Rules \u2194 executors' section has no table")
            return set()
        if header != RULES_HEADER:
            self.add(
                rel_path,
                "the rules header is %r, expected %r" % (header, RULES_HEADER),
            )
            return set()
        self.rule_count = len(rows)
        if self.rule_count > RULE_ROW_CAP:
            self.add(
                rel_path,
                "the rules table has %d rows, over the cap of %d" % (self.rule_count, RULE_ROW_CAP),
            )
        names = set()
        for number, (line, cells) in enumerate(rows, 1):
            malformed = len(cells) != 4
            if malformed:
                self.add(
                    rel_path,
                    "rules row %d has %d cells, expected 4" % (number, len(cells)),
                )
            # The first cell of a row names a rule, even when the row is
            # malformed: a skipped row would drop its rule from the active set
            # and make the baseline lock misattribute it.
            rule = cells[0].strip() if cells else ""
            if rule:
                if rule in names:
                    self.add(rel_path, "the rules table repeats the rule %r" % (rule,))
                names.add(rule)
            if malformed:
                continue
            executor, evidence, status = cells[1:]
            lowered = status.strip().lower()
            if not (lowered.startswith("enforced") or lowered.startswith("partial") or lowered.startswith("prose-only")):
                self.add(
                    rel_path,
                    "the rule %r has Status %r, expected it to start with enforced, partial or prose-only"
                    % (rule, status),
                )
                continue
            if not lowered.startswith("enforced"):
                continue
            self.enforced_count += 1
            tokens = path_tokens(executor)
            if not executor.strip() or not tokens:
                self.add(
                    rel_path,
                    "the enforced rule %r has an Executor that names no path" % (rule,),
                )
            else:
                self.check_paths_exist(rel_path, "the enforced rule %r Executor" % (rule,), tokens)
            if rule in GRANDFATHERED:
                continue
            if "red proof" not in evidence:
                self.add(
                    rel_path,
                    "the enforced rule %r must carry the literal token 'red proof' in its Evidence"
                    % (rule,),
                )
                continue
            proof_paths = path_tokens(evidence)
            if not proof_paths:
                self.add(
                    rel_path,
                    "the enforced rule %r must carry an existing path in its Evidence" % (rule,),
                )
                continue
            self.check_paths_exist(rel_path, "the enforced rule %r Evidence" % (rule,), proof_paths)
        return names

    # -- 4: loop/LESSONS-RETIRED.md --------------------------------------

    def check_retired(self, active_rule_names):
        rel_path = "loop/LESSONS-RETIRED.md"
        text = self.read(rel_path)
        if text is None:
            self.add(rel_path, "missing or unreadable")
            return set()
        lines = text.splitlines()
        archive_headings = self.archive_headings()
        self.check_retired_table(
            rel_path,
            lines,
            "### Retired lessons",
            RETIRED_LESSONS_HEADER,
            "Lesson",
            is_rules=False,
            archive_headings=archive_headings,
        )
        retired_rule_names = self.check_retired_table(
            rel_path,
            lines,
            "### Retired rules",
            RETIRED_RULES_HEADER,
            "Rule",
            is_rules=True,
        )
        for name in sorted(retired_rule_names & active_rule_names):
            self.add(
                rel_path,
                "the retired rule %r is still in the active rules table" % (name,),
            )
        return retired_rule_names

    def archive_headings(self):
        """The `### ` headings of loop/LESSONS-ARCHIVE.md, stripped."""
        text = self.read("loop/LESSONS-ARCHIVE.md")
        if text is None:
            return set()
        return set(
            line.strip()[4:].strip()
            for line in text.splitlines()
            if line.startswith("### ")
        )

    def check_retired_table(
        self, rel_path, lines, heading, expected_header, first_column, is_rules, archive_headings=None
    ):
        heading_index = find_heading(lines, heading)
        if heading_index is None:
            self.add(rel_path, "the %r section is missing" % (heading,))
            return set()
        header, rows = parse_table(lines, heading_index)
        if header is None:
            self.add(rel_path, "the %r section has no table" % (heading,))
            return set()
        if header != expected_header:
            self.add(
                rel_path,
                "the %s header is %r, expected %r" % (heading, header, expected_header),
            )
            return set()
        names = set()
        for number, (line, cells) in enumerate(rows, 1):
            if len(cells) != 5:
                self.add(
                    rel_path,
                    "%s row %d has %d cells, expected 5" % (heading, number, len(cells)),
                )
                continue
            name, second, reason, evidence, retired_date = cells
            if not name:
                self.add(rel_path, "%s row %d has an empty %s" % (heading, number, first_column))
                continue
            if name in names:
                self.add(rel_path, "%s repeats the name %r" % (heading, name))
            names.add(name)
            if not reason.strip():
                self.add(rel_path, "%s row %r has no Reason" % (heading, name))
            evidence_paths = path_tokens(evidence)
            if not evidence_paths:
                self.add(rel_path, "%s row %r has no evidence path" % (heading, name))
            else:
                self.check_paths_exist(rel_path, "%s row %r Evidence" % (heading, name), evidence_paths)
            parsed = iso_date(retired_date.strip())
            if parsed is None:
                self.add(rel_path, "%s row %r has the non-ISO Date %r" % (heading, name, retired_date))
            elif parsed > self.today:
                self.add(
                    rel_path,
                    "%s row %r has the Date %s, later than today" % (heading, name, retired_date),
                )
            if not is_rules:
                if iso_date(second.strip()) is None:
                    self.add(
                        rel_path,
                        "%s row %r has the non-ISO Last seen %r" % (heading, name, second),
                    )
                if "non-core" not in reason.lower():
                    self.add(
                        rel_path,
                        "%s row %r has a Reason that does not name the DECIDED-1 criterion 'non-core'"
                        % (heading, name),
                    )
                if name not in (archive_headings or set()):
                    self.add(
                        rel_path,
                        "%s row %r has no archived original under a '### <lesson>' heading in loop/LESSONS-ARCHIVE.md"
                        % (heading, name),
                    )
            if is_rules:
                original = second.strip()
                if not original:
                    self.add(rel_path, "%s row %r has no Original executor" % (heading, name))
                elif original != "none":
                    tokens = path_tokens(original)
                    if not tokens:
                        self.add(
                            rel_path,
                            "%s row %r has an Original executor that names no path" % (heading, name),
                        )
                    else:
                        self.check_paths_exist(
                            rel_path, "%s row %r Original executor" % (heading, name), tokens
                        )
        if heading == "### Retired lessons":
            self.retired_lesson_count = len(rows)
        else:
            self.retired_rule_count = len(rows)
        return names

    # -- 5: loop/LESSONS-RULES.lock --------------------------------------

    def check_baseline(self, active_rule_names, retired_rule_names):
        rel_path = "loop/LESSONS-RULES.lock"
        path = self.root / rel_path
        if not path.is_file():
            self.add(rel_path, "the baseline lock file is missing")
            return
        text = self.read(rel_path)
        if text is None:
            return
        names = []
        for line in text.splitlines():
            name = line.strip()
            if not name or name.startswith("#"):
                continue
            names.append(name)
        seen = set()
        for name in names:
            if name in seen:
                self.add(rel_path, "the baseline repeats the rule %r" % (name,))
            seen.add(name)
            if name not in active_rule_names and name not in retired_rule_names:
                self.add(
                    rel_path,
                    "the baseline rule %r is in neither the active rules table nor the retired rules"
                    % (name,),
                )
        for name in sorted(active_rule_names - seen):
            self.add(rel_path, "the active rule %r is missing from the baseline" % (name,))
        for name in sorted(retired_rule_names - seen):
            self.add(rel_path, "the retired rule %r is missing from the baseline" % (name,))

    # -- 6: loop/LESSONS-ARCHIVE.md --------------------------------------

    def check_archive(self):
        rel_path = "loop/LESSONS-ARCHIVE.md"
        path = self.root / rel_path
        if not path.is_file():
            return
        text = self.read(rel_path)
        if text is None:
            return
        for number, line in enumerate(text.splitlines(), 1):
            for token in backtick_path_tokens(line):
                if not self.exists(token):
                    self.add(
                        rel_path,
                        "line %d points at the missing path %s" % (number, token),
                    )

    # -- 7: loop/CURRENT.md ----------------------------------------------

    def check_current(self):
        rel_path = "loop/CURRENT.md"
        text = self.read(rel_path)
        if text is None:
            self.add(rel_path, "missing or unreadable")
            return
        lines = text.splitlines()
        values, value_lines, key_lines = parse_current_fields(lines)
        self.current_unit = values.get("current_unit", "").strip() or None
        self.verifier_anchor = values.get("verifier_anchor", "").strip() or None

        for name in CURRENT_REQUIRED_FIELDS:
            if name not in values:
                self.add(rel_path, "the required field %s is missing" % (name,))

        status = values.get("status", "").strip().lower().replace("_", "-")
        if status and status not in STATUS_ALLOW_LIST:
            self.add(
                rel_path,
                "status %r is outside the allow-list (%s)" % (status, "/".join(STATUS_ALLOW_LIST)),
            )

        for name in ("contract", "verifier", "evidence_location"):
            raw = values.get(name, "").strip()
            if not raw:
                continue
            tokens = path_tokens(raw)
            if not tokens:
                self.add(rel_path, "%s names no path: %r" % (name, raw))
                continue
            self.check_paths_exist(rel_path, name, tokens)
        contract = values.get("contract", "").strip()
        if contract.endswith("tasks.md"):
            self.add(rel_path, "contract must not be a tasks.md file: %r" % (contract,))

        fingerprint = values.get("review_fingerprint", "").strip()
        if fingerprint and not FINGERPRINT_RE.match(fingerprint):
            self.add(rel_path, "review_fingerprint is not 64 hex characters: %r" % (fingerprint,))

        base = values.get("base", "").strip()
        if base and BASE_SHA_RE.match(base):
            self.check_base_resolves(rel_path, base)

        for name, budget in FIELD_BYTE_BUDGETS.items():
            used = self.measure_field(key_lines.get(name, ""), value_lines.get(name, []))
            if used > budget:
                self.add(
                    rel_path,
                    "the %s field is %d B, over the budget of %d B" % (name, used, budget),
                )
        for name, continuation in value_lines.items():
            if name in FIELD_BYTE_BUDGETS:
                continue
            used = self.measure_field(key_lines.get(name, ""), continuation)
            if used > DEFAULT_FIELD_BYTE_BUDGET:
                self.add(
                    rel_path,
                    "the %s field is %d B, over the budget of %d B"
                    % (name, used, DEFAULT_FIELD_BYTE_BUDGET),
                )

        comments = 0
        for line in lines:
            if line.startswith("#"):
                comments += len(line.encode("utf-8"))
        if comments > COMMENT_BYTE_BUDGET:
            self.add(
                rel_path,
                "the comment lines total %d B, over the budget of %d B"
                % (comments, COMMENT_BYTE_BUDGET),
            )

    def measure_field(self, key_line, continuation_lines):
        """UTF-8 bytes of a whole field: its key line plus its continuation lines."""
        total = len(key_line.encode("utf-8")) if key_line else 0
        for line in continuation_lines:
            total += len(line.rstrip("\n").encode("utf-8"))
        return total

    def check_base_resolves(self, rel_path, base):
        process = git_run(self.root, ["rev-parse", "--verify", base + "^{commit}"])
        if process is None:
            return
        if process.returncode == 0:
            return
        if "not a git repository" in (process.stderr or "").lower():
            return
        self.add(rel_path, "base %s does not resolve to a commit" % (base,))

    # -- 8: loop/STATE.md ------------------------------------------------

    def check_state(self):
        rel_path = "loop/STATE.md"
        path = self.root / rel_path
        if not path.is_file():
            self.add(rel_path, "missing or unreadable")
            return
        try:
            raw = path.read_bytes()
        except OSError as exc:
            self.add(rel_path, "cannot be read (%s)" % (exc,))
            return
        text = raw.decode("utf-8", "replace")
        if len(raw) > STATE_BYTE_CAP:
            self.add(
                rel_path,
                "the file is %d B, over the budget of %d B" % (len(raw), STATE_BYTE_CAP),
            )
        if self.current_unit:
            if self.current_unit not in text:
                self.add(
                    rel_path,
                    "does not name the current unit %r" % (self.current_unit,),
                )
        else:
            self.add(rel_path, "the current unit is unknown, so the unit name cannot be checked")
        found = False
        for line in text.splitlines():
            stripped = line.strip()
            if stripped.startswith("- **Next bounded action:**") or stripped.startswith(
                "Next bounded action:"
            ):
                found = True
                break
        if not found:
            self.add(rel_path, "has no 'Next bounded action:' line")

    # -- 9: loop/TODO.md -------------------------------------------------

    def check_todo(self):
        rel_path = "loop/TODO.md"
        text = self.read(rel_path)
        if text is None:
            self.add(rel_path, "missing or unreadable")
            return
        rows = []
        for line in text.splitlines():
            if not line.startswith("| "):
                continue
            cells = split_cells(line)
            if is_separator(cells):
                continue
            rows.append((line, cells))
        if rows:
            rows = rows[1:]
        self.todo_rows = len(rows)
        if self.todo_rows > TODO_ROW_CAP:
            self.add(
                rel_path,
                "the table has %d rows, over the cap of %d" % (self.todo_rows, TODO_ROW_CAP),
            )
        for number, (line, cells) in enumerate(rows, 1):
            for marker in TODO_CLOSED_MARKERS:
                if marker in line:
                    self.add(
                        rel_path,
                        "row %d carries the closed marker %r" % (number, marker),
                    )
            for cell in cells:
                if len(cell) > TODO_CELL_CAP:
                    self.add(
                        rel_path,
                        "row %d has a cell of %d characters, over the budget of %d"
                        % (number, len(cell), TODO_CELL_CAP),
                    )

    # -- 10: loop/VERIFIERS.md -------------------------------------------

    def check_verifiers(self):
        rel_path = "loop/VERIFIERS.md"
        text = self.read(rel_path)
        if text is None:
            self.add(rel_path, "missing or unreadable")
            return
        lines = text.splitlines()
        allowed = set(["Global gates", "product-reentry"])
        if self.verifier_anchor:
            allowed.add(self.verifier_anchor)
        for line in lines:
            if not line.startswith("## "):
                continue
            title = line[3:].strip()
            if title not in allowed:
                self.add(
                    rel_path,
                    "the section %r is outside the allow-list (%s)"
                    % (title, ", ".join(sorted(allowed))),
                )
        unresolved = set()
        unresolved_commands = []
        for line in lines:
            stripped = line.strip()
            if not stripped.startswith("|"):
                continue
            cells = split_cells(stripped)
            if len(cells) < 3:
                continue
            command = cells[2]
            tokens = command.split()
            first = tokens[0].strip("`'\"") if tokens else ""
            if first == "rtk":
                self.add(
                    rel_path,
                    "a row runs the command %r, whose first token is 'rtk'" % (command,),
                )
                continue
            if cells[0] != "ACTIVE":
                continue
            if not tokens:
                self.add(rel_path, "an ACTIVE row has an empty command")
                continue
            if first in SHELL_BUILTINS:
                continue
            if shutil.which(first):
                continue
            if (self.root / first).exists():
                continue
            unresolved.add(first)
            if command not in unresolved_commands:
                unresolved_commands.append(command)
        self.unresolved_tokens = sorted(unresolved)
        # Report-only by default: a shell without the project's toolchain
        # would otherwise fail the gate on rows that are fine elsewhere.
        if self.require_resolvable:
            for command in unresolved_commands:
                self.add(
                    rel_path,
                    "an ACTIVE row's command %r cannot be resolved on this shell"
                    % (command,),
                )

    # -- 11: the growth report -------------------------------------------

    def growth_report(self, base):
        process = git_run(
            self.root,
            ["diff", "--numstat", base, "--", "loop/README.md", "AGENTS.md"],
        )
        if process is None or process.returncode != 0:
            print("growth: no numstat is available for base %s (skipped)" % (base,))
            return None
        total_added = 0
        total_deleted = 0
        positive = []
        for line in process.stdout.splitlines():
            parts = line.split("\t")
            if len(parts) < 3:
                continue
            added = int(parts[0]) if parts[0].isdigit() else 0
            deleted = int(parts[1]) if parts[1].isdigit() else 0
            path = "\t".join(parts[2:])
            total_added += added
            total_deleted += deleted
            print("growth: %s +%d -%d net %+d" % (path, added, deleted, added - deleted))
            if added - deleted > 0:
                positive.append((path, added, deleted))
        net = total_added - total_deleted
        print("growth: total +%d -%d net %+d" % (total_added, total_deleted, net))
        return (net, positive)

    # -- the whole run ---------------------------------------------------

    def run(self):
        active_rule_names = set()
        text = self.read("loop/LESSONS.md")
        if text is None:
            self.add("loop/LESSONS.md", "missing or unreadable")
        else:
            lines = text.splitlines()
            self.check_active_lessons("loop/LESSONS.md", lines)
            self.check_inbox("loop/LESSONS.md", lines)
            active_rule_names = self.check_rules_table("loop/LESSONS.md", lines)
        retired_rule_names = self.check_retired(active_rule_names)
        self.check_baseline(active_rule_names, retired_rule_names)
        self.check_archive()
        self.check_current()
        self.check_state()
        self.check_todo()
        self.check_verifiers()

    def summary(self):
        tokens = ", ".join(self.unresolved_tokens) if self.unresolved_tokens else "none"
        return (
            "loop check passed: active %d/%d blocks (%d B / %d, oldest last-seen %d days), "
            "inbox %d/%d, rules %d/%d (%d enforced), retired lessons %d, retired rules %d, "
            "todo %d/%d, unresolved verifier tokens: %s"
            % (
                self.active_blocks,
                ACTIVE_BLOCK_CAP,
                self.active_bytes,
                ACTIVE_BYTE_BUDGET,
                self.oldest_age,
                self.inbox_count,
                INBOX_CAP,
                self.rule_count,
                RULE_ROW_CAP,
                self.enforced_count,
                self.retired_lesson_count,
                self.retired_rule_count,
                self.todo_rows,
                TODO_ROW_CAP,
                tokens,
            )
        )


def parse_args(argv=None):
    parser = argparse.ArgumentParser(
        prog="loop/check-loop.py",
        description="Static checker for the Loop harness's record files (read-only).",
    )
    parser.add_argument(
        "--root",
        default=str(Path(__file__).resolve().parent.parent),
        help="the repository root (default: the parent directory of this script)",
    )
    parser.add_argument("--today", default=date.today().isoformat(), help="the frozen clock, ISO date")
    parser.add_argument("--growth-base", default=None, help="git base SHA for the growth report")
    parser.add_argument(
        "--require-nonpositive-growth",
        action="store_true",
        help="fail when the growth report's total net growth is positive",
    )
    parser.add_argument(
        "--require-resolvable",
        action="store_true",
        help="fail when an ACTIVE verifier row's command cannot be resolved on this shell",
    )
    return parser.parse_args(argv)


def main(argv=None):
    args = parse_args(argv)
    try:
        today = date.fromisoformat(args.today)
    except ValueError:
        print("usage error: --today is not an ISO date: %s" % (args.today,), file=sys.stderr)
        return 2
    root = Path(args.root).expanduser()
    if not root.is_dir():
        print("usage error: --root is not a directory: %s" % (root,), file=sys.stderr)
        return 2

    checker = LoopCheck(root, today, require_resolvable=args.require_resolvable)
    try:
        checker.run()
    except Exception as exc:  # never crash: an internal problem is a violation
        checker.add("loop/check-loop.py", "internal error while checking the records: %r" % (exc,))

    if args.growth_base:
        try:
            growth = checker.growth_report(args.growth_base)
        except Exception as exc:
            growth = None
            print("growth: the report failed: %r" % (exc,))
        if args.require_nonpositive_growth and growth is not None:
            net, positive = growth
            if net > 0:
                if positive:
                    path, added, deleted = positive[0]
                else:
                    path, added, deleted = "loop/README.md", 0, 0
                checker.add(
                    path,
                    "the growth against base %s is net %+d lines (added %d, deleted %d); "
                    "the gate requires non-positive growth" % (args.growth_base, net, added, deleted),
                )

    if checker.violations:
        for violation in checker.violations:
            print(violation, file=sys.stderr)
        return 1
    print(checker.summary())
    return 0


if __name__ == "__main__":
    sys.exit(main())
````

`loop/hooks/pretool.sh`:

````text
#!/usr/bin/env bash
# The fixture's stand-in for the hook surface.
exit 0
````

`scripts/demo.sh`:

````text
#!/usr/bin/env bash
# The fixture's stand-in executor.
exit 0
````

`specs/demo/spec.md`:

````markdown
# Demo contract

The fixture's behaviour contract.
````

`specs/demo/tasks.md`:

````markdown
# Demo evidence

The fixture's evidence location.
````

`web/e2e/fixtures.ts`:

````text
// The fixture's stand-in for the e2e surface.
export const fixture = true;
````

### GREEN run

Command (working directory = the fixture root):

```
python3 loop/check-loop.py --root . --today 2026-12-12
```

Exit code: **0**

stdout:

```
loop check passed: active 2/12 blocks (609 B / 22000, oldest last-seen 11 days), inbox 2/15, rules 3/20 (2 enforced), retired lessons 1, retired rules 1, todo 1/25, unresolved verifier tokens: none
```

stderr: empty.

The fixture resolves every command it names, so the `unresolved verifier tokens` list is `none`.
The red cases that need an unresolvable command add one on top of this tree.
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
| 02 | Active section over the byte budget | 22000 B of prose added to the section | 1 | `loop/LESSONS.md: Active Lessons: the section body is 22611 B, over the budget of 22000 B` |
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
| 16 | Archive pointer to a missing path | `docs/demo.md` → `docs/missing.md` | 1 | `loop/LESSONS-ARCHIVE.md: line 5 points at the missing path docs/missing.md` |
| 17 | CURRENT `status` outside the allow-list | `status: contracted` → `status: draft` | 1 | `loop/CURRENT.md: status 'draft' is outside the allow-list (contracted/active/implementing/closed-loop/repairing)` |
| 18 | CURRENT `goal_gate` over 1200 bytes | 1300 B of indented value lines under `goal_gate` | 1 | `loop/CURRENT.md: the goal_gate field is 1335 B, over the budget of 1200 B` |
| 19 | CURRENT comment block over 600 bytes | a 714 B column-0 `#` comment block | 1 | `loop/CURRENT.md: the comment lines total 714 B, over the budget of 600 B` |
| 20 | STATE not naming the current unit | `001.1` → `001.2` | 1 | `loop/STATE.md: does not name the current unit '001.1'` |
| 21 | TODO row containing `RESOLVED` | third cell → `RESOLVED by the fixture gate` | 1 | `loop/TODO.md: row 1 carries the closed marker 'RESOLVED'` |
| 22 | TODO cell over 400 characters | second cell → 401 chars | 1 | `loop/TODO.md: row 1 has a cell of 401 characters, over the budget of 400` |
| 23 | VERIFIERS section outside the allow-list | `## demo-verifier` → `## demo-verifier-old` | 1 | `loop/VERIFIERS.md: the section 'demo-verifier-old' is outside the allow-list (Global gates, demo-verifier, product-reentry)` |
| 24 | VERIFIERS `ACTIVE` row whose command starts with `rtk` | command → `` `rtk run demo` `` | 1 | `loop/VERIFIERS.md: an ACTIVE row runs the command '`rtk run demo`', whose first token is 'rtk'` |
| 25 | `--require-nonpositive-growth` against a base with net growth | 4 lines added to `AGENTS.md`, 2 to `loop/README.md` | 1 | `AGENTS.md: the growth against base 3fce7b0fd94dcfaf6796a6fbea95836700141100 is net +6 lines (added 4, deleted 0); the gate requires non-positive growth` |

Each case printed EXACTLY ONE violation line (the table shows that line) and
exited 1. No case produced a traceback.

**Re-measured on 2026-12-13 against the byte-reproducible fixture above**
(`specs/loop-harness-refactor/harness/build.py`): all 25 cases were re-run from scratch on the new fixture and each
printed exactly ONE violation line and exited 1, the same as before. The measured lines differ from
the ones recorded in the first version of this table in three places, and the table carries the new
measurements: case 02 (22611 B, the new fixture is smaller), case 16 (line 5, the new archive has more
lines) and case 18 (1335 B over the budget of 1200 B — the whole-field measurement of Addendum 1,
which the old table still carried in its pre-measurement wording). The case 25 base sha changes on every
run because the fixture's git repository is created fresh; the message's shape does not.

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
text = text.replace("non-core: the cap moved into the checker. | `docs/demo.md` |",
                    "non-core: the cap moved into the checker. | none |")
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

## Addendum 3 — the checker changed again (2026-12-13): the seven disclosed limitations are fixed

The checker is now md5 `e3081392d4dec2f985473eee165334ba`. It changed in six places, and every change
has an individual red proof in `specs/loop-harness-refactor/red-proofs-fixes.md`:

| Change | Red proof |
|---|---|
| the inbox TOTAL budget counts every field of the entry, so it can fire alone | `red-proofs-fixes.md` §1 |
| a malformed rules row keeps its rule name in the active set | `red-proofs-fixes.md` §2 |
| an escaped pipe `\|` is a literal character inside a table cell | `red-proofs-fixes.md` §3 |
| the new `--require-resolvable` flag turns an unresolvable ACTIVE command into a violation (report-only by default) | `red-proofs-fixes.md` §4 |
| `checker`, `reviewer` and `review_fingerprint` are no longer REQUIRED fields of `loop/CURRENT.md` | the reconciled `loop/CURRENT.md` clears all three at every unit transition, so the field is validated when present and not demanded when absent |
| the table parser's cell count and the rules-table cell count | the sweep's cases C11, C46, C57 |

**What changed in the counts.** The AST census of `self.add(...)` call sites now yields **94 distinct
templates from 100 call sites** (it was 93 from 99): the new `--require-resolvable` message is a new
template, and the malformed-rules-row branch registers the rule name before it reports the cell count.
The sweep's measured coverage line is:

```
coverage: 94 templates, 94 proved, 0 unproved
```

**The fixture.** The fixture quoted above is NEW: the old one was given as md5s for 8 of its 16 files
and no longer satisfied the required-field rules, so it could not be rebuilt byte for byte. It is
written by `specs/loop-harness-refactor/harness/build.py` and every file is quoted verbatim with its md5. Its green run is
recorded above; the 25 red cases were re-measured on it.

**The run against the pre-refactor tree is unchanged.** The same command as Addendum 1's, on the new
checker, still exits 1 with **61 stderr lines** and no traceback — the record in
`specs/loop-harness-refactor/red-proofs-sweep.md` §6 still holds.

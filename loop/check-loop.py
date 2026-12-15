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
                  when given, run `git diff --numstat <sha>` over the process
                  documents and print the growth report.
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
* A fenced block in a section opens with ```` ```text ```` or ```` ```text A-NN ````
  and ends at the next ```` ``` ````. The blocks are counted over the whole
  section, so prose and the index table may sit before, between or after them.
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
  escaped pipe (`\\|`) is a literal character inside a cell, not a separator.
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
INBOX_CAP = 8
INBOX_LIFETIME_DAYS = 90
RULE_ROW_CAP = 20
TODO_ROW_CAP = 20
TODO_CELL_CAP = 300
CONTEXT_CAP = 200
OBSERVATION_CAP = 800
NEXT_USE_CAP = 200
WHY_CAP = 300
ENTRY_TOTAL_CAP = 1500
COMMENT_BYTE_BUDGET = 200
DEFAULT_FIELD_BYTE_BUDGET = 400

# 2026-12-15 (loop-align): the always-read surface has a budget independent of the per-file caps.
ALWAYS_READ_FILES = ("AGENTS.md", "loop/README.md", "loop/CURRENT.md")
ALWAYS_READ_BYTE_BUDGET = 6000

# A process change may not make the flow docs grow. Deleted role files count in the net.
GROWTH_PATHS = (
    "AGENTS.md",
    "loop/README.md",
    "loop/FLOW.md",
    "loop/VERIFICATION.md",
    "loop/spec-flow.md",
    "loop/agents/builder.md",
    "loop/agents/checker.md",
    "loop/agents/reviewer.md",
)

FIELD_BYTE_BUDGETS = {
    "goal_gate": 800,
    "next": 800,
    "frozen_scope": 800,
    "success_predicate": 300,
    "state": 200,
}

# 2026-12-15 (loop-align): hard caps keep the read and write surfaces from growing back. Role files
# moved into FLOW/VERIFICATION; the always-read docs are also limited by ALWAYS_READ_BYTE_BUDGET;
# the context pack has its own 1000 B default.
DOC_BYTE_BUDGETS = {
    "AGENTS.md": 2200,
    "loop/README.md": 2400,
    "loop/FLOW.md": 9500,
    "loop/VERIFICATION.md": 9000,
    "loop/CURRENT.md": 2600,
    "loop/VERIFIERS.md": 3500,
    "loop/TODO.md": 6000,
    "loop/context-pack.sh": 7500,
}
README_LINE_CAP = 40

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
    """The fenced ```text blocks of a section, with an optional ID label."""
    blocks = []
    index = 0
    total = len(lines)
    while index < total:
        opener = lines[index].rstrip()
        if opener == "```text" or opener.startswith("```text "):
            label = opener[len("```text"):].strip() or None
            cursor = index + 1
            content = []
            closed = False
            while cursor < total:
                if lines[cursor].rstrip() == "```":
                    closed = True
                    break
                content.append(lines[cursor])
                cursor += 1
            blocks.append({"content": content, "closed": closed, "label": label})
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
        self.always_read_bytes = 0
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
        row_ids = []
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
            row_ids.append(identifier)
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
        block_labels = [block["label"] for block in blocks]
        if any(label is None for label in block_labels):
            missing = [str(number) for number, label in enumerate(block_labels, 1) if label is None]
            self.add(
                rel_path,
                "Active Lessons: fenced block(s) %s have no ID label" % (", ".join(missing)),
            )
        if block_labels != row_ids:
            self.add(
                rel_path,
                "Active Lessons: fenced block labels do not match the index IDs in order",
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
            # 2026-12-14 (hygiene/loop-slim): an enforced rule no longer has to carry a red-proof
            # path. That requirement is what produced the 200 KB red-proof surface; an enforced rule
            # must now name an EXECUTOR that exists, and the gate runs it.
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
            ["diff", "--numstat", base, "--"] + list(GROWTH_PATHS),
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
        untracked = git_run(
            self.root,
            ["ls-files", "--others", "--exclude-standard", "--"] + list(GROWTH_PATHS),
        )
        if untracked is not None and untracked.returncode == 0:
            for path in untracked.stdout.splitlines():
                full = self.root / path
                if not full.is_file():
                    continue
                try:
                    added = len(full.read_text(encoding="utf-8").splitlines())
                except (OSError, UnicodeDecodeError):
                    print("growth: %s cannot be read; counted as 0" % (path,))
                    continue
                total_added += added
                print("growth: %s +%d -0 net %+d" % (path, added, added))
                if added > 0:
                    positive.append((path, added, 0))
        net = total_added - total_deleted
        print("growth: total +%d -%d net %+d" % (total_added, total_deleted, net))
        return (net, positive)

    # -- the whole run ---------------------------------------------------

    def check_doc_budgets(self):
        always_read_bytes = 0
        for rel_path, budget in sorted(DOC_BYTE_BUDGETS.items()):
            path = self.root / rel_path
            if not path.is_file():
                # 2026-12-14: a capped file that is GONE is a violation. Skipping it silently would
                # make the cap unenforced: delete the file and the gate stays green.
                self.add(rel_path, "the capped file is missing")
                continue
            try:
                raw = path.read_bytes()
            except OSError as exc:
                self.add(rel_path, "cannot be read (%s)" % (exc,))
                continue
            if len(raw) > budget:
                self.add(
                    rel_path,
                    "the file is %d B, over the budget of %d B" % (len(raw), budget),
                )
            if rel_path == "loop/README.md":
                lines = raw.decode("utf-8", "replace").splitlines()
                if len(lines) > README_LINE_CAP:
                    self.add(
                        rel_path,
                        "the file has %d lines, over the cap of %d" % (len(lines), README_LINE_CAP),
                    )
            if rel_path in ALWAYS_READ_FILES:
                always_read_bytes += len(raw)
        self.always_read_bytes = always_read_bytes
        if always_read_bytes > ALWAYS_READ_BYTE_BUDGET:
            self.add(
                ", ".join(ALWAYS_READ_FILES),
                "the always-read surface is %d B, over the budget of %d B"
                % (always_read_bytes, ALWAYS_READ_BYTE_BUDGET),
            )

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
        self.check_todo()
        self.check_verifiers()
        self.check_doc_budgets()

    def summary(self):
        tokens = ", ".join(self.unresolved_tokens) if self.unresolved_tokens else "none"
        return (
            "loop check passed: active %d/%d blocks (%d B / %d, oldest last-seen %d days), "
            "inbox %d/%d, rules %d/%d (%d enforced), retired lessons %d, retired rules %d, "
            "todo %d/%d, always-read %d/%d B, unresolved verifier tokens: %s"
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
                self.always_read_bytes,
                ALWAYS_READ_BYTE_BUDGET,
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

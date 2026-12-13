#!/usr/bin/env python3
"""Red-proof sweep for loop/check-loop.py.

Builds a copy of the real tree OUTSIDE the repository, runs the checker on a
green control, then runs one case per violation-message template.  Each case
applies ONE mutation to the copy, runs the checker and records the exit code
and every violation line it printed.

Nothing inside the repository is written to.

Usage:  python3 sweep.py [--only C01,C02] [--json OUT]
"""
import argparse
import ast
import inspect
import json
import os
import re
import shutil
import subprocess
import sys

REPO = os.environ.get("LOOP_HARNESS_REPO", "/Users/vincento/work/develop/schedule-workbench-loop-refactor")
TODAY = "2026-12-12"
SWEEP_SCRATCH = os.environ.get("LOOP_SWEEP_SCRATCH", "/tmp/loop-sweep")
WORK = os.path.join(SWEEP_SCRATCH, "work")
CHECKER_REL = "loop/check-loop.py"

# --------------------------------------------------------------------------
# census
# --------------------------------------------------------------------------


def census(checker_path):
    """Every distinct violation-message template of a `self.add(rel, msg)` site."""
    with open(checker_path, encoding="utf-8") as fh:
        tree = ast.parse(fh.read(), filename=checker_path)

    def literals(node):
        if isinstance(node, ast.BinOp) and isinstance(node.op, ast.Mod):
            return literals(node.left)
        if isinstance(node, ast.Constant) and isinstance(node.value, str):
            return [node.value]
        if isinstance(node, ast.JoinedStr):
            return [v.value for v in node.values
                    if isinstance(v, ast.Constant) and isinstance(v.value, str)]
        return []

    seen = {}
    order = []
    for node in sorted(ast.walk(tree), key=lambda n: (getattr(n, "lineno", 0), getattr(n, "col_offset", 0))):
        if not isinstance(node, ast.Call):
            continue
        func = node.func
        if not (isinstance(func, ast.Attribute) and func.attr == "add"):
            continue
        if not (isinstance(func.value, ast.Name) and func.value.id == "self"):
            continue
        if len(node.args) < 2:
            continue
        template = "".join(literals(node.args[1]))
        if template not in seen:
            seen[template] = {"template": template, "lines": []}
            order.append(template)
        seen[template]["lines"].append(node.lineno)
    out = [seen[t] for t in order]
    out.sort(key=lambda t: t["lines"][0])
    return out


def template_regex(template):
    """`%s` / `%d` / `%r` become `.+?`; everything else is escaped."""
    parts = re.split(r"(%[sdr])", template)
    out = []
    for part in parts:
        if part in ("%s", "%d", "%r"):
            out.append(".+?")
        else:
            out.append(re.escape(part))
    return re.compile("^" + "".join(out) + "$")


# --------------------------------------------------------------------------
# mutation helpers
# --------------------------------------------------------------------------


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


def lines_of(tree, path):
    return read(tree, path).splitlines()


def replace_line(tree, path, index, new_line):
    lines = lines_of(tree, path)
    lines[index] = new_line
    write(tree, path, "\n".join(lines) + "\n")


def delete_line(tree, path, index):
    lines = lines_of(tree, path)
    del lines[index]
    write(tree, path, "\n".join(lines) + "\n")


def find_line(tree, path, predicate):
    for index, line in enumerate(lines_of(tree, path)):
        if predicate(line):
            return index
    raise AssertionError("no line matched in %s" % path)


# --------------------------------------------------------------------------
# fixtures
# --------------------------------------------------------------------------

INDEX_HEADER = "| ID | Topic | Class | Last seen | Executor |"
RULES_HEADER = "| Rule | Executor | Evidence | Status |"
RETIRED_LESSONS_HEADER = "| Lesson | Last seen | Reason | Evidence | Date |"

A05 = "| A-05 | e2e clock, ports and PIDs | judgment | 2026-12-12 | none |"
A12 = "| A-12 | \"Nothing changed\" pins see change | judgment | 2026-11-14 | none |"

L003_HEADING = "### L-003 boundingBox() on a possibly-absent element auto-waits to the test timeout"
L003_OBS = (
    "- Observation: `page.locator(...).boundingBox()` on a possibly-absent element AUTO-WAITS to the "
    "test timeout — `.catch(() => null)` does not short-circuit the wait. Count the instances first, "
    "then measure. Evidence: 011.2 Reviewer's probe (a missing handle's box waited out the timeout "
    "instead of returning null)."
)
L003_CONTEXT = (
    "- Context: 011.2's Reviewer's probe: a missing handle's box waited out the timeout instead of "
    "returning null"
)
L003_NEXT_USE = "- Next use: any probe that measures a possibly-absent element"
L003_WHY = "- Why not executable: the auto-wait is Playwright's runtime behaviour; a static check cannot see it"
L003_DATE = "- Date: 2026-10-23"
L003_LASTSEEN = "- LastSeen: 2026-10-23"
L003_STATUS = "- Status: inbox"
L003_CLASS = "- Class: judgment"

RETIRED_ROW1 = (
    "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 | non-core: the root "
    "`vitest.config.ts` carries the include/exclude; 139 days without a recurrence or a confirmation | "
    "`loop/LESSONS-ARCHIVE.md`, `vitest.config.ts` | 2026-12-12 |"
)

RULE_STRUCT = (
    "| Lessons structure, budgets and lifetime | `loop/check-loop.py` | red proof: "
    "`specs/loop-harness-refactor/red-proofs.md` | enforced |"
)

INBOX_ENTRY = """### L-%03d Sweep fixture %03d

- Seen: 1 (2026-12-12)
- Status: inbox
- Class: judgment
- Date: 2026-12-12
- LastSeen: 2026-12-12
- Context: sweep fixture %03d
- Observation: sweep fixture %03d
- Evidence: `loop/LESSONS.md`
- Source roles: sweep.
- Why not executable: a sweep fixture, not executable
- Next use: sweep fixture %03d
- Promotion candidate: none

"""


def m_lessons_index_header(tree):
    sub(tree, "loop/LESSONS.md", INDEX_HEADER, "| ID | Topic | Class | Seen | Executor |")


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



def active_body_bytes(tree):
    lines = lines_of(tree, "loop/LESSONS.md")
    start = lines.index("## Active Lessons")
    end = len(lines)
    for index in range(start + 1, len(lines)):
        if lines[index].startswith("## "):
            end = index
            break
    return len("\n".join(lines[start:end]).encode("utf-8"))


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
    sub(tree, "loop/CURRENT.md", "base: 4ea11d1", "base: " + sha)
    return sha


# --------------------------------------------------------------------------
# cases
# --------------------------------------------------------------------------


def cases():
    out = []

    def case(cid, targets, desc, mutate, setup=None, command=None, extra=()):
        try:
            source = inspect.getsource(mutate).strip()
        except (OSError, TypeError):
            source = "?"
        out.append({
            "id": cid, "targets": targets, "desc": desc, "source": source,
            "mutate": mutate, "setup": setup, "command": command, "extra": tuple(extra),
        })

    # -- 1 -------------------------------------------------------------
    def c01(t):
        with open(os.path.join(t, "loop/TODO.md"), "ab") as fh:
            fh.write(b"\n\xff\xfe not utf-8 \xc3\x28\n")
    case("C01", [1], "loop/TODO.md gets invalid UTF-8 bytes", c01)

    case("C02", [2], "CURRENT.md contract points at a path that does not exist",
         lambda t: sub(t, "loop/CURRENT.md", "contract: specs/013-board-view/spec.md",
                       "contract: specs/999-board-view/spec.md"))

    case("C03", [3], "the '## Active Lessons' heading is renamed",
         lambda t: sub(t, "loop/LESSONS.md", "## Active Lessons", "## Active lesson"))

    def c04(t):
        insert_before_heading(t, "loop/LESSONS.md", "## Candidate Inbox",
               "Filler paragraph added by the red-proof sweep to push the Active Lessons section "
               "body over its 22000 B budget so that the checker's byte-budget violation fires.\n")
    case("C04", [4], "the Active Lessons section body grows past 22000 B", c04)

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
    case("C05", [5], "a 13th Active lesson block (+ its index row) is added", c05)

    def c06(t):
        lines = lines_of(t, "loop/LESSONS.md")
        inbox = lines.index("## Candidate Inbox")
        opens = [i for i in range(inbox) if lines[i].rstrip() == "```text"]
        last = opens[-1]
        closer = next(i for i in range(last + 1, inbox) if lines[i].rstrip() == "```")
        del lines[closer]
        write(t, "loop/LESSONS.md", "\n".join(lines) + "\n")
    case("C06", [6], "the last Active fenced block loses its closing fence", c06)

    case("C07", [7], "the '### Active index' heading is renamed",
         lambda t: sub(t, "loop/LESSONS.md", "### Active index", "### Active Index"))

    def c08(t):
        lines = lines_of(t, "loop/LESSONS.md")
        head = lines.index("### Active index")
        end = head + 1
        while end < len(lines) and not lines[end].startswith("```text"):
            end += 1
        del lines[head + 1:end]
        write(t, "loop/LESSONS.md", "\n".join(lines) + "\n")
    case("C08", [8], "the Active index table is deleted", c08)

    case("C09", [9], "the Active index header is changed",
         lambda t: m_lessons_index_header(t))

    case("C10", [10], "one Active index row is deleted",
         lambda t: sub(t, "loop/LESSONS.md", A12 + "\n", ""))

    case("C11", [11], "an Active index row is given 4 cells",
         lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 | e2e clock, ports and PIDs | judgment | 2026-12-12 |"))

    case("C12", [12], "an Active index row carries a malformed ID",
         lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A5 | e2e clock, ports and PIDs | judgment | 2026-12-12 | none |"))

    case("C13", [13], "two Active index rows share an ID",
         lambda t: sub(t, "loop/LESSONS.md", A12,
                       "| A-11 | \"Nothing changed\" pins see change | judgment | 2026-11-14 | none |"))

    case("C14", [14], "an Active index row has an empty Topic",
         lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 |  | judgment | 2026-12-12 | none |"))

    case("C15", [15], "an Active index row has an unknown Class",
         lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 | e2e clock, ports and PIDs | judgement | 2026-12-12 | none |"))

    case("C16", [16], "an Active index row has a non-ISO Last seen",
         lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 | e2e clock, ports and PIDs | judgment | 2026-12-12 | none |".replace(
                           "2026-12-12 | none", "2026-13-40 | none")))

    case("C17", [17], "an Active index row is seen later than today",
         lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 | e2e clock, ports and PIDs | judgment | 2026-12-13 | none |"))

    case("C18", [18], "an executable Active index row names no Executor path",
         lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 | e2e clock, ports and PIDs | executable | 2026-12-12 | none |"))

    case("C19", [19], "a judgment Active index row names an Executor other than 'none'",
         lambda t: sub(t, "loop/LESSONS.md", A05,
                       "| A-05 | e2e clock, ports and PIDs | judgment | 2026-12-12 | `loop/check-loop.py` |"))

    case("C20", [20], "the '## Candidate Inbox' heading is renamed",
         lambda t: sub(t, "loop/LESSONS.md", "## Candidate Inbox", "## Candidate Inboxes"))

    def c21(t):
        for old, new in (("### L-002 dnd-kit", "### Entry-002 dnd-kit"),
                         (L003_HEADING, "### Entry-003 boundingBox() on a possibly-absent element "
                                       "auto-waits to the test timeout")):
            sub(t, "loop/LESSONS.md", old, new)
    case("C21", [21], "every inbox entry heading is renamed away from '### L-<digits>'", c21)

    case("C22", [22], "two inbox entries share an ID",
         lambda t: sub(t, "loop/LESSONS.md", L003_HEADING,
                       "### L-002 boundingBox() on a possibly-absent element auto-waits to the test timeout"))

    case("C23", [23], "an inbox entry has no title",
         lambda t: sub(t, "loop/LESSONS.md", L003_HEADING, "### L-003"))

    def c24(t):
        block = ""
        for n in range(4, 18):
            block += INBOX_ENTRY % (n, n, n, n, n)
        sub(t, "loop/LESSONS.md", "## Convergence discipline", block + "## Convergence discipline")
    case("C24", [24], "14 extra inbox entries are added (16 > the cap of 15)", c24)

    case("C25", [25], "an inbox entry is missing its 'Next use' field",
         lambda t: sub(t, "loop/LESSONS.md", L003_NEXT_USE + "\n", ""))

    case("C26", [26], "an inbox entry is missing its Observation field",
         lambda t: sub(t, "loop/LESSONS.md", L003_OBS + "\n", ""))

    case("C27", [27], "an inbox entry has an unknown Status",
         lambda t: edit_field(t, "L-003", "Status", "- Status: pending"))

    case("C28", [28], "an inbox entry has an unknown Class",
         lambda t: edit_field(t, "L-003", "Class", "- Class: rules"))

    case("C29", [29], "a one-off lesson is left in the inbox",
         lambda t: edit_field(t, "L-003", "Class", "- Class: one-off"))

    case("C30", [30], "an executable inbox entry carries a 'Why not executable:' field",
         lambda t: (edit_field(t, "L-003", "Class", "- Class: executable"),
                    add_field(t, "L-003", "Executor", "- Executor: `loop/check-loop.py`",
                              "Why not executable")))

    case("C31", [31], "an executable inbox entry names no Executor path",
         lambda t: (edit_field(t, "L-003", "Class", "- Class: executable"),
                    remove_field(t, "L-003", "Why not executable")))

    case("C32", [32], "a judgment inbox entry carries no 'Why not executable:' field",
         lambda t: remove_field(t, "L-003", "Why not executable"))

    case("C33", [33], "a judgment inbox entry carries an Executor field",
         lambda t: add_field(t, "L-003", "Executor", "- Executor: `loop/check-loop.py`",
                             "Why not executable"))

    case("C34", [34], "an inbox entry has a non-ISO Date",
         lambda t: edit_field(t, "L-003", "Date", "- Date: 2026-13-45"))

    case("C35", [35], "an inbox entry has a non-ISO LastSeen",
         lambda t: edit_field(t, "L-003", "LastSeen", "- LastSeen: 2026-13-45"))

    case("C36", [36], "an inbox entry's Date is later than its LastSeen",
         lambda t: edit_field(t, "L-003", "Date", "- Date: 2026-12-12"))

    case("C37", [37], "an inbox entry's LastSeen is later than today (with a Reconfirmed path)",
         lambda t: (edit_field(t, "L-003", "LastSeen", "- LastSeen: 2026-12-13"),
                    add_field(t, "L-003", "Reconfirmed", "- Reconfirmed: `loop/check-loop.py`",
                              "Why not executable")))

    case("C38", [38], "an inbox entry's LastSeen is later than its Date but has no Reconfirmed path",
         lambda t: edit_field(t, "L-003", "LastSeen", "- LastSeen: 2026-12-12"))

    case("C39", [39], "a judgment inbox entry is older than the 90 day lifetime",
         lambda t: (edit_field(t, "L-003", "Date", "- Date: 2026-08-01"),
                    edit_field(t, "L-003", "LastSeen", "- LastSeen: 2026-08-01")))

    def c40(t):
        edit_field(t, "L-003", "Context", "- Context: " + ("x" * 250))
    case("C40", [40], "an inbox entry's Context field is over its 200 character budget", c40)

    def c41(t):
        # Every budgeted field stays UNDER its own cap; the entry's total over
        # all its fields is what exceeds the 1500 character budget.
        edit_field(t, "L-003", "Context", "- Context: " + ("c" * 200))
        edit_field(t, "L-003", "Observation", "- Observation: " + ("o" * 800))
        edit_field(t, "L-003", "Next use", "- Next use: " + ("n" * 200))
        edit_field(t, "L-003", "Why not executable", "- Why not executable: " + ("w" * 300))
    case("C41", [41], "an inbox entry's total field budget is over 1500 characters", c41)

    case("C42", [42], "the '### Rules ↔ executors' heading is renamed",
         lambda t: sub(t, "loop/LESSONS.md", "### Rules ↔ executors", "### Rules and executors"))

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
    case("C43", [43], "the rules table is deleted", c43)

    case("C44", [44], "the rules table header is changed",
         lambda t: sub(t, "loop/LESSONS.md", RULES_HEADER, "| Rule | Executor | Evidence |"))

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
    case("C45", [45], "5 prose-only rules are added (21 rows > the cap of 20)", c45)

    case("C46", [46], "a rules row has 3 cells",
         lambda t: sub(t, "loop/LESSONS.md",
                       "| Kill processes only by port-verified PID | `loop/VERIFIERS.md` | "
                       "the Global gates section carries it; nothing enforces it | partial |",
                       "| Kill processes only by port-verified PID | `loop/VERIFIERS.md` | partial |"))

    case("C47", [47], "a rules row is duplicated",
         lambda t: sub(t, "loop/LESSONS.md", "| All other judgment rules | none | — | prose-only |",
                       "| All other judgment rules | none | — | prose-only |\n"
                       "| All other judgment rules | none | — | prose-only |"))

    case("C48", [48], "a rules row has an unknown Status",
         lambda t: sub(t, "loop/LESSONS.md", RULE_STRUCT,
                       "| Lessons structure, budgets and lifetime | `loop/check-loop.py` | red proof: "
                       "`specs/loop-harness-refactor/red-proofs.md` | active |"))

    case("C49", [49], "an enforced rule names no Executor path",
         lambda t: sub(t, "loop/LESSONS.md", RULE_STRUCT,
                       "| Lessons structure, budgets and lifetime | none | red proof: "
                       "`specs/loop-harness-refactor/red-proofs.md` | enforced |"))

    case("C50", [50], "an enforced rule's Evidence carries no 'red proof' token",
         lambda t: sub(t, "loop/LESSONS.md", RULE_STRUCT,
                       "| Lessons structure, budgets and lifetime | `loop/check-loop.py` | the structural "
                       "check is the executor | enforced |"))

    case("C51", [51], "an enforced rule's Evidence carries no path",
         lambda t: sub(t, "loop/LESSONS.md", RULE_STRUCT,
                       "| Lessons structure, budgets and lifetime | `loop/check-loop.py` | red proof recorded "
                       "in prose only | enforced |"))

    case("C52", [52], "loop/LESSONS-RETIRED.md is removed",
         lambda t: os.remove(os.path.join(t, "loop/LESSONS-RETIRED.md")))

    def c53(t):
        sub(t, "loop/LESSONS-RETIRED.md",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|\n"
            "| Lessons structure, budgets and lifetime | none | non-core: superseded by the sweep | "
            "`loop/LESSONS-ARCHIVE.md` | 2026-12-12 |")
    case("C53", [53], "a retired rule is still in the active rules table", c53)

    case("C54", [54], "the '### Retired lessons' heading is renamed",
         lambda t: sub(t, "loop/LESSONS-RETIRED.md", "### Retired lessons", "### Retired lesson"))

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
    case("C55", [55], "the retired lessons table is deleted", c55)

    case("C56", [56], "the retired lessons table header is changed",
         lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_LESSONS_HEADER,
                       "| Lesson | Last seen | Reason | Evidence |"))

    case("C57", [57], "a retired lessons row has 4 cells",
         lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 | "
                       "non-core: superseded | `loop/LESSONS-ARCHIVE.md` |"))

    case("C58", [58], "a retired lessons row has an empty Lesson cell",
         lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "|  | 2026-07-26 | non-core: the root `vitest.config.ts` carries the "
                       "include/exclude; 139 days without a recurrence or a confirmation | "
                       "`loop/LESSONS-ARCHIVE.md`, `vitest.config.ts` | 2026-12-12 |"))

    case("C59", [59], "a retired lesson name is repeated",
         lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1, RETIRED_ROW1 + "\n" + RETIRED_ROW1))

    case("C60", [60], "a retired lessons row has no Reason",
         lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 |  | "
                       "`loop/LESSONS-ARCHIVE.md`, `vitest.config.ts` | 2026-12-12 |"))

    case("C61", [61], "a retired lessons row has no evidence path",
         lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 | "
                       "non-core: the root `vitest.config.ts` carries the include/exclude; 139 days "
                       "without a recurrence or a confirmation |  | 2026-12-12 |"))

    case("C62", [62], "a retired lessons row has a non-ISO Date",
         lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 | "
                       "non-core: the root `vitest.config.ts` carries the include/exclude; 139 days "
                       "without a recurrence or a confirmation | `loop/LESSONS-ARCHIVE.md`, "
                       "`vitest.config.ts` | 2026-13-01 |"))

    case("C63", [63], "a retired lessons row is dated later than today",
         lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 | "
                       "non-core: the root `vitest.config.ts` carries the include/exclude; 139 days "
                       "without a recurrence or a confirmation | `loop/LESSONS-ARCHIVE.md`, "
                       "`vitest.config.ts` | 2026-12-13 |"))

    case("C64", [64], "a retired lessons row has a non-ISO Last seen",
         lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-13-01 | "
                       "non-core: the root `vitest.config.ts` carries the include/exclude; 139 days "
                       "without a recurrence or a confirmation | `loop/LESSONS-ARCHIVE.md`, "
                       "`vitest.config.ts` | 2026-12-12 |"))

    case("C65", [65], "a retired lesson's Reason does not name 'non-core'",
         lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest include/exclude when adding tests outside tests/ | 2026-07-26 | "
                       "core: still needed | `loop/LESSONS-ARCHIVE.md`, `vitest.config.ts` | 2026-12-12 |"))

    case("C66", [66], "a retired lesson has no archived original",
         lambda t: sub(t, "loop/LESSONS-RETIRED.md", RETIRED_ROW1,
                       "| Root Vitest sweep fixture | 2026-07-26 | non-core: the root "
                       "`vitest.config.ts` carries the include/exclude; 139 days without a recurrence "
                       "or a confirmation | `loop/LESSONS-ARCHIVE.md`, `vitest.config.ts` | 2026-12-12 |"))

    def c67(t):
        sub(t, "loop/LESSONS-RETIRED.md",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|\n"
            "| Sweep fixture retired rule A |  | non-core: superseded by the sweep | "
            "`loop/LESSONS-ARCHIVE.md` | 2026-12-12 |")
        append(t, "loop/LESSONS-RULES.lock", "Sweep fixture retired rule A\n")
    case("C67", [67], "a retired rule row has no Original executor", c67)

    def c68(t):
        sub(t, "loop/LESSONS-RETIRED.md",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|\n"
            "| Sweep fixture retired rule B | manual | non-core: superseded by the sweep | "
            "`loop/LESSONS-ARCHIVE.md` | 2026-12-12 |")
        append(t, "loop/LESSONS-RULES.lock", "Sweep fixture retired rule B\n")
    case("C68", [68], "a retired rule's Original executor names no path", c68)

    case("C69", [69], "loop/LESSONS-RULES.lock is removed",
         lambda t: os.remove(os.path.join(t, "loop/LESSONS-RULES.lock")))

    case("C70", [70], "the baseline lock repeats a rule",
         lambda t: append(t, "loop/LESSONS-RULES.lock", "All other judgment rules\n"))

    case("C71", [71], "the baseline lock names a rule that exists nowhere",
         lambda t: append(t, "loop/LESSONS-RULES.lock", "Sweep fixture unknown rule\n"))

    case("C72", [72], "an active rule is missing from the baseline lock",
         lambda t: sub(t, "loop/LESSONS-RULES.lock",
                       "Lessons structure, budgets and lifetime\n",
                       "Lessons structure, budgets and lifetime (renamed)\n"))

    def c73(t):
        sub(t, "loop/LESSONS-RETIRED.md",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|",
            "| Rule | Original executor | Reason | Evidence | Date |\n|---|---|---|---|---|\n"
            "| Sweep fixture retired rule C | none | non-core: superseded by the sweep | "
            "`loop/LESSONS-ARCHIVE.md` | 2026-12-12 |")
    case("C73", [73], "a retired rule is missing from the baseline lock", c73)

    case("C74", [74], "the archive points at a path that does not exist",
         lambda t: append(t, "loop/LESSONS-ARCHIVE.md",
                          "\nSweep fixture pointer to `loop/NO-SUCH-FILE.md`.\n"))

    case("C75", [75], "CURRENT.md is missing a required field",
         lambda t: sub(t, "loop/CURRENT.md", "readiness_level: L1\n", ""))

    case("C76", [76], "CURRENT.md's status is outside the allow-list",
         lambda t: sub(t, "loop/CURRENT.md", "status: repairing", "status: in-progress"))

    case("C77", [77], "CURRENT.md's contract names no path",
         lambda t: sub(t, "loop/CURRENT.md", "contract: specs/013-board-view/spec.md",
                       "contract: none"))

    case("C78", [78], "CURRENT.md's contract is a tasks.md file",
         lambda t: sub(t, "loop/CURRENT.md", "contract: specs/013-board-view/spec.md",
                       "contract: specs/013-board-view/tasks.md"))

    case("C79", [79], "CURRENT.md's review_fingerprint is not 64 hex characters",
         lambda t: sub(t, "loop/CURRENT.md", "status: repairing\n",
                       "status: repairing\nreview_fingerprint: deadbeef\n"))

    case("C80", [80], "CURRENT.md's state field is over its 200 B budget",
         lambda t: sub(t, "loop/CURRENT.md", "state: UNIT_013_1_CLOSING",
                       "state: UNIT_013_1_CLOSING " + ("s" * 250)))

    case("C81", [81], "CURRENT.md's comment lines total over 600 B",
         lambda t: append(t, "loop/CURRENT.md",
                          "\n# Sweep fixture comment " + ("c" * 120) + "\n"))

    def c82(t):
        sha = setup_git_fixture(t)
        sub(t, "loop/CURRENT.md", "base: " + sha, "base: deadbee")
    case("C82", [82], "CURRENT.md's base does not resolve to a commit", c82)

    case("C83", [83], "loop/STATE.md is not readable",
         lambda t: os.chmod(os.path.join(t, "loop/STATE.md"), 0o000))

    case("C84", [84], "loop/STATE.md is over its 3000 B budget",
         lambda t: append(t, "loop/STATE.md", "\n" + ("s" * 120) + "\n"))

    case("C85", [85], "loop/STATE.md no longer names the current unit",
         lambda t: sub_all(t, "loop/STATE.md", "013.1", "013.9"))

    case("C86", [86], "CURRENT.md's current_unit is empty",
         lambda t: sub(t, "loop/CURRENT.md", "current_unit: 013.1\n", "current_unit:\n"))

    case("C87", [87], "loop/STATE.md has no 'Next bounded action:' line",
         lambda t: sub_all(t, "loop/STATE.md", "Next bounded action", "Next bounded step"))

    case("C88", [88], "loop/TODO.md carries 26 rows (cap is 25)",
         lambda t: append(t, "loop/TODO.md",
                          "\n| Sweep fixture capability | a sweep fixture | Not started |\n"))

    case("C89", [89], "a TODO row carries a closed marker",
         lambda t: sub(t, "loop/TODO.md",
                       "| Host Hook registration | Current Codex, Claude Code, or OpenCode configuration "
                       "verified without overwriting existing settings | Not registered by template copy |",
                       "| Host Hook registration | Current Codex, Claude Code, or OpenCode configuration "
                       "verified without overwriting existing settings | Not registered by template copy "
                       "— RESOLVED |"))

    case("C90", [90], "a TODO row has a cell over 400 characters",
         lambda t: sub(t, "loop/TODO.md",
                       "| Host Hook registration | Current Codex, Claude Code, or OpenCode configuration "
                       "verified without overwriting existing settings | Not registered by template copy |",
                       "| Host Hook registration | Current Codex, Claude Code, or OpenCode configuration "
                       "verified without overwriting existing settings | " + ("x" * 420) + " |"))

    case("C91", [91], "VERIFIERS.md carries a section outside the allow-list",
         lambda t: append(t, "loop/VERIFIERS.md", "\n## Sweep fixture section\n"))

    case("C92", [92], "a VERIFIERS.md row runs a command whose first token is 'rtk'",
         lambda t: sub(t, "loop/VERIFIERS.md",
                       "| ACTIVE | 002 baseline PNGs stay byte-identical | "
                       "`git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |",
                       "| ACTIVE | 002 baseline PNGs stay byte-identical | "
                       "`git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |\n"
                       "| ACTIVE | sweep fixture rtk row | `rtk run check` |"))

    case("C93", [93], "an ACTIVE VERIFIERS.md row has an empty command",
         lambda t: sub(t, "loop/VERIFIERS.md",
                       "| ACTIVE | 002 baseline PNGs stay byte-identical | "
                       "`git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |",
                       "| ACTIVE | 002 baseline PNGs stay byte-identical | "
                       "`git diff --exit-code -- specs/002-interaction-prototype/screenshots/` |\n"
                       "| ACTIVE | sweep fixture empty command |  |"))

    case("C94", [94], "--require-resolvable turns an unresolvable ACTIVE command into a violation",
         lambda t: sub(t, "loop/VERIFIERS.md",
                       "| ACTIVE | truth layer | `openspec validate --specs` |",
                       "| ACTIVE | truth layer | `openspec validate --specs` |\n"
                       "| ACTIVE | sweep fixture unresolvable command | `sweep-missing-tool --flag` |"),
         extra=("--require-resolvable",))

    return out


# --------------------------------------------------------------------------
# runner
# --------------------------------------------------------------------------


def run_checker(tree, extra=()):
    process = subprocess.run(
        [sys.executable, os.path.join(tree, CHECKER_REL), "--root", tree, "--today", TODAY]
        + list(extra),
        stdout=subprocess.PIPE, stderr=subprocess.PIPE, universal_newlines=True,
    )
    return process.returncode, process.stdout, process.stderr


def build_base():
    if os.path.isdir(WORK):
        shutil.rmtree(WORK)
    base = os.path.join(WORK, "base")
    os.makedirs(base)
    subprocess.run(
        ["rsync", "-a", "--exclude", ".git", REPO + "/", base + "/"], check=True
    )
    # The branch worktree's reconciled loop/CURRENT.md points at the MAIN line's
    # unit directory (specs/013-board-view/), which exists in the main worktree
    # and in the merged tree but not here.  Copy it into the scratch copy so the
    # green control is a green tree; the copy itself is the measurement.
    unit = os.path.join(base, "specs", "013-board-view")
    if not os.path.isdir(unit):
        source = os.path.join(os.environ.get("LOOP_HARNESS_MAIN", "/Users/vincento/work/develop/schedule-workbench"), "specs/013-board-view")
        if os.path.isdir(source):
            subprocess.run(["cp", "-R", source, os.path.join(base, "specs")], check=True)
    return base


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", default="")
    parser.add_argument("--json", default="")
    parser.add_argument("--md", action="store_true", help="print the case table as markdown")
    args = parser.parse_args()

    base = build_base()
    templates = census(os.path.join(base, CHECKER_REL))
    regexes = [template_regex(t["template"]) for t in templates]
    literal_len = [len(re.sub(r"%[sdr]", "", t["template"])) for t in templates]

    code, stdout, stderr = run_checker(base)
    control = {"exit": code, "stdout": stdout, "stderr": stderr}
    print("GREEN CONTROL  exit=%d  stdout=%s" % (code, stdout.strip()))
    if stderr.strip():
        print("GREEN CONTROL stderr:\n" + stderr)
    if code != 0:
        print("!! green control failed; aborting", file=sys.stderr)
        return 2

    only = set(x for x in args.only.split(",") if x)
    results = []
    for spec in cases():
        if only and spec["id"] not in only:
            continue
        tree = os.path.join(WORK, "case_" + spec["id"])
        if os.path.isdir(tree):
            shutil.rmtree(tree)
        subprocess.run(["rsync", "-a", "--delete", base + "/", tree + "/"], check=True)
        error = ""
        try:
            if spec["setup"]:
                spec["setup"](tree)
            spec["mutate"](tree)
        except Exception as exc:  # a broken mutation is a harness bug, not evidence
            error = "%s: %s" % (type(exc).__name__, exc)
        if error:
            results.append({"id": spec["id"], "desc": spec["desc"], "error": error,
                            "targets": spec["targets"], "exit": None, "violations": []})
            print("%-5s ERROR %s" % (spec["id"], error))
            continue
        code, stdout, stderr = run_checker(tree, spec.get("extra", ()))
        violations = [line for line in stderr.splitlines() if line.strip()]
        matched = []
        for line in violations:
            message = line.split(": ", 1)[1] if ": " in line else line
            hits = [index for index, regex in enumerate(regexes, 1) if regex.match(message)]
            if hits:
                # most specific = the template with the most literal (non-placeholder) text
                matched.append(max(hits, key=lambda i: literal_len[i - 1]))
        results.append({
            "id": spec["id"], "desc": spec["desc"], "targets": spec["targets"],
            "source": spec["source"], "exit": code, "stdout": stdout,
            "violations": violations, "matched": matched,
        })
        print("%-5s exit=%d  matched=%s" % (spec["id"], code, sorted(set(matched))))

    proved = set()
    for result in results:
        proved.update(result.get("matched", []))
    unproved = [index for index in range(1, len(templates) + 1) if index not in proved]
    print("\ncoverage: %d templates, %d proved, %d unproved" %
          (len(templates), len(proved), len(unproved)))
    for index in unproved:
        print("  UNPROVED %3d  L%s  %s" % (index, ",".join(map(str, templates[index - 1]["lines"])),
                                           templates[index - 1]["template"]))

    if args.md:
        def code(text):
            if "`" in text:
                return "`` " + text + " ``"
            return "`" + text + "`"

        print("\n| case | template proved | mutation (one line) | exit | violation line(s) printed |")
        print("|---|---|---|---|---|")
        for result in results:
            if result.get("error"):
                print("| %s | %s | ERROR | %s |" % (result["id"], result["desc"], result["error"]))
                continue
            template = templates[result["targets"][0] - 1]["template"]
            pattern = re.compile("^" + "".join(
                ".+?" if part in ("%s", "%d", "%r") else re.escape(part)
                for part in re.split(r"(%[sdr])", template)) + "$")
            own, other = [], []
            for violation in result["violations"]:
                message = violation.split(": ", 1)[1] if ": " in violation else violation
                (own if pattern.match(message) else other).append(violation)
            cell = "<br>".join(code(v.replace("|", "\\|")) for v in own)
            if other:
                cell += "<br>_(+ %d more line(s) — full output in section 3 of the sweep record)_" % len(other)
            print("| %s | %s | %s | %d | %s |" % (
                result["id"], code(template.replace("|", "\\|")), result["desc"],
                result["exit"], cell))

    if args.json:
        with open(args.json, "w", encoding="utf-8") as fh:
            json.dump({"control": control, "results": results,
                       "templates": templates, "proved": sorted(proved),
                       "unproved": unproved}, fh, indent=1, ensure_ascii=False)
    return 0


if __name__ == "__main__":
    sys.exit(main())

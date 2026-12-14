#!/usr/bin/env python3
"""Red proofs for the checks `hygiene/loop-slim` added and removed.

Each case is ONE mutation on a copy of the worktree; the script prints the checker's exit
code and the violation lines it printed, so the record is the measurement itself.

The pre-slim 94-template sweep is NOT re-run here: it belongs to the pre-slim checker and
stays in `specs/loop-harness-refactor/archive/`. What changed is proved here:

  D01-D10  the document size caps, the README line cap and the CURRENT.md file cap
  D11-D15  the caps the first Reviewer found unproved: loop/FLOW.md, the builder and
           checker contracts, a CURRENT.md FIELD cap, and a MISSING capped file
  D16-D21  the thresholds this unit moved: goal_gate, frozen_scope, success_predicate,
           the inbox cap, the CURRENT.md comment budget, and the default field budget
  R01      an enforced rule with no `red proof` token is no longer a violation
  R02      an absent `loop/STATE.md` is no longer a violation
  C01      the control: the unmutated copy is green

Every control runs the PRE-SLIM checker on the same tree, so it proves something only
if the old checker fails there while the new one passes.

Writes only under $LOOP_SLIM_SCRATCH (default /tmp/loop-slim); never inside the repository.
"""
import os
import shutil
import subprocess
import sys

BASE_CHECKER = None  # set from the base commit when a control needs the old checker
REPO = os.environ.get(
    "LOOP_HARNESS_REPO", "/Users/vincento/work/develop/schedule-workbench-loop-slim"
)
MAIN = os.environ.get(
    "LOOP_HARNESS_MAIN", "/Users/vincento/work/develop/schedule-workbench"
)
SCRATCH = os.environ.get("LOOP_SLIM_SCRATCH", "/tmp/loop-slim")
WORK = os.path.join(SCRATCH, "cases")
TODAY = "2026-12-14"


def build(name):
    tree = os.path.join(WORK, name)
    if os.path.isdir(tree):
        shutil.rmtree(tree)
    subprocess.run(
        ["rsync", "-a", "--exclude", ".git", REPO + "/", tree + "/"], check=True
    )
    unit = os.path.join(MAIN, "specs/013-board-view")
    target = os.path.join(tree, "specs/013-board-view")
    if os.path.isdir(unit) and not os.path.isdir(target):
        shutil.copytree(unit, target)
    return tree


def run(tree, checker=None):
    path = checker or os.path.join(tree, "loop/check-loop.py")
    process = subprocess.run(
        [sys.executable, path, "--root", tree, "--today", TODAY],
        stdout=subprocess.PIPE, stderr=subprocess.PIPE, universal_newlines=True,
    )
    return process.returncode, process.stdout, process.stderr


def base_checker(tree):
    """The pre-slim checker, so a REMOVED check can be shown to discriminate."""
    global BASE_CHECKER
    if BASE_CHECKER is None:
        source = subprocess.run(
            ["git", "show", "74ca332:loop/check-loop.py"], cwd=REPO,
            stdout=subprocess.PIPE, check=True,
        ).stdout.decode("utf-8")
        path = os.path.join(tree, "loop/base-check-loop.py")
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(source)
        BASE_CHECKER = path
    return BASE_CHECKER


def pad(tree, rel, extra_bytes):
    path = os.path.join(tree, rel)
    with open(path, "a", encoding="utf-8") as handle:
        handle.write("\n" + "x" * extra_bytes + "\n")


def pad_lines(tree, rel, count):
    path = os.path.join(tree, rel)
    with open(path, "a", encoding="utf-8") as handle:
        for index in range(count):
            handle.write("line %d\n" % index)


def todo_rows(tree, extra):
    path = os.path.join(tree, "loop/TODO.md")
    with open(path, "a", encoding="utf-8") as handle:
        for index in range(extra):
            handle.write("| probe row %d | probe | probe |\n" % index)


def todo_cell(tree):
    """Over-long cell in a DATA row (the header and the separator are skipped)."""
    path = os.path.join(tree, "loop/TODO.md")
    text = open(path, encoding="utf-8").read().splitlines()
    seen = 0
    for index, line in enumerate(text):
        stripped = line.strip()
        if not stripped.startswith("|"):
            continue
        cells = [cell.strip() for cell in stripped.split("|")]
        inner = cells[1:-1]
        if inner and all(set(cell) <= set("-: ") and cell for cell in inner):
            continue  # the separator row
        seen += 1
        if seen == 1:
            continue  # the header row
        cells[1] = " " + ("y" * 301) + " "
        text[index] = "|".join(cells)
        break
    open(path, "w", encoding="utf-8").write("\n".join(text) + "\n")


def drop_red_proof(tree):
    """Remove the `red proof` token from an ENFORCED rule's Evidence cell.

    The first occurrence in the file is prose, so the mutation walks the rules table and edits the
    Evidence cell of the first row whose Status starts with `enforced`.
    """
    path = os.path.join(tree, "loop/LESSONS.md")
    lines = open(path, encoding="utf-8").read().splitlines()
    in_rules = False
    for index, line in enumerate(lines):
        if line.startswith("### Rules"):
            in_rules = True
            continue
        if in_rules and line.startswith("## "):
            break
        if not in_rules or not line.startswith("|"):
            continue
        cells = [cell.strip() for cell in line.strip().split("|")]
        if len(cells) < 6 or cells[1] == "Rule" or set(cells[2]) <= set("-: "):
            continue
        if not cells[4].lower().startswith("enforced"):
            continue
        if "red proof" not in cells[3]:
            continue  # a grandfathered row carries no red-proof requirement
        cells[3] = cells[3].replace("red proof", "a proof")
        lines[index] = "| " + " | ".join(cells[1:-1]) + " |"
        open(path, "w", encoding="utf-8").write("\n".join(lines) + "\n")
        return
    raise SystemExit("no enforced rules row found to mutate")


def restore_state(tree):
    """Put loop/STATE.md back: the removed checks are about its CONTENT, not its absence."""
    source = subprocess.run(
        ["git", "show", "74ca332:loop/STATE.md"], cwd=REPO, stdout=subprocess.PIPE, check=True
    ).stdout
    with open(os.path.join(tree, "loop/STATE.md"), "wb") as fh:
        fh.write(source)


def current_field_over(tree):
    """Make `next` exceed its 800 B field budget."""
    path = os.path.join(tree, "loop/CURRENT.md")
    lines = open(path, encoding="utf-8").read().splitlines()
    for index, line in enumerate(lines):
        if line.startswith("next:"):
            lines[index] = line + " " + ("z" * 200)
            break
    else:
        raise SystemExit("no `next:` field")
    open(path, "w", encoding="utf-8").write("\n".join(lines) + "\n")


def remove_capped(tree):
    os.remove(os.path.join(tree, "loop/FLOW.md"))


def pad_field(tree, key, extra):
    """Grow one `key: value` field in loop/CURRENT.md."""
    path = os.path.join(tree, "loop/CURRENT.md")
    lines = open(path, encoding="utf-8").read().splitlines()
    for index, line in enumerate(lines):
        if line.startswith(key + ":"):
            lines[index] = line + " " + ("q" * extra)
            break
    else:
        raise SystemExit("no %r field" % key)
    open(path, "w", encoding="utf-8").write("\n".join(lines) + "\n")


def inbox_entries(tree, count):
    """Add Candidate Inbox entries, one over the cap."""
    path = os.path.join(tree, "loop/LESSONS.md")
    lines = open(path, encoding="utf-8").read().splitlines()
    start = None
    for index, line in enumerate(lines):
        if line.startswith("## Candidate Inbox"):
            start = index
            break
    if start is None:
        raise SystemExit("no Candidate Inbox")
    end = len(lines)
    for index in range(start + 1, len(lines)):
        if lines[index].startswith("## "):
            end = index
            break
    for number in range(count):
        lines.insert(end, "### L-90%d probe inbox entry" % number)
        lines.insert(end + 1, "- Seen: 1 (2026-12-14)")
        lines.insert(end + 2, "- Status: inbox")
        lines.insert(end + 3, "- Class: judgment")
        lines.insert(end + 4, "- Date: 2026-12-14")
        lines.insert(end + 5, "- LastSeen: 2026-12-14")
        lines.insert(end + 6, "- Context: probe")
        lines.insert(end + 7, "- Observation: probe")
        lines.insert(end + 8, "- Why not executable: probe")
        lines.insert(end + 9, "- Next use: probe")
        lines.insert(end + 10, "- Promotion candidate: Active Lessons")
        lines.insert(end + 11, "")
        end += 12
    open(path, "w", encoding="utf-8").write("\n".join(lines) + "\n")


def pad_comments(tree, extra):
    """Grow loop/CURRENT.md's total comment-line budget."""
    path = os.path.join(tree, "loop/CURRENT.md")
    with open(path, "a", encoding="utf-8") as fh:
        fh.write("\n" + "# " + ("c" * extra) + "\n")


CASES = [
    ("D01", "AGENTS.md over 4500 B", lambda t: pad(t, "AGENTS.md", 300)),
    ("D02", "loop/README.md over 2500 B", lambda t: pad(t, "loop/README.md", 300)),
    ("D03", "loop/README.md over 40 lines", lambda t: pad_lines(t, "loop/README.md", 50)),
    ("D04", "loop/CURRENT.md over 3000 B", lambda t: pad(t, "loop/CURRENT.md", 300)),
    ("D05", "loop/VERIFIERS.md over 4000 B", lambda t: pad(t, "loop/VERIFIERS.md", 300)),
    ("D06", "loop/TODO.md over 6000 B", lambda t: pad(t, "loop/TODO.md", 300)),
    ("D07", "loop/TODO.md over 20 rows", lambda t: todo_rows(t, 3)),
    ("D08", "loop/TODO.md cell over 300 characters", todo_cell),
    ("D09", "loop/agents/reviewer.md over 2700 B", lambda t: pad(t, "loop/agents/reviewer.md", 300)),
    ("D10", "loop/context-pack.sh over 9000 B", lambda t: pad(t, "loop/context-pack.sh", 1200)),
    ("D11", "loop/FLOW.md over 12000 B", lambda t: pad(t, "loop/FLOW.md", 3000)),
    ("D12", "loop/agents/builder.md over 1700 B", lambda t: pad(t, "loop/agents/builder.md", 300)),
    ("D13", "loop/agents/checker.md over 1500 B", lambda t: pad(t, "loop/agents/checker.md", 300)),
    ("D14", "loop/CURRENT.md's `next` field over 800 B", current_field_over),
    ("D15", "a capped file missing", remove_capped),
    ("D16", "loop/CURRENT.md's `goal_gate` field over 800 B", lambda t: pad_field(t, "goal_gate", 500)),
    ("D17", "loop/CURRENT.md's `frozen_scope` field over 800 B", lambda t: pad_field(t, "frozen_scope", 500)),
    ("D18", "loop/CURRENT.md's `success_predicate` field over 300 B", lambda t: pad_field(t, "success_predicate", 300)),
    ("D19", "the Candidate Inbox over 8 entries", lambda t: inbox_entries(t, 7)),
    ("D20", "loop/CURRENT.md's comment lines over 200 B", lambda t: pad_comments(t, 300)),
    ("D21", "a loop/CURRENT.md field over the 400 B default budget", lambda t: pad_field(t, "budget_policy", 500)),
    ("R01", "an enforced rule with no 'red proof' token", drop_red_proof),
    ("R02", "loop/STATE.md absent (the tree as it is)", None),
]


def main():
    os.makedirs(WORK, exist_ok=True)
    wanted = sys.argv[1:]
    for name, label, mutate in [("C01", "control: the unmutated copy", None)] + CASES:
        if wanted and name not in wanted:
            continue
        tree = build("case_" + name)
        if mutate is not None:
            mutate(tree)
        code, stdout, stderr = run(tree)
        print("### %s — %s" % (name, label))
        print("exit: %d" % code)
        for line in stderr.splitlines():
            print("stderr: " + line)
        if not stderr.splitlines():
            print("stdout: " + (stdout.strip() or "(empty)"))
        if name.startswith("R"):
            # A control for a REMOVED check discriminates only if the pre-slim checker fails on the
            # same tree while the new one passes. For R01 the old STATE.md is restored first, so the
            # old checker's ONLY complaint is the red-proof requirement this unit removed.
            if name == "R01":
                restore_state(tree)
            base_code, base_stdout, base_stderr = run(tree, base_checker(tree))
            print("base checker exit: %d" % base_code)
            for line in base_stderr.splitlines():
                print("base stderr: " + line)
            if not base_stderr.splitlines():
                print("base stdout: " + (base_stdout.strip() or "(empty)"))
        print("")
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Every record shape `red-proofs-fixes.md` §5 says was tried against the
exception-handler catch-all (`internal error while checking the records`).

Each shape is ONE mutation on a fresh copy of the branch worktree (plus the main
line's uncommitted `specs/013-board-view/`, so the copy starts green). The
script prints, per shape, the checker's exit code, whether the catch-all's own
line was printed, and the first stderr line — so a reader can see that each
shape produced an ordinary violation and never a traceback.

Writes only under $LOOP_FIXTURE_SCRATCH/shapes (default /tmp/loop-fixture/shapes).
Never writes inside the repository.

Usage:
    python3 shapes.py            # every shape
    python3 shapes.py nul_rules_evidence   # one shape, by name
"""
import os
import re
import shutil
import subprocess
import sys

REPO = os.environ.get(
    "LOOP_HARNESS_REPO", "/Users/vincento/work/develop/schedule-workbench-loop-refactor"
)
MAIN = os.environ.get(
    "LOOP_HARNESS_MAIN", "/Users/vincento/work/develop/schedule-workbench"
)
SCRATCH = os.environ.get("LOOP_FIXTURE_SCRATCH", "/tmp/loop-fixture")
WORK = os.path.join(SCRATCH, "shapes")
TODAY = "2026-12-12"
NUL = "\x00"
CELL_SPLIT_RE = re.compile(r"(?<!\\)\|")
PATH_TOKEN_RE = re.compile(
    r"`((?:loop|specs|openspec|web|packages|tests|src|docs|scripts|artifacts)/[^`\n]*)`"
)


def read(path):
    with open(path, encoding="utf-8") as handle:
        return handle.read()


def write(path, text):
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(text)


def build(name):
    tree = os.path.join(WORK, name)
    if os.path.isdir(tree):
        shutil.rmtree(tree)
    subprocess.run(
        ["rsync", "-a", "--exclude", ".git", REPO + "/", tree + "/"], check=True
    )
    unit = os.path.join(MAIN, "specs/013-board-view")
    if os.path.isdir(unit):
        shutil.copytree(unit, os.path.join(tree, "specs/013-board-view"))
    return tree


def run(tree):
    process = subprocess.run(
        [
            sys.executable,
            os.path.join(tree, "loop/check-loop.py"),
            "--root",
            tree,
            "--today",
            TODAY,
        ],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        universal_newlines=True,
    )
    return process.returncode, process.stdout, process.stderr


def section(lines, heading):
    """Index range of a section: its heading line to the next `## `/`### ` line."""
    start = None
    for index, line in enumerate(lines):
        if line.strip() == heading:
            start = index
            break
    if start is None:
        raise SystemExit("heading not found: %r" % heading)
    end = len(lines)
    for index in range(start + 1, len(lines)):
        if lines[index].startswith("## ") or lines[index].startswith("### "):
            end = index
            break
    return start, end


def first_data_row(path, heading=None, header_line=None, skip_header=True):
    """The first DATA table row (header and separator skipped), as (lines, index, cells).

    `heading` is a `## `/`### ` heading; `header_line` is a table header line, for
    the tables that sit directly under the file's own `# ` title (`loop/TODO.md`).
    """
    lines = read(path).splitlines()
    if heading is not None:
        start, end = section(lines, heading)
    else:
        start = None
        for index, line in enumerate(lines):
            if line.strip() == header_line:
                start = index
                break
        if start is None:
            raise SystemExit("header line not found: %r" % header_line)
        end = len(lines)
        for index in range(start + 1, len(lines)):
            if lines[index].startswith("## ") or lines[index].startswith("### "):
                end = index
                break
    seen_header = False
    for index in range(start + 1, end):
        stripped = lines[index].strip()
        if not stripped.startswith("|"):
            continue
        cells = [cell.strip() for cell in CELL_SPLIT_RE.split(stripped)]
        inner = cells[1:-1]
        if inner and all(set(cell) <= set("-: ") and cell for cell in inner):
            continue  # the separator row
        if skip_header and not seen_header:
            seen_header = True  # the header row itself
            continue
        return lines, index, cells
    raise SystemExit("no data row in %s" % path)


def rebuild(cells, index, value):
    cells = list(cells)
    cells[index] = value
    return "| " + " | ".join(cells[1:-1]) + " |"


def replace_path_token(path, token):
    text = read(path)
    match = PATH_TOKEN_RE.search(text)
    if match is None:
        raise SystemExit("no path token in %s" % path)
    write(path, text[: match.start()] + "`%s`" % token + text[match.end() :])


def replace_field(path, key, value):
    lines = read(path).splitlines()
    for index, line in enumerate(lines):
        if line.startswith(key + ": "):
            lines[index] = key + ": " + value
            write(path, "\n".join(lines) + "\n")
            return
    raise SystemExit("field %r not found in %s" % (key, path))


# --- the shapes ----------------------------------------------------------


def nul_active_index_executor(tree):
    path = os.path.join(tree, "loop/LESSONS.md")
    lines, index, cells = first_data_row(path, "### Active index")
    lines[index] = rebuild(cells, len(cells) - 2, "`loop/%snul`" % NUL)
    write(path, "\n".join(lines) + "\n")


def nul_inbox_executor(tree):
    path = os.path.join(tree, "loop/LESSONS.md")
    lines = read(path).splitlines()
    start, _ = section(lines, "### L-002 dnd-kit's onDragMove receives a one-render-stale `over`")
    lines.insert(start + 1, "- Executor: `loop/%snul`" % NUL)
    write(path, "\n".join(lines) + "\n")


def nul_rules_evidence(tree):
    path = os.path.join(tree, "loop/LESSONS.md")
    lines, index, cells = first_data_row(path, "### Rules ↔ executors")
    lines[index] = rebuild(cells, 3, "`loop/%snul`" % NUL)
    write(path, "\n".join(lines) + "\n")


def nul_retired_evidence(tree):
    path = os.path.join(tree, "loop/LESSONS-RETIRED.md")
    lines, index, cells = first_data_row(path, "### Retired lessons")
    lines[index] = rebuild(cells, 4, "`loop/%snul`" % NUL)
    write(path, "\n".join(lines) + "\n")


def nul_archive_path_token(tree):
    replace_path_token(os.path.join(tree, "loop/LESSONS-ARCHIVE.md"), "loop/%snul" % NUL)


def nul_current_contract(tree):
    replace_field(os.path.join(tree, "loop/CURRENT.md"), "contract", "specs/%snul/spec.md" % NUL)


def nul_current_verifier(tree):
    replace_field(os.path.join(tree, "loop/CURRENT.md"), "verifier", "loop/%snul.md" % NUL)


def nul_verifiers_command(tree):
    path = os.path.join(tree, "loop/VERIFIERS.md")
    lines, index, cells = first_data_row(path, "## Global gates")
    lines[index] = rebuild(cells, 3, "`loop/%snul`" % NUL)
    write(path, "\n".join(lines) + "\n")


def nul_todo_cell(tree):
    path = os.path.join(tree, "loop/TODO.md")
    lines, index, cells = first_data_row(
        path,
        header_line="| Capability | Activation evidence | Initial state |",
        skip_header=False,
    )
    lines[index] = rebuild(cells, len(cells) - 2, cells[len(cells) - 2] + " `loop/%snul`" % NUL)
    write(path, "\n".join(lines) + "\n")


def invalid_utf8_lessons(tree):
    path = os.path.join(tree, "loop/LESSONS.md")
    with open(path, "ab") as handle:
        handle.write(b"\xff\xfe")


def state_is_dir(tree):
    path = os.path.join(tree, "loop/STATE.md")
    os.remove(path)
    os.mkdir(path)


def todo_dangling_symlink(tree):
    path = os.path.join(tree, "loop/TODO.md")
    os.remove(path)
    os.symlink(os.path.join(WORK, "no-such-target"), path)


def verifiers_symlink_loop(tree):
    path = os.path.join(tree, "loop/VERIFIERS.md")
    os.remove(path)
    os.symlink("loop/VERIFIERS.md", path)


def empty_lessons(tree):
    write(os.path.join(tree, "loop/LESSONS.md"), "")


def long_line_lessons(tree):
    path = os.path.join(tree, "loop/LESSONS.md")
    write(path, read(path) + "\n" + ("x" * 200000) + "\n")


def inbox_entry_no_field(tree):
    path = os.path.join(tree, "loop/LESSONS.md")
    lines = read(path).splitlines()
    start, end = section(lines, "## Candidate Inbox")
    lines.insert(end, "### L-999 a probe entry with no recognised field\n")
    write(path, "\n".join(lines) + "\n")


def rules_row_bare_pipe(tree):
    """A row line inside the rules table that carries no cell content.

    `split_cells` never returns an empty list — a bare `|` yields one empty
    cell — so a literal ZERO-cell row cannot be constructed; this is the
    closest shape, and the fact is recorded in `red-proofs-fixes.md` §5.
    """
    path = os.path.join(tree, "loop/LESSONS.md")
    lines = read(path).splitlines()
    start, end = section(lines, "### Rules ↔ executors")
    for index in range(start + 1, end):
        if lines[index].strip().startswith("|") and set(lines[index].strip()) <= set("|-: "):
            lines.insert(index + 1, "|")
            write(path, "\n".join(lines) + "\n")
            return
    raise SystemExit("no separator row found under the rules table")


SHAPES = [
    ("nul_active_index_executor", nul_active_index_executor),
    ("nul_inbox_executor", nul_inbox_executor),
    ("nul_rules_evidence", nul_rules_evidence),
    ("nul_retired_evidence", nul_retired_evidence),
    ("nul_archive_path_token", nul_archive_path_token),
    ("nul_current_contract", nul_current_contract),
    ("nul_current_verifier", nul_current_verifier),
    ("nul_verifiers_command", nul_verifiers_command),
    ("nul_todo_cell", nul_todo_cell),
    ("invalid_utf8_lessons", invalid_utf8_lessons),
    ("state_is_dir", state_is_dir),
    ("todo_dangling_symlink", todo_dangling_symlink),
    ("verifiers_symlink_loop", verifiers_symlink_loop),
    ("empty_lessons", empty_lessons),
    ("long_line_lessons", long_line_lessons),
    ("inbox_entry_no_field", inbox_entry_no_field),
    ("rules_row_bare_pipe", rules_row_bare_pipe),
]


def main():
    wanted = sys.argv[1:] or [name for name, _ in SHAPES]
    unknown = [name for name in wanted if name not in dict(SHAPES)]
    if unknown:
        raise SystemExit("unknown shape(s): %s" % ", ".join(unknown))
    os.makedirs(WORK, exist_ok=True)
    reached = 0
    for name, mutate in SHAPES:
        if name not in wanted:
            continue
        tree = build("shape_" + name)
        mutate(tree)
        code, stdout, stderr = run(tree)
        hit = [line for line in stderr.splitlines() if "internal error" in line]
        first = stderr.splitlines()[0] if stderr.splitlines() else ""
        detail = first[:120] if first else (stdout.splitlines()[0][:120] if stdout.splitlines() else "")
        print(
            "%-26s exit=%d internal_error=%s first=%s"
            % (name, code, hit or "none", detail)
        )
        if hit:
            reached += 1
    print("shapes run: %d, catch-all reached: %d" % (len(wanted), reached))
    return 0


if __name__ == "__main__":
    sys.exit(main())

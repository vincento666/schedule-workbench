#!/usr/bin/env python3
"""The red proofs for the changed and new checks of loop/check-loop.py.

Each proof: one mutation on a copy of the real tree, the exact command, the
exit code and the printed violation line(s).

Writes only under /tmp/loop-fixture/proofs.
"""
import os
import shutil
import subprocess
import sys

REPO = os.environ.get("LOOP_HARNESS_REPO", "/Users/vincento/work/develop/schedule-workbench-loop-refactor")
MAIN = os.environ.get("LOOP_HARNESS_MAIN", "/Users/vincento/work/develop/schedule-workbench")
FIX_SCRATCH = os.environ.get("LOOP_FIXTURE_SCRATCH", "/tmp/loop-fixture")
WORK = os.path.join(FIX_SCRATCH, "proofs")
TODAY = "2026-12-12"


def build(name):
    tree = os.path.join(WORK, name)
    if os.path.isdir(tree):
        shutil.rmtree(tree)
    subprocess.run(["rsync", "-a", "--exclude", ".git", REPO + "/", tree + "/"], check=True)
    # the main line's unit directory, so the copy is the merged tree (see
    # specs/loop-harness-refactor/merge-reconciliation.md §4)
    unit = os.path.join(tree, "specs", "013-board-view")
    if not os.path.isdir(unit):
        subprocess.run(["cp", "-R", os.path.join(MAIN, "specs/013-board-view"),
                        os.path.join(tree, "specs")], check=True)
    return tree


def run(tree, extra=()):
    process = subprocess.run(
        [sys.executable, os.path.join(tree, "loop/check-loop.py"), "--root", tree,
         "--today", TODAY] + list(extra),
        stdout=subprocess.PIPE, stderr=subprocess.PIPE, universal_newlines=True)
    return process.returncode, process.stdout, process.stderr


def show(label, tree, extra=()):
    code, out, err = run(tree, extra)
    print("### %s" % label)
    print("command: python3 loop/check-loop.py --root . --today %s%s" %
          (TODAY, (" " + " ".join(extra)) if extra else ""))
    print("exit: %d" % code)
    if out.strip():
        print("stdout:")
        print(out.strip())
    if err.strip():
        print("stderr:")
        print(err.strip())
    print()


def edit(path, old, new):
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    assert old in text, (path, old[:60])
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(text.replace(old, new, 1))


def main():
    if os.path.isdir(WORK):
        shutil.rmtree(WORK)
    os.makedirs(WORK)

    # -- A: the inbox total budget counts EVERY field of the entry -----------
    tree = build("A_total")
    lessons = os.path.join(tree, "loop/LESSONS.md")
    lines = open(lessons, encoding="utf-8").read().splitlines()
    start = next(i for i, l in enumerate(lines) if l.startswith("### L-003 "))
    stop = next(i for i, l in enumerate(lines[start + 1:], start + 1)
                if l.startswith("### ") or l.startswith("## "))
    for field, cap, letter in (("Context", 200, "c"), ("Observation", 800, "o"),
                               ("Next use", 200, "n"), ("Why not executable", 300, "w")):
        for index in range(start + 1, stop):
            if lines[index].startswith("- %s:" % field):
                lines[index] = "- %s: %s" % (field, letter * cap)
                break
    open(lessons, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    show("A — the inbox total budget (L-003's four budgeted fields sit exactly at their caps)", tree)

    # -- B: a malformed rules row keeps its rule name ------------------------
    tree = build("B_rule_name")
    edit(os.path.join(tree, "loop/LESSONS.md"),
         "| Kill processes only by port-verified PID | `loop/VERIFIERS.md` | "
         "the Global gates section carries it; nothing enforces it | partial |",
         "| Kill processes only by port-verified PID | `loop/VERIFIERS.md` | partial |")
    show("B — a rules row with 3 cells (the rule name stays in the active set)", tree)

    # B control: the same tree and the same mutation, with the OLD rules logic
    tree = build("B_rule_name_old")
    edit(os.path.join(tree, "loop/LESSONS.md"),
         "| Kill processes only by port-verified PID | `loop/VERIFIERS.md` | "
         "the Global gates section carries it; nothing enforces it | partial |",
         "| Kill processes only by port-verified PID | `loop/VERIFIERS.md` | partial |")
    checker = os.path.join(tree, "loop/check-loop.py")
    with open(checker, encoding="utf-8") as fh:
        source = fh.read()
    old_logic = """            if malformed:
                continue
            executor, evidence, status = cells[1:]"""
    new_logic = """            if malformed:
                continue
            executor, evidence, status = cells[1:]"""
    reverted = source.replace(
        """            rule = cells[0].strip() if cells else ""
            if rule:
                if rule in names:
                    self.add(rel_path, "the rules table repeats the rule %r" % (rule,))
                names.add(rule)
""",
        """            rule = cells[0].strip() if cells else ""
            if rule and not malformed:
                if rule in names:
                    self.add(rel_path, "the rules table repeats the rule %r" % (rule,))
                names.add(rule)
""", 1)
    assert reverted != source
    with open(checker, "w", encoding="utf-8") as fh:
        fh.write(reverted)
    show("B control — the same mutation with the OLD rules logic (the rule name is dropped)", tree)

    # -- C: an escaped pipe is a literal character inside a cell -------------
    tree = build("C_escaped_pipe")
    edit(os.path.join(tree, "loop/LESSONS-RETIRED.md"),
         "non-core: the root `vitest.config.ts` carries the include/exclude;",
         "non-core: the root `vitest.config.ts` carries the include/exclude \\|;")
    show("C — a cell with an escaped pipe (the row still has 5 cells)", tree)

    tree = build("C_escaped_pipe_control")
    edit(os.path.join(tree, "loop/LESSONS-RETIRED.md"),
         "non-core: the root `vitest.config.ts` carries the include/exclude;",
         "non-core: the root `vitest.config.ts` carries the include/exclude |;")
    show("C control — the same cell with a BARE pipe (the row now has 6 cells)", tree)

    # -- D: --require-resolvable --------------------------------------------
    tree = build("D_resolvable")
    edit(os.path.join(tree, "loop/VERIFIERS.md"),
         "| ACTIVE | truth layer | `openspec validate --specs` |",
         "| ACTIVE | truth layer | `openspec validate --specs` |\n"
         "| ACTIVE | the proof's unresolvable command | `sweep-missing-tool --flag` |")
    show("D — --require-resolvable", tree, ("--require-resolvable",))
    show("D control — the same tree WITHOUT the flag (report-only)", tree)


main()

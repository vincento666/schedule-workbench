#!/usr/bin/env python3
"""Supplementary probes for the two `checker.add(...)` templates, which are
OUTSIDE the `self.add` census used by the sweep:

  S01  the growth-gate template, emitted by `checker.add(...)` in `growth_report`
        ("the growth against base %s is net %+d lines ... the gate requires
        non-positive growth")
  S02  the exception-handler catch-all in `main()` ("internal error while
        checking the records: %r")

These two templates sit OUTSIDE the `self.add` census the sweep uses, so they are
proved here. The seventeen record shapes of `red-proofs-fixes.md` §5 — the ones
that look for the catch-all from the record surface — are in `shapes.py`, not
here; this file's S02 probes are its own, smaller set (directories and symlinks).

Writes only under $LOOP_SWEEP_SCRATCH/work (default /tmp/loop-sweep/work).
"""
import os
import shutil
import subprocess
import sys

REPO = os.environ.get("LOOP_HARNESS_REPO", "/Users/vincento/work/develop/schedule-workbench-loop-refactor")
TODAY = "2026-12-12"
SWEEP_SCRATCH = os.environ.get("LOOP_SWEEP_SCRATCH", "/tmp/loop-sweep")
WORK = os.path.join(SWEEP_SCRATCH, "work")
GIT_ENV = dict(os.environ, GIT_AUTHOR_NAME="sweep", GIT_AUTHOR_EMAIL="sweep@example.invalid",
               GIT_COMMITTER_NAME="sweep", GIT_COMMITTER_EMAIL="sweep@example.invalid")


def build(name):
    tree = os.path.join(WORK, name)
    if os.path.isdir(tree):
        shutil.rmtree(tree)
    subprocess.run(["rsync", "-a", "--exclude", ".git", REPO + "/", tree + "/"], check=True)
    return tree


def run(tree, extra=()):
    process = subprocess.run(
        [sys.executable, os.path.join(tree, "loop/check-loop.py"), "--root", tree,
         "--today", TODAY] + list(extra),
        stdout=subprocess.PIPE, stderr=subprocess.PIPE, universal_newlines=True)
    return process.returncode, process.stdout, process.stderr


def git(tree, *args):
    return subprocess.run(["git"] + list(args), cwd=tree, check=True, env=GIT_ENV,
                          stdout=subprocess.PIPE, universal_newlines=True).stdout.strip()


def s01():
    """growth gate: a commit that grows loop/README.md net-positive."""
    tree = build("case_S01")
    git(tree, "init", "-q")
    git(tree, "add", "-A")
    git(tree, "commit", "-q", "-m", "base")
    base_sha = git(tree, "rev-parse", "--short=7", "HEAD")
    with open(os.path.join(tree, "loop/README.md"), "a", encoding="utf-8") as fh:
        fh.write("\nSweep fixture growth line.\n")
    git(tree, "add", "-A")
    git(tree, "commit", "-q", "-m", "growth")
    code, stdout, stderr = run(tree, ("--growth-base", base_sha, "--require-nonpositive-growth"))
    print("S01 exit=%d" % code)
    print("stdout:\n" + stdout)
    print("stderr:\n" + stderr)
    return code, stdout, stderr


def s02():
    """internal-error template: try exotic record shapes to make run() raise."""
    attempts = {
        "lessons_is_dir": lambda t: (os.remove(os.path.join(t, "loop/LESSONS.md")),
                                      os.mkdir(os.path.join(t, "loop/LESSONS.md"))),
        "lessons_symlink_loop": lambda t: (os.remove(os.path.join(t, "loop/LESSONS.md")),
                                           os.symlink("loop/LESSONS.md",
                                                      os.path.join(t, "loop/LESSONS.md"))),
        "lessons_symlink_dangling": lambda t: (os.remove(os.path.join(t, "loop/LESSONS.md")),
                                               os.symlink("/tmp/loop-sweep/nope",
                                                          os.path.join(t, "loop/LESSONS.md"))),
        "state_symlink_loop": lambda t: (os.remove(os.path.join(t, "loop/STATE.md")),
                                         os.symlink("loop/STATE.md",
                                                    os.path.join(t, "loop/STATE.md"))),
        "current_is_dir": lambda t: (os.remove(os.path.join(t, "loop/CURRENT.md")),
                                     os.mkdir(os.path.join(t, "loop/CURRENT.md"))),
        "verifiers_is_dir": lambda t: (os.remove(os.path.join(t, "loop/VERIFIERS.md")),
                                       os.mkdir(os.path.join(t, "loop/VERIFIERS.md"))),
        "lock_is_dir": lambda t: (os.remove(os.path.join(t, "loop/LESSONS-RULES.lock")),
                                  os.mkdir(os.path.join(t, "loop/LESSONS-RULES.lock"))),
        "archive_is_dir": lambda t: (os.remove(os.path.join(t, "loop/LESSONS-ARCHIVE.md")),
                                     os.mkdir(os.path.join(t, "loop/LESSONS-ARCHIVE.md"))),
        "retired_is_dir": lambda t: (os.remove(os.path.join(t, "loop/LESSONS-RETIRED.md")),
                                     os.mkdir(os.path.join(t, "loop/LESSONS-RETIRED.md"))),
        "todo_is_dir": lambda t: (os.remove(os.path.join(t, "loop/TODO.md")),
                                  os.mkdir(os.path.join(t, "loop/TODO.md"))),
    }
    for name, mutate in attempts.items():
        tree = build("case_S02_" + name)
        mutate(tree)
        code, stdout, stderr = run(tree)
        hit = [l for l in stderr.splitlines() if "internal error" in l]
        print("S02 %-26s exit=%d internal_error=%s" % (name, code, hit or "none"))
        if hit:
            print("   " + "\n   ".join(hit))


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "s01":
        s01()
    else:
        s02()

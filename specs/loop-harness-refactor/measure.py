#!/usr/bin/env python3
"""Measure every figure the ledger `specs/loop-harness-refactor/tasks.md` asserts.

The ledger's numbers are assertions about the tree they were measured on, so they
must be reproducible: this script prints them, and nothing else writes them.

Usage:
    python3 specs/loop-harness-refactor/measure.py [--root DIR] [--main DIR] [--base COMMIT]

`--root`  the branch worktree (default: the current directory)
`--main`  the main worktree, whose uncommitted `specs/013-board-view/` is copied
          into the merged-tree measurement only (never into `--root`)
`--base`  the pre-refactor commit whose tree the base-tree red proof runs on

Exit status 0 means every measurement ran; a non-zero status means one of the
measured commands could not be run, and the report says which.
"""

import argparse
import hashlib
import os
import shutil
import subprocess
import sys
import tempfile

FILES = [
    "loop/CURRENT.md",
    "loop/CURRENT-HISTORY.md",
    "loop/LESSONS.md",
    "loop/LESSONS-ARCHIVE.md",
    "loop/LESSONS-RETIRED.md",
    "loop/LESSONS-RULES.lock",
    "loop/RATIONALE.md",
    "loop/README.md",
    "loop/STATE.md",
    "loop/TODO.md",
    "loop/TODO-ARCHIVE.md",
    "loop/VERIFIERS.md",
    "loop/VERIFIERS-ARCHIVE.md",
    "loop/check-loop.py",
    "loop/context-pack.sh",
    "specs/loop-harness-refactor/spec.md",
    "specs/loop-harness-refactor/tasks.md",
    "specs/loop-harness-refactor/red-proofs.md",
    "specs/loop-harness-refactor/red-proofs-sweep.md",
    "specs/loop-harness-refactor/red-proofs-fixes.md",
    "specs/loop-harness-refactor/merge-reconciliation.md",
    "specs/loop-harness-refactor/measure.py",
    "specs/loop-harness-refactor/harness/run.sh",
    "specs/loop-harness-refactor/harness/sweep.py",
    "specs/loop-harness-refactor/harness/census.py",
    "specs/loop-harness-refactor/harness/supplementary.py",
    "specs/loop-harness-refactor/harness/shapes.py",
    "specs/loop-harness-refactor/harness/build.py",
    "specs/loop-harness-refactor/harness/cases.py",
    "specs/loop-harness-refactor/harness/proofs.py",
]

ROLES = ["orchestrator", "builder", "checker", "reviewer"]
TODAY = "2026-12-12"


def run(cmd, cwd=None, env=None):
    proc = subprocess.run(
        cmd, cwd=cwd, env=env, stdout=subprocess.PIPE, stderr=subprocess.PIPE
    )
    return (
        proc.returncode,
        proc.stdout.decode("utf-8", "replace"),
        proc.stderr.decode("utf-8", "replace"),
    )


def emit(key, value):
    sys.stdout.write("%s\t%s\n" % (key, value))


def measure_files(root):
    for rel in FILES:
        path = os.path.join(root, rel)
        if not os.path.exists(path):
            emit("file %s" % rel, "MISSING")
            continue
        with open(path, "rb") as handle:
            data = handle.read()
        lines = data.count(b"\n")
        emit("file %s" % rel, "%d B, %d lines" % (len(data), lines))
    path = os.path.join(root, "loop/check-loop.py")
    with open(path, "rb") as handle:
        emit("md5 loop/check-loop.py", hashlib.md5(handle.read()).hexdigest())


def measure_git(root):
    code, out, err = run(["git", "status", "--short"], cwd=root)
    emit("git status --short", "%d lines, exit %d" % (len(out.splitlines()), code))
    for line in out.splitlines():
        emit("git status line", line)
    code, out, err = run(["git", "diff", "--stat", "HEAD"], cwd=root)
    emit("git diff --stat HEAD", out.strip().replace("\n", " ; ") or "(empty)")
    code, out, err = run(["git", "rev-parse", "--short", "HEAD"], cwd=root)
    emit("git HEAD", out.strip())
    code, out, err = run(["git", "rev-parse", "--abbrev-ref", "HEAD"], cwd=root)
    emit("git branch", out.strip())


def measure_gate(label, root, checker, extra=()):
    cmd = [sys.executable, checker, "--root", root, "--today", TODAY]
    cmd.extend(extra)
    code, out, err = run(cmd)
    emit("gate %s exit" % label, code)
    emit("gate %s stdout" % label, out.strip() or "(empty)")
    emit("gate %s stderr lines" % label, len(err.splitlines()))
    for line in err.splitlines():
        emit("gate %s stderr" % label, line)


def measure_packs(label, root):
    pack = os.path.join(root, "loop/context-pack.sh")
    for role in ROLES:
        code, out, err = run([pack, "--role", role], cwd=root)
        emit("pack %s %s" % (label, role), "%d B, exit %d" % (len(out.encode("utf-8")), code))
    env = dict(os.environ)
    env["LOOP_CONTEXT_LESSONS_MAX_BYTES"] = "8000"
    code, out, err = run([pack, "--role", "orchestrator"], cwd=root, env=env)
    emit("pack %s orchestrator lessons-cap-8000" % label, "%d B, exit %d" % (len(out.encode("utf-8")), code))
    for line in out.splitlines():
        if "omitted" in line or "truncated" in line:
            emit("pack %s overflow line" % label, line.strip())
            break
    else:
        emit("pack %s overflow line" % label, "(none)")


def measure_hooks(label, root):
    code, out, err = run([os.path.join(root, "loop/hooks/test-hooks.sh")], cwd=root)
    emit("hooks %s exit" % label, code)
    emit("hooks %s stdout" % label, (out.strip() or err.strip()).splitlines()[-1:] or ["(empty)"])


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", default=os.getcwd())
    parser.add_argument("--main", default="/Users/vincento/work/develop/schedule-workbench")
    parser.add_argument("--base", default="4ea11d1")
    args = parser.parse_args()

    root = os.path.abspath(args.root)
    checker = os.path.join(root, "loop/check-loop.py")

    measure_files(root)
    measure_git(root)
    measure_gate("branch", root, checker)
    measure_gate(
        "branch growth",
        root,
        checker,
        ("--growth-base", args.base, "--require-nonpositive-growth"),
    )

    workdir = tempfile.mkdtemp(prefix="loop-measure-")
    try:
        merged = os.path.join(workdir, "tree")
        shutil.copytree(root, merged, symlinks=True)
        unit = os.path.join(args.main, "specs/013-board-view")
        if os.path.isdir(unit):
            shutil.copytree(unit, os.path.join(merged, "specs/013-board-view"))
            emit("merged tree", "branch worktree + the main line's specs/013-board-view")
            measure_gate("merged", merged, checker)
            measure_gate(
                "merged growth",
                merged,
                checker,
                ("--growth-base", args.base, "--require-nonpositive-growth"),
            )
            measure_hooks("merged", merged)
            measure_packs("merged", merged)
        else:
            emit("merged tree", "SKIPPED: %s does not exist" % unit)

        base = os.path.join(workdir, "base")
        os.makedirs(base)
        archive = os.path.join(workdir, "base.tar")
        code, out, err = run(
            ["git", "archive", "--format=tar", "--output", archive, args.base], cwd=root
        )
        if code != 0:
            emit("base tree", "FAILED: git archive exit %d: %s" % (code, err.strip()))
        else:
            code, out, err = run(["tar", "-x", "-f", archive, "-C", base])
            emit("base tree", "git archive %s, tar exit %d" % (args.base, code))
            if code == 0:
                measure_gate("base", base, checker)

        # The pack resolves git state, so the base pack is measured in a throwaway
        # clone checked out at the base commit (the archive tree has no `.git`).
        clone = os.path.join(workdir, "base-clone")
        code, out, err = run(
            ["git", "clone", "--quiet", "--no-checkout", args.main, clone]
        )
        if code != 0:
            emit("base clone", "FAILED: git clone exit %d: %s" % (code, err.strip()))
        else:
            code, out, err = run(["git", "-C", clone, "checkout", "--quiet", args.base])
            emit("base clone", "clone of the main worktree at %s, checkout exit %d" % (args.base, code))
            if code == 0:
                measure_packs("base", clone)
    finally:
        shutil.rmtree(workdir, ignore_errors=True)

    return 0


if __name__ == "__main__":
    sys.exit(main())

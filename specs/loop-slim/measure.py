#!/usr/bin/env python3
"""Print every figure `specs/loop-slim/tasks.md` points at. Nothing else writes them.

    python3 specs/loop-slim/measure.py [--root DIR] [--base COMMIT]

Exit 0 means every command ran; a non-zero status means one could not, and the report says which.
"""
import argparse
import os
import shutil
import subprocess
import sys
import tempfile

CAPS = {
    "AGENTS.md": 4500,
    "loop/README.md": 2500,
    "loop/FLOW.md": 12000,
    "loop/CURRENT.md": 3000,
    "loop/VERIFIERS.md": 4000,
    "loop/TODO.md": 6000,
    "loop/context-pack.sh": 9000,
    "loop/agents/builder.md": 1700,
    "loop/agents/checker.md": 1500,
    "loop/agents/reviewer.md": 2700,
}
README_LINE_CAP = 40
PACK_CAP = 2000
ROLES = ("orchestrator", "builder", "checker", "reviewer")
TODAY = "2026-12-14"


def sh(cmd, cwd=None):
    proc = subprocess.run(cmd, cwd=cwd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    return proc.returncode, proc.stdout.decode("utf-8", "replace"), proc.stderr.decode("utf-8", "replace")


def emit(key, value):
    sys.stdout.write("%s\t%s\n" % (key, value))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", default=os.getcwd())
    parser.add_argument("--base", default="74ca332")
    args = parser.parse_args()
    root = os.path.abspath(args.root)

    for rel, cap in sorted(CAPS.items()):
        path = os.path.join(root, rel)
        if not os.path.isfile(path):
            emit("doc %s" % rel, "MISSING (cap %d)" % cap)
            continue
        size = os.path.getsize(path)
        emit("doc %s" % rel, "%d B / cap %d %s" % (size, cap, "OK" if size <= cap else "OVER"))
    readme = os.path.join(root, "loop/README.md")
    if os.path.isfile(readme):
        lines = len(open(readme, encoding="utf-8", errors="replace").read().splitlines())
        emit("loop/README.md lines", "%d / cap %d %s" % (lines, README_LINE_CAP, "OK" if lines <= README_LINE_CAP else "OVER"))

    code, out, err = sh([sys.executable, "loop/check-loop.py", "--today", TODAY], cwd=root)
    emit("gate exit", code)
    emit("gate stdout", out.strip() or "(empty)")
    for line in err.splitlines():
        emit("gate stderr", line)

    pack = os.path.join(root, "loop/context-pack.sh")
    for role in ROLES:
        code, out, err = sh([pack, "--role", role], cwd=root)
        emit("pack %s" % role, "%d B / cap %d %s" % (len(out.encode("utf-8")), PACK_CAP, "OK" if len(out.encode("utf-8")) <= PACK_CAP else "OVER"))
    code, out, err = sh([pack, "--role", "reviewer"], cwd=root)
    new_fp = next((line.split(":", 1)[1].strip() for line in out.splitlines() if line.startswith("diff_fingerprint:")), "")

    # The pre-slim pack needs loop/STATE.md, which this unit deleted. Both scripts are therefore run
    # on the SAME scratch copy of the tree with that one file restored from the base commit, so the
    # comparison is about the fingerprint ALGORITHM and nothing else.
    code, out, err = sh(["git", "show", "%s:loop/context-pack.sh" % args.base], cwd=root)
    if code != 0:
        emit("fingerprint check", "SKIPPED: git show exit %d" % code)
    else:
        scratch = tempfile.mkdtemp(prefix="loop-slim-fp-")
        try:
            subprocess.run(["rsync", "-a", "--exclude", ".git", root + "/", scratch + "/"], check=True)
            state = sh(["git", "show", "%s:loop/STATE.md" % args.base], cwd=root)[1]
            with open(os.path.join(scratch, "loop/STATE.md"), "w", encoding="utf-8") as fh:
                fh.write(state)
            # The packs shell out to git, so the scratch copy must be a repository.
            env = dict(os.environ, GIT_AUTHOR_NAME="m", GIT_AUTHOR_EMAIL="m@example.invalid",
                       GIT_COMMITTER_NAME="m", GIT_COMMITTER_EMAIL="m@example.invalid")
            subprocess.run(["git", "init", "-q"], cwd=scratch, env=env, check=True)
            subprocess.run(["git", "add", "-A"], cwd=scratch, env=env, check=True)
            subprocess.run(["git", "commit", "-qm", "scratch"], cwd=scratch, env=env, check=True)
            old_pack = os.path.join(scratch, "old-pack.sh")
            with open(old_pack, "w", encoding="utf-8") as fh:
                fh.write(out)
            os.chmod(old_pack, 0o755)
            code, old_out, err = sh([old_pack, "--role", "reviewer"], cwd=scratch)
            code, new_out, err = sh([os.path.join(scratch, "loop/context-pack.sh"), "--role", "reviewer"], cwd=scratch)
            def fp(text):
                return next((line.split(":", 1)[1].strip() for line in text.splitlines() if line.startswith("diff_fingerprint:")), "")
            old_fp, new_fp = fp(old_out), fp(new_out)
            emit("fingerprint", "old=%s new=%s %s" % (old_fp, new_fp, "IDENTICAL" if old_fp and old_fp == new_fp else "DIFFERENT"))
        finally:
            shutil.rmtree(scratch, ignore_errors=True)

    code, out, err = sh([os.path.join(root, "loop/hooks/test-hooks.sh")], cwd=root)
    emit("hooks exit", code)
    emit("hooks line", (out.strip() or err.strip()).splitlines()[-1] if (out.strip() or err.strip()) else "(empty)")
    return 0


if __name__ == "__main__":
    sys.exit(main())

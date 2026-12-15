#!/usr/bin/env python3
"""Red proofs for the loop-align checker changes, run on a scratch tree."""

import io
import shutil
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
BASE = "0ca8588"


def run(cwd, args):
    return subprocess.run(
        args, cwd=str(cwd), stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True
    )


def make_tree(target):
    raw = subprocess.check_output(["git", "archive", BASE], cwd=str(ROOT))
    with tarfile.open(fileobj=io.BytesIO(raw)) as archive:
        archive.extractall(target, filter="data")
    shutil.copytree(ROOT / "loop", target / "loop", dirs_exist_ok=True)
    shutil.copy2(ROOT / "AGENTS.md", target / "AGENTS.md")
    shutil.rmtree(target / "loop" / "agents", ignore_errors=True)
    run(target, ["git", "init", "-q"])
    run(target, ["git", "add", "-A"])
    run(
        target,
        ["git", "-c", "user.name=loop-align", "-c", "user.email=loop-align@example.invalid",
         "commit", "-qm", "scratch"],
    )
    head = run(target, ["git", "rev-parse", "HEAD"]).stdout.strip()
    current = target / "loop" / "CURRENT.md"
    text = current.read_text(encoding="utf-8")
    current.write_text(text.replace("base: 886dc1d", f"base: {head}"), encoding="utf-8")


def baseline(tree):
    return run(tree, [sys.executable, "loop/check-loop.py", "--today", "2026-12-15"])


def fail(tree, needle):
    result = baseline(tree)
    return result.returncode != 0 and needle in result.stderr


def pad(path, size):
    path.write_bytes(path.read_bytes() + b"\n" + b"x" * (size - path.stat().st_size - 2) + b"\n")


def main():
    failures = []
    with tempfile.TemporaryDirectory(prefix="loop-align-") as tmp:
        tree = Path(tmp)
        make_tree(tree)

        before = baseline(tree)
        if before.returncode != 0:
            print("FAIL baseline scratch tree is not green")
            print(before.stderr)
            return 1
        print("PASS baseline scratch tree")

        # Both files stay under their per-file caps; the combined always-read cap is the
        # only violation. The previous checker had no combined check.
        agents = tree / "AGENTS.md"
        readme = tree / "loop" / "README.md"
        pad(agents, 2199)
        pad(readme, 2399)
        if fail(tree, "the always-read surface is"):
            print("PASS combined always-read cap fails while the per-file caps hold")
        else:
            print("FAIL combined always-read cap did not fire")
            failures.append("combined always-read cap")

        # Restore the two padded files before the next mutation: use fresh copies from the
        # real tree instead of reversing text in place.
        shutil.copy2(ROOT / "AGENTS.md", agents)
        shutil.copy2(ROOT / "loop" / "README.md", readme)

        lessons = tree / "loop" / "LESSONS.md"
        text = lessons.read_text(encoding="utf-8")
        if "```text A-01" not in text:
            print("FAIL Active lesson label A-01 is missing")
            return 1
        lessons.write_text(text.replace("```text A-01", "```text A-99", 1), encoding="utf-8")
        if fail(tree, "fenced block labels do not match the index IDs"):
            print("PASS a mismatched Active lesson label fails the gate")
        else:
            print("FAIL a mismatched Active lesson label did not fail")
            failures.append("Active lesson label mapping")
        shutil.copy2(ROOT / "loop" / "LESSONS.md", lessons)

        (tree / "loop" / "VERIFICATION.md").unlink()
        if fail(tree, "the capped file is missing"):
            print("PASS missing capped VERIFICATION.md fails")
        else:
            print("FAIL missing VERIFICATION.md did not fail")
            failures.append("missing VERIFICATION.md")

    if failures:
        print("FAILED: " + ", ".join(failures))
        return 1
    print("loop-align red proofs: PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())

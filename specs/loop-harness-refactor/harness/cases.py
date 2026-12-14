#!/usr/bin/env python3
"""The 25 fixture cases of specs/loop-harness-refactor/red-proofs.md, re-run
against the byte-reproducible fixture.

One mutation per case, on a fresh copy of the fixture.  Writes only under
/tmp/loop-fixture/cases.
"""
import os
import shutil
import subprocess
import sys

FIX_SCRATCH = os.environ.get("LOOP_FIXTURE_SCRATCH", "/tmp/loop-fixture")
FIXTURE = os.path.join(FIX_SCRATCH, "fixture")
WORK = os.path.join(FIX_SCRATCH, "cases")
TODAY = "2026-12-12"


def read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def write(path, text):
    with open(path, "w", encoding="utf-8") as fh:
        fh.write(text)


def lessons(tree):
    return os.path.join(tree, "loop/LESSONS.md")


def retired(tree):
    return os.path.join(tree, "loop/LESSONS-RETIRED.md")


def archive(tree):
    return os.path.join(tree, "loop/LESSONS-ARCHIVE.md")


def lock(tree):
    return os.path.join(tree, "loop/LESSONS-RULES.lock")


def current(tree):
    return os.path.join(tree, "loop/CURRENT.md")


def state(tree):
    return os.path.join(tree, "loop/STATE.md")


def todo(tree):
    return os.path.join(tree, "loop/TODO.md")


def verifiers(tree):
    return os.path.join(tree, "loop/VERIFIERS.md")


def c01(t):
    text = read(lessons(t))
    rows = "".join("| A-%02d | Extra lesson %d | judgment | 2026-12-06 | none |\n" % (n, n)
                   for n in range(3, 14))
    text = text.replace(
        "| A-02 | Clock-freeze discipline | executable | 2026-12-05 | `web/e2e/fixtures.ts` |\n",
        "| A-02 | Clock-freeze discipline | executable | 2026-12-05 | `web/e2e/fixtures.ts` |\n" + rows)
    blocks = "".join("\n```text\nBlock %d: an extra lesson that only exists to push the section over the cap.\n```\n" % n
                     for n in range(3, 14))
    text = text.replace("\n## Candidate Inbox\n", blocks + "\n## Candidate Inbox\n")
    write(lessons(t), text)


def c02(t):
    text = read(lessons(t))
    filler = ("The fixture keeps this paragraph long on purpose. " * 500)[:22000]
    text = text.replace("### Active index\n", filler + "\n\n### Active index\n")
    write(lessons(t), text)


def c03(t):
    text = read(lessons(t))
    text = text.replace(
        "| A-02 | Clock-freeze discipline | executable | 2026-12-05 | `web/e2e/fixtures.ts` |\n", "")
    write(lessons(t), text)


def c04(t):
    text = read(lessons(t))
    text = text.replace("`web/e2e/fixtures.ts`", "`web/e2e/missing.ts`")
    write(lessons(t), text)


def c05(t):
    text = read(lessons(t))
    entries = ""
    for n in range(3, 17):
        entries += ("\n### L-%02d A filler candidate %d\n\n- Seen: 2026-12-09\n- Status: inbox\n"
                    "- Class: judgment\n- Date: 2026-12-09\n- LastSeen: 2026-12-09\n"
                    "- Context: the fixture needs more candidates to reach the cap.\n"
                    "- Observation: the cap is a number, so the fixture fills the inbox with it.\n"
                    "- Next use: when the fixture is rebuilt.\n"
                    "- Why not executable: the filler entry has no executor.\n" % (n, n))
    text = text.replace("\n## Rules\n", entries + "\n## Rules\n")
    write(lessons(t), text)


def c06(t):
    text = read(lessons(t))
    text = text.replace("- Executor: `scripts/demo.sh`\n", "")
    write(lessons(t), text)


def c07(t):
    text = read(lessons(t))
    text = text.replace("- Date: 2026-12-08\n", "- Date: 2026-09-01\n")
    text = text.replace("- LastSeen: 2026-12-10\n", "- LastSeen: 2026-09-12\n")
    write(lessons(t), text)


def c08(t):
    text = read(lessons(t))
    text = text.replace("- Class: judgment\n", "- Class: one-off\n")
    write(lessons(t), text)


def c09(t):
    text = read(lessons(t))
    text = text.replace(
        "- Observation: the todo row cap is enforced by a script, so it can be an executor.\n",
        "- Observation: " + ("x" * 801) + "\n")
    write(lessons(t), text)


def c10(t):
    text = read(lessons(t))
    row = "| The prose-only rule stays prose | none | none | prose-only |\n"
    text = text.replace(row, row + row)
    write(lessons(t), text)


def c11(t):
    text = read(lessons(t))
    text = text.replace(
        "| The inbox cap is enforced | `scripts/demo.sh` | red proof — `docs/demo.md` | enforced |",
        "| The inbox cap is enforced | `scripts/demo.sh` | `docs/demo.md` | enforced |")
    write(lessons(t), text)


def c12(t):
    text = read(lessons(t))
    text = text.replace(
        "| The inbox cap is enforced | `scripts/demo.sh` | red proof — `docs/demo.md` | enforced |",
        "| The inbox cap is enforced | `scripts/missing.sh` | red proof — `docs/demo.md` | enforced |")
    write(lessons(t), text)


def c13(t):
    text = read(retired(t))
    text = text.replace(
        "non-core: the cap moved into the checker. | `docs/demo.md` |",
        "non-core: the cap moved into the checker. | none |")
    write(retired(t), text)


def c14(t):
    text = read(lock(t))
    text = text.replace("Retired rule one\n", "Retired rule one\nA rule nobody registered\n")
    write(lock(t), text)


def c15(t):
    text = read(lock(t))
    text = text.replace("The prose-only rule stays prose\n", "")
    write(lock(t), text)


def c16(t):
    text = read(archive(t))
    text = text.replace("`docs/demo.md`", "`docs/missing.md`")
    write(archive(t), text)


def c17(t):
    text = read(current(t))
    text = text.replace("status: contracted\n", "status: draft\n")
    write(current(t), text)


def c18(t):
    text = read(current(t))
    filler = ("  " + ("The fixture's goal gate records the measured facts. " * 40))[:1300]
    text = text.replace("goal_gate: the fixture's goal gate.\n",
                        "goal_gate: the fixture's goal gate.\n" + filler + "\n")
    write(current(t), text)


def c19(t):
    text = read(current(t))
    filler = ("# " + ("The fixture's comment line explains the measurement. " * 20))[:700]
    write(current(t), text + "\n" + filler + "\n")


def c20(t):
    text = read(state(t))
    text = text.replace("001.1", "001.2")
    write(state(t), text)


def c21(t):
    text = read(todo(t))
    text = text.replace("| A deferred capability | the evidence it needs | not started |",
                        "| A deferred capability | the evidence it needs | RESOLVED by the fixture gate |")
    write(todo(t), text)


def c22(t):
    text = read(todo(t))
    text = text.replace("| A deferred capability | the evidence it needs | not started |",
                        "| A deferred capability | " + ("y" * 401) + " | not started |")
    write(todo(t), text)


def c23(t):
    text = read(verifiers(t))
    text = text.replace("## demo-verifier\n", "## demo-verifier-old\n")
    write(verifiers(t), text)


def c24(t):
    text = read(verifiers(t))
    text = text.replace('| ACTIVE | shell check | `test -z "x"` |',
                        "| ACTIVE | shell check | `rtk run demo` |")
    write(verifiers(t), text)


def c25(t):
    env = dict(os.environ, GIT_AUTHOR_NAME="fixture", GIT_AUTHOR_EMAIL="fixture@example.invalid",
               GIT_COMMITTER_NAME="fixture", GIT_COMMITTER_EMAIL="fixture@example.invalid")
    subprocess.run(["git", "init", "-q", "."], cwd=t, check=True, env=env)
    subprocess.run(["git", "add", "-A"], cwd=t, check=True, env=env)
    subprocess.run(["git", "commit", "-q", "-m", "fixture base"], cwd=t, check=True, env=env)
    base = subprocess.run(["git", "rev-parse", "HEAD"], cwd=t, stdout=subprocess.PIPE,
                          universal_newlines=True).stdout.strip()
    with open(os.path.join(t, ".fixture-base"), "w", encoding="utf-8") as fh:
        fh.write(base)


CASES = [(1, c01), (2, c02), (3, c03), (4, c04), (5, c05), (6, c06), (7, c07), (8, c08),
         (9, c09), (10, c10), (11, c11), (12, c12), (13, c13), (14, c14), (15, c15), (16, c16),
         (17, c17), (18, c18), (19, c19), (20, c20), (21, c21), (22, c22), (23, c23), (24, c24), (25, c25)]


def main():
    if os.path.isdir(WORK):
        shutil.rmtree(WORK)
    os.makedirs(WORK)
    # the green control
    control = os.path.join(WORK, "control")
    shutil.copytree(FIXTURE, control)
    p = subprocess.run([sys.executable, os.path.join(control, "loop/check-loop.py"),
                        "--root", control, "--today", TODAY],
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, universal_newlines=True)
    print("CONTROL exit=%d stderr=%r" % (p.returncode, p.stderr.strip()))
    print("CONTROL stdout=%s" % p.stdout.strip())
    for number, mutate in CASES:
        tree = os.path.join(WORK, "case-%02d" % number)
        shutil.copytree(FIXTURE, tree)
        mutate(tree)
        extra = []
        if number == 25:
            env = dict(os.environ, GIT_AUTHOR_NAME="fixture", GIT_AUTHOR_EMAIL="fixture@example.invalid",
                       GIT_COMMITTER_NAME="fixture", GIT_COMMITTER_EMAIL="fixture@example.invalid")
            base = read(os.path.join(tree, ".fixture-base")).strip()
            os.remove(os.path.join(tree, ".fixture-base"))
            with open(os.path.join(tree, "AGENTS.md"), "a", encoding="utf-8") as fh:
                fh.write("\n## A new section the fixture grew\n\nOne more line.\n")
            with open(os.path.join(tree, "loop/README.md"), "a", encoding="utf-8") as fh:
                fh.write("\nA new line in the loop README.\n")
            subprocess.run(["git", "add", "-A"], cwd=tree, check=True, env=env)
            subprocess.run(["git", "commit", "-q", "-m", "grown"], cwd=tree, check=True, env=env)
            extra = ["--growth-base", base, "--require-nonpositive-growth"]
        p = subprocess.run([sys.executable, os.path.join(tree, "loop/check-loop.py"),
                            "--root", tree, "--today", TODAY] + extra,
                           stdout=subprocess.PIPE, stderr=subprocess.PIPE, universal_newlines=True)
        lines = [l for l in p.stderr.splitlines() if l.strip()]
        print("case %02d exit=%d lines=%d" % (number, p.returncode, len(lines)))
        for line in lines:
            print("    " + line)


main()

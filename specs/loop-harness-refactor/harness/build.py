#!/usr/bin/env python3
"""Build the synthetic fixture the red proofs use.

Writes only under /tmp/loop-fixture.  Every file is written from this script,
so the tree is byte-reproducible: `python3 build.py` twice gives the same
md5s, and the md5s are recorded in
specs/loop-harness-refactor/red-proofs.md.

Usage:
    python3 build.py            # build /tmp/loop-fixture/fixture
    python3 build.py --md5      # print the md5 of every file
"""
import hashlib
import os
import shutil
import subprocess
import sys

REPO = os.environ.get("LOOP_HARNESS_REPO", "/Users/vincento/work/develop/schedule-workbench-loop-refactor")
FIX_SCRATCH = os.environ.get("LOOP_FIXTURE_SCRATCH", "/tmp/loop-fixture")
ROOT = os.path.join(FIX_SCRATCH, "fixture")

FILES = {}

FILES["AGENTS.md"] = """# Demo project

One line of prose so the fixture has a root instructions file.
"""

FILES["docs/demo.md"] = """# Demo evidence

The fixture's evidence file. Every path token that points here resolves.
"""

FILES["loop/CURRENT.md"] = """# Current Loop

project: demo
mode: Closed Loop
shape: Goal
readiness_level: L1
contract: specs/demo/spec.md
contract_anchor: Demo unit 1
current_unit: 001.1
state: UNIT_001_1_OPEN
status: contracted
verifier: loop/VERIFIERS.md
verifier_anchor: demo-verifier
evidence_location: specs/demo/tasks.md
branch: main
base: demo-base
merge_target: main
success_predicate: the fixture's acceptance text.
goal_gate: the fixture's goal gate.
next: the fixture's next bounded action.
frozen_scope: the fixture's frozen scope.
"""

FILES["loop/LESSONS.md"] = """# Loop Lessons

## Active Lessons

Intro prose for the active section: every fenced block below is one distilled lesson, and the index
table lists them in the same order.

### Active index

| ID | Topic | Class | Last seen | Executor |
|---|---|---|---|---|
| A-01 | Test-collection scope | judgment | 2026-12-01 | none |
| A-02 | Clock-freeze discipline | executable | 2026-12-05 | `web/e2e/fixtures.ts` |

```text
Block one: check the domain precondition a criterion silently assumes before writing the criterion
itself.
```

```text
Block two: freeze the clock and assert the exact instant, not that two reads differ.
```

## Candidate Inbox

Candidates are digested into the active section and the root AGENTS.md at every Compound Gate.

### L-01 A judgment lesson that no gate can enforce yet

- Seen: 1 (2026-12-08)
- Status: inbox
- Class: judgment
- Date: 2026-12-08
- LastSeen: 2026-12-10
- Context: the fixture unit wrote a rule that only a reviewer can check.
- Observation: keep the rule in prose until an executor can enforce it.
- Evidence: the fixture's own review record.
- Source roles: Reviewer.
- Reconfirmed: `docs/demo.md`
- Why not executable: no gate reads the rule yet.
- Next use: any new rule that only a reviewer can check.
- Promotion candidate: none

### L-02 An executable lesson whose executor already exists

- Seen: 1 (2026-12-09)
- Status: inbox
- Class: executable
- Date: 2026-12-09
- LastSeen: 2026-12-11
- Context: the fixture checker enforces the todo row cap from a script.
- Observation: the todo row cap is enforced by a script, so it can be an executor.
- Evidence: the fixture's own check log.
- Source roles: Checker.
- Executor: `scripts/demo.sh`
- Reconfirmed: `docs/demo.md`
- Next use: when the todo table grows past its cap.
- Promotion candidate: none

## Rules

### Rules ↔ executors

| Rule | Executor | Evidence | Status |
|---|---|---|---|
| The hook pair passes its smoke test | `loop/hooks/pretool.sh` | `docs/demo.md` | enforced |
| The inbox cap is enforced | `scripts/demo.sh` | red proof — `docs/demo.md` | enforced |
| The prose-only rule stays prose | none | none | prose-only |
"""

FILES["loop/LESSONS-ARCHIVE.md"] = """# Lessons archive

### The old todo cap

- 2026-11-20 — retired. The cap moved into `loop/check-loop.py`. Context: `docs/demo.md`
"""

FILES["loop/LESSONS-RETIRED.md"] = """# Retired lessons and rules

A lesson or a rule leaves the Active section or the rules table only with a row here.

### Retired lessons

| Lesson | Last seen | Reason | Evidence | Date |
|---|---|---|---|---|
| The old todo cap | 2026-11-20 | non-core: the cap moved into the checker. | `docs/demo.md` | 2026-11-20 |

### Retired rules

| Rule | Original executor | Reason | Evidence | Date |
|---|---|---|---|---|
| Retired rule one | `scripts/demo.sh` | Merged into the checker. | `docs/demo.md` | 2026-11-20 |
"""

FILES["loop/LESSONS-RULES.lock"] = """# active rule name baseline: keep in step with the rules table
The hook pair passes its smoke test
The inbox cap is enforced
The prose-only rule stays prose
Retired rule one
"""

FILES["loop/STATE.md"] = """# Loop Recovery Snapshot

## Current Checkpoint
- The current unit is 001.1 and its candidate is on the tree.
- **Next bounded action:** run the fixture gate.
"""

FILES["loop/TODO.md"] = """# Deferred work

| Capability | Activation evidence | Initial state |
|---|---|---|
| A deferred capability | the evidence it needs | not started |
"""

FILES["loop/VERIFIERS.md"] = """# Verifiers

## Global gates

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | root regression | `scripts/demo.sh` |
| ACTIVE | shell check | `test -z "x"` |

## demo-verifier

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | unit gate | `scripts/demo.sh` |

## product-reentry

| Status | Purpose | Command |
|---|---|---|
| ACTIVE | reentry check | `scripts/demo.sh` |
"""

FILES["loop/hooks/pretool.sh"] = """#!/usr/bin/env bash
# The fixture's stand-in for the hook surface.
exit 0
"""

FILES["scripts/demo.sh"] = """#!/usr/bin/env bash
# The fixture's stand-in executor.
exit 0
"""

FILES["specs/demo/spec.md"] = """# Demo contract

The fixture's behaviour contract.
"""

FILES["specs/demo/tasks.md"] = """# Demo evidence

The fixture's evidence location.
"""

FILES["web/e2e/fixtures.ts"] = """// The fixture's stand-in for the e2e surface.
export const fixture = true;
"""


def build():
    if os.path.isdir(ROOT):
        shutil.rmtree(ROOT)
    for relative, text in sorted(FILES.items()):
        path = os.path.join(ROOT, relative)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as fh:
            fh.write(text)
    # the checker under test, byte for byte
    shutil.copyfile(os.path.join(REPO, "loop/check-loop.py"), os.path.join(ROOT, "loop/check-loop.py"))
    os.chmod(os.path.join(ROOT, "loop/check-loop.py"), 0o755)
    os.chmod(os.path.join(ROOT, "loop/hooks/pretool.sh"), 0o755)
    os.chmod(os.path.join(ROOT, "scripts/demo.sh"), 0o755)


def md5s():
    out = []
    for base, dirs, files in os.walk(ROOT):
        dirs.sort()
        for name in sorted(files):
            full = os.path.join(base, name)
            rel = os.path.relpath(full, ROOT)
            with open(full, "rb") as fh:
                digest = hashlib.md5(fh.read()).hexdigest()
            out.append((rel, digest))
    return sorted(out)


if __name__ == "__main__":
    build()
    if "--md5" in sys.argv:
        for rel, digest in md5s():
            print("| `%s` | `%s` |" % (rel, digest))
    else:
        print("fixture built at", ROOT)

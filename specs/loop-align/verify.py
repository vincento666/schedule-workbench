#!/usr/bin/env python3
"""Check the loop-align evidence without modifying the tree.

    python3 specs/loop-align/verify.py [--root DIR] [--base COMMIT] [--today DATE]
"""

import argparse
import re
import subprocess
import sys
from pathlib import Path

DEFAULT_BASE = "0ca8588"
DEFAULT_TODAY = "2026-12-15"

ALWAYS_READ = ("AGENTS.md", "loop/README.md", "loop/CURRENT.md")
ALWAYS_READ_CAP = 6000
PACK_CAP = 1000
ROLES = ("orchestrator", "builder", "checker", "reviewer")

ARCHIVES = (
    "loop/RATIONALE.md",
    "loop/CURRENT-HISTORY.md",
    "loop/VERIFIERS-ARCHIVE.md",
    "loop/TODO-ARCHIVE.md",
)

OLD_READ_SURFACE = (
    "AGENTS.md",
    "loop/README.md",
    "loop/FLOW.md",
    "loop/agents/builder.md",
    "loop/agents/checker.md",
    "loop/agents/reviewer.md",
    "loop/CURRENT.md",
    "loop/VERIFIERS.md",
    "loop/TODO.md",
    "loop/LESSONS.md",
    "loop/spec-flow.md",
    "loop/repowiki/README.md",
    "loop/hooks/README.md",
)

STABLE_CURRENT_FIELDS = (
    "project",
    "mode",
    "shape",
    "readiness_level",
    "contract",
    "contract_anchor",
    "current_unit",
    "state",
    "status",
    "verifier",
    "verifier_anchor",
    "branch",
    "base",
    "merge_target",
    "evidence_location",
)

NEXT_MARKERS = (
    "013.1 CLOSED",
    "013.2 OPEN",
    "no Active Lessons prune",
    "3210",
    "3211",
    "no Playwright while a Builder runs",
)

FLOW_CHAIN = (
    "Open Loop -> Contract (+ verification contract) -> independent contract check -> human accepts "
    "-> Apply (TDD slices) -> gates -> independent verification + mutation + real-app/UAT "
    "-> two-axis review -> Learning Gate -> close -> next / stop"
)

REQUIRED_MARKERS = {
    "AGENTS.md": ("loop/VERIFICATION.md", "loop/FLOW.md", "CURRENT.md", "Resume Gate"),
    "loop/README.md": ("Resume Gate", "FLOW.md", "VERIFICATION.md", "context-pack.sh"),
    "loop/FLOW.md": (
        "Contract check",
        "independent contract check",
        "human accepts",
        "two-axis review",
        "Learning Gate",
        "UAT",
        "Stops and autonomy",
        "Roles",
    ),
    "loop/VERIFICATION.md": (
        "main token investment",
        "prefer executable constraints",
        "feature map",
        "Bad methods",
        "Evidence:",
        "One mutation per bad method",
        "real-app",
        "confirms the handoff fingerprint",
        "not from X",
        "always-false assertion",
    ),
}

ALLOWED_PATHS = {
    "AGENTS.md",
    "loop/README.md",
    "loop/FLOW.md",
    "loop/VERIFICATION.md",
    "loop/CURRENT.md",
    "loop/VERIFIERS.md",
    "loop/LESSONS.md",
    "loop/TODO.md",
    "loop/spec-flow.md",
    "loop/repowiki/README.md",
    "loop/hooks/README.md",
    "loop/context-pack.sh",
    "loop/check-loop.py",
    "loop/RATIONALE.md",
    "loop/CURRENT-HISTORY.md",
    "loop/VERIFIERS-ARCHIVE.md",
    "loop/TODO-ARCHIVE.md",
    "loop/agents/builder.md",
    "loop/agents/checker.md",
    "loop/agents/reviewer.md",
    "specs/loop-align/spec.md",
    "specs/loop-align/verify.py",
    "specs/loop-align/red-proofs.py",
    "specs/loop-align/report.md",
    "specs/loop-align/review.md",
    "specs/loop-align/checker.md",
}


def run(root, args):
    process = subprocess.run(
        args,
        cwd=str(root),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    return process.returncode, process.stdout, process.stderr


def show(root, commit, rel_path):
    code, out, err = run(root, ["git", "show", f"{commit}:{rel_path}"])
    if code != 0:
        raise RuntimeError(f"git show {commit}:{rel_path} failed: {err.strip()}")
    return out


def fields(text):
    found = {}
    for line in text.splitlines():
        if ":" not in line or line.startswith((" ", "\t", "#", "-")):
            continue
        key, value = line.split(":", 1)
        if key and key.replace("_", "").isalnum():
            found[key] = value.strip()
    return found


def read(root, rel_path):
    return (root / rel_path).read_text(encoding="utf-8")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--root", default=".")
    parser.add_argument("--base", default=DEFAULT_BASE)
    parser.add_argument("--today", default=DEFAULT_TODAY)
    args = parser.parse_args()

    root = Path(args.root).resolve()
    failures = []

    def check(label, condition, detail=""):
        if condition:
            print(f"PASS {label}" + (f" — {detail}" if detail else ""))
        else:
            print(f"FAIL {label}" + (f" — {detail}" if detail else ""))
            failures.append(label)

    code, out, _ = run(root, ["git", "rev-parse", "--verify", f"{args.base}^{{commit}}"])
    if code != 0:
        print(f"FAIL base commit {args.base} does not resolve", file=sys.stderr)
        return 2

    # Scope: only the harness and its new contract directory.
    changed = set()
    code, out, _ = run(root, ["git", "diff", "--name-only", args.base, "--"])
    if code == 0:
        changed.update(line for line in out.splitlines() if line)
    code, out, _ = run(root, ["git", "ls-files", "--others", "--exclude-standard"])
    if code == 0:
        changed.update(line for line in out.splitlines() if line)
    bad = sorted(path for path in changed if path not in ALLOWED_PATHS)
    check("diff stays inside the harness and specs/loop-align", not bad, ", ".join(bad))
    noisy = sorted(path for path in changed if "__pycache__" in path or path.endswith(".pyc"))
    check("no Python cache artifact", not noisy, ", ".join(noisy))

    # The live product pointer must not move.
    base_current = fields(show(root, args.base, "loop/CURRENT.md"))
    now_current = fields(read(root, "loop/CURRENT.md"))
    moved = [
        name
        for name in STABLE_CURRENT_FIELDS
        if base_current.get(name) != now_current.get(name)
    ]
    check("CURRENT identity fields preserve the open 013.2 pointer", not moved, ", ".join(moved))
    next_text = now_current.get("next", "")
    missing_next = [marker for marker in NEXT_MARKERS if marker not in next_text]
    check("CURRENT next preserves the latest product progress", not missing_next, ", ".join(missing_next))
    frozen = now_current.get("frozen_scope", "")
    frozen_markers = (
        "stageId",
        "wipLimit",
        "schemaVersion",
        "members",
        "filters",
        "search",
        "archiving",
        "persisted card rank",
        "docs/prd",
        "dnd-kit's `over`",
    )
    missing_frozen = [marker for marker in frozen_markers if marker not in frozen]
    check("CURRENT frozen_scope keeps the critical exclusions", not missing_frozen, ", ".join(missing_frozen))
    readme = read(root, "loop/README.md")
    check(
        "the AGENTS Resume Gate pointer resolves",
        "## Resume Gate" in readme and "Resume Gate" in read(root, "AGENTS.md"),
    )
    check(
        "VERIFIERS points at the archived prose section",
        "loop/VERIFIERS-ARCHIVE.md` § 2026-12-14" in read(root, "loop/VERIFIERS.md"),
    )

    # Every old read-surface file is preserved verbatim in an archive.
    archive_text = {
        path: read(root, path)
        for path in ARCHIVES
        if (root / path).is_file()
    }
    missing_archives = []
    for path in OLD_READ_SURFACE:
        old_text = show(root, args.base, path)
        if not any(old_text in text for text in archive_text.values()):
            missing_archives.append(path)
    check(
        "every old read-surface file is verbatim in an archive",
        not missing_archives,
        ", ".join(missing_archives),
    )

    # The read surface and the pack are small.
    old_total = sum(len(show(root, args.base, path).encode("utf-8")) for path in ALWAYS_READ)
    new_total = sum(len((root / path).read_bytes()) for path in ALWAYS_READ)
    check(
        "always-read surface is at most 6000 B",
        new_total <= ALWAYS_READ_CAP,
        f"{new_total} B (was {old_total} B; cap {ALWAYS_READ_CAP})",
    )
    for role in ROLES:
        code, out, _ = run(root, ["loop/context-pack.sh", "--role", role])
        size = len(out.encode("utf-8"))
        check(
            f"context pack {role} is at most 1000 B",
            code == 0 and size <= PACK_CAP,
            f"{size} B",
        )
        match = re.search(r"^diff_fingerprint: ([0-9a-f]{64})$", out, re.MULTILINE)
        check(f"context pack {role} carries the review fingerprint", bool(match))

    # The checker's caps, shapes and process-growth guard must be green.
    code, out, err = run(
        root,
        [
            sys.executable,
            "loop/check-loop.py",
            "--today",
            args.today,
            "--growth-base",
            args.base,
            "--require-nonpositive-growth",
        ],
    )
    check(
        "check-loop with growth guard is green",
        code == 0,
        (out.strip() or err.strip()).splitlines()[-1] if (out.strip() or err.strip()) else "no output",
    )

    # The mechanism words must still be in the files that carry them.
    missing_markers = []
    for path, markers in REQUIRED_MARKERS.items():
        text = " ".join(read(root, path).split())
        for marker in markers:
            if " ".join(marker.split()) not in text:
                missing_markers.append(f"{path}: {marker}")
    check("the flow and verification mechanisms are present", not missing_markers, "; ".join(missing_markers))
    flow_text = read(root, "loop/FLOW.md")
    flow_start = flow_text.find("## Flow")
    flow_open = flow_text.find("```text", flow_start)
    flow_close = flow_text.find("```", flow_open + len("```text"))
    flow_chain = " ".join(flow_text[flow_open + len("```text"):flow_close].split())
    check(
        "the FLOW sequence is the ordered chain",
        flow_start >= 0 and flow_open >= 0 and flow_close > flow_open and flow_chain == FLOW_CHAIN,
        flow_chain,
    )

    code, out, err = run(root, ["loop/hooks/test-hooks.sh"])
    check(
        "hook smoke test",
        code == 0 and "PASS loop hook and context-pack smoke tests" in out,
        (out.strip() or err.strip()).splitlines()[-1] if (out.strip() or err.strip()) else "no output",
    )
    report = root / "specs/loop-align/report.md"
    report_text = report.read_text(encoding="utf-8") if report.is_file() else ""
    report_lines = report_text.splitlines()
    final_heading = "## Final Checker and Reviewer verdict"
    final_start = next(
        (index for index, line in enumerate(report_lines) if line.strip() == final_heading),
        None,
    )
    final_lines = []
    if final_start is not None:
        for line in report_lines[final_start + 1 :]:
            if line.startswith("## "):
                break
            final_lines.append(line)
    final_section = "\n".join(final_lines)
    check(
        "the Gate Report exists and has final Checker and Reviewer verdicts",
        bool(report_text.strip())
        and final_start is not None
        and "PENDING" not in final_section
        and "Checker: ALL GREEN" in final_section
        and "Reviewer: PASS" in final_section,
    )

    if failures:
        print("\nFAILED: " + "; ".join(failures))
        return 1
    print("\nloop-align evidence: all checks passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Re-run the 013.2 mutation proofs against the final pin files, out of tree.

Only the scratch copy is mutated. The main worktree is read-only for product files.
"""
import argparse
import hashlib
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

MAIN = Path("/Users/vincento/work/develop/schedule-workbench")
COPY = Path("/tmp/schedule-workbench-0132-mutations-20261215")
EVID = MAIN / "specs/013-board-view/evidence/0132-final-mutations"
PIN_CORE = "tests/core/stage-wip-limit.test.ts"
PIN_E2E = "web/e2e/board-move.spec.ts"
PIN_MD5 = {
    PIN_CORE: "02c7463cdb5ac6a7f2116e5ff52af650",
    PIN_E2E: "5d8335ef7d3abb6076a9ef539d47cd18",
}

MUTS = {
    "MC4": {
        "kind": "core", "file": "packages/core/src/domain/stage.ts",
        "edit": "stage schema loses the positivity rule",
        "old": 'wipLimit: z.number().int().positive().optional(),',
        "new": 'wipLimit: z.number().int().optional(),',
        "expect": "013.2 stageSchema carries an optional positive-integer wipLimit",
    },
    "MC5": {
        "kind": "core", "file": "packages/core/src/application/schedule-service.ts",
        "edit": "workspace reader keeps only id/title/colorToken of each stage",
        "old": 'async function readWorkspaceFile(root: string): Promise<Workspace> {\n  return workspaceSchema.parse(await readJson(join(root, "workspace.json")));\n}',
        "new": 'async function readWorkspaceFile(root: string): Promise<Workspace> {\n  const workspace = workspaceSchema.parse(await readJson(join(root, "workspace.json")));\n  return {\n    ...workspace,\n    ...(workspace.stages\n      ? {\n          stages: workspace.stages.map(({ id, title, colorToken }) => ({ id, title, colorToken })),\n        }\n      : {}),\n  };\n}',
        "expect": "013.2 a workspace file without the field parses unchanged",
    },
    "MC6": {
        "kind": "core", "file": "packages/core/src/application/schedule-service.ts",
        "edit": "clearing the limit becomes a no-op",
        "old": '      ? stageSchema.parse(removeOptionalField(existing, "wipLimit"))',
        "new": '      ? existing',
        "expect": "013.2 the limit can be set and cleared through the stage service",
    },
    "MC7": {
        "kind": "core", "file": "packages/core/src/application/schedule-service.ts",
        "edit": "manual-review clause is shorted out for an ai actor",
        "old": '  if (workspace.aiWritePolicy === "manual_each") {',
        "new": '  if (workspace.aiWritePolicy === "manual_each" && false) {',
        "expect": "the move's shape written by an actor of ai under manual_each stays a PENDING proposal",
    },
    "MC8": {
        "kind": "core", "file": "packages/core/src/application/schedule-service.ts",
        "edit": "assignee referential rule is replaced by a bare type check",
        "old": '  const members = workspace.members ?? [];\n  z.object({\n    assigneeId: z\n      .string()\n      .refine(\n        (id) => members.some((member) => member.id === id),\n        { message: "assigneeId must reference a member that exists in this workspace" },\n      ),\n  }).parse({ assigneeId });',
        "new": '  const members = workspace.members ?? [];\n  void members;\n  z.object({ assigneeId: z.string() }).parse({ assigneeId });',
        "expect": "013.2 the assignee referential rule still rejects a dangling reference",
    },
    "ME1": {
        "kind": "e2e", "file": "web/app/prototype/workspace.tsx",
        "edit": "the move writes assigneeId and timelineRank beside stageId",
        "old": '    const ok = await adapter.updateNode(itemId, { stageId });',
        "new": '    const ok = await adapter.updateNode(itemId, {\n      stageId,\n      assigneeId: (node as { assigneeId?: string }).assigneeId,\n      timelineRank: (node as { timelineRank?: string }).timelineRank,\n    } as { stageId: string | null });',
        "expect": "013.2 a move writes only stageId",
    },
    "ME2": {
        "kind": "e2e", "file": "web/app/lib/board-view.ts",
        "edit": "pointer landing always returns the first column",
        "old": '  for (const box of boxes) {\n    if (\n      input.x >= box.left &&\n      input.x <= box.right &&\n      input.y >= box.top &&\n      input.y <= box.bottom\n    ) {\n      return box.id;\n    }\n  }\n  return null;',
        "new": '  if (boxes.length > 0) return boxes[0]!.id;\n  return null;',
        "expect": "013.2 the pointer's landing preview IS where the drop lands",
    },
    "ME3": {
        "kind": "e2e", "file": "web/app/components/board-view.tsx",
        "edit": "ArrowRight maps to no direction",
        "old": '    const direction = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;',
        "new": '    const direction = event.key === "ArrowLeft" ? -1 : 0;',
        "expect": "013.2 the keyboard moves a card",
    },
    "ME4": {
        "kind": "e2e", "file": "web/app/components/board-view.tsx",
        "edit": "catch-all column sends its own id instead of explicit null",
        "old": '    onMoveCard(itemId, columnId === UNCLASSIFIED_COLUMN_ID ? null : columnId);',
        "new": '    onMoveCard(itemId, columnId);',
        "expect": "013.2 a card can be moved into the catch-all column",
    },
    "ME5": {
        "kind": "e2e", "file": "web/app/prototype/workspace.tsx",
        "edit": "the move stops pushing its undo snapshot",
        "old": '    const previous = nodesRef.current;\n    pushUndo({',
        "new": '    const previous = nodesRef.current;\n    void ({',
        "expect": "013.2 a card move is undoable",
    },
    "ME6": {
        "kind": "e2e", "file": "web/app/lib/board-view.ts",
        "edit": "over-limit emphasis becomes inclusive",
        "old": '    column.overLimit = column.wipLimit !== undefined && column.count > column.wipLimit;',
        "new": '    column.overLimit = column.wipLimit !== undefined && column.count >= column.wipLimit;',
        "expect": "013.2 a stage without wipLimit renders exactly as 013.1 rendered",
    },
    "ME7": {
        "kind": "e2e", "file": "web/app/api/stages/[id]/route.ts",
        "edit": "the stage id route stops refusing a non-positive limit",
        "old": '        body.wipLimit <= 0',
        "new": '        false',
        "expect": "013.2 an invalid wipLimit is rejected",
    },
    "ME8": {
        "kind": "e2e", "file": "web/app/components/stage-manager.tsx",
        "edit": "emptying the panel field stops clearing the limit",
        "old": '    if (trimmed === "") {\n      void onSetLimit(stage.id, null);\n      return;\n    }',
        "new": '    if (trimmed === "") {\n      return;\n    }',
        "expect": "013.2 the EXISTING 阶段 surface sets and clears the limit",
    },
    "ME9": {
        "kind": "e2e", "file": "web/app/components/board-view.tsx",
        "edit": "the board grows an ordering control of its own",
        "old": '    <section role="region" aria-label={strings.boardView.regionLabel} className="board-view">\n',
        "new": '    <section role="region" aria-label={strings.boardView.regionLabel} className="board-view">\n      <button type="button" aria-label="排序">排序</button>\n',
        "expect": "013.2 the board adds no ordering mechanism",
    },
}

def md5_bytes(data: bytes) -> str:
    return hashlib.md5(data).hexdigest()

def md5_file(path: Path) -> str:
    return md5_bytes(path.read_bytes())

def pids_on(port: int):
    p = subprocess.run(["lsof", "-nP", "-ti", f"tcp:{port}"], capture_output=True, text=True)
    return [int(x) for x in p.stdout.split() if x.strip().isdigit()]

def clean_port(port: int, label: str):
    for _ in range(10):
        pids = pids_on(port)
        if not pids:
            return
        time.sleep(0.5)
    pids = pids_on(port)
    if pids:
        print(f"{label}: killing stale port-{port} PID(s) {pids}")
        for pid in pids:
            subprocess.run(["kill", str(pid)], check=False)
        time.sleep(1)
    if pids_on(port):
        raise RuntimeError(f"port {port} still occupied after cleanup")

def run(cmd, timeout):
    return subprocess.run(
        cmd, cwd=str(COPY), stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        text=True, timeout=timeout,
    )

def one(name, args):
    m = MUTS[name]
    main_file = MAIN / m["file"]
    copy_file = COPY / m["file"]
    original = main_file.read_bytes()
    before = md5_bytes(original)
    text = original.decode("utf-8")
    if text.count(m["old"]) != 1:
        raise RuntimeError(f"{name}: replacement target count is {text.count(m['old'])}")
    mutated = text.replace(m["old"], m["new"], 1).encode("utf-8")
    copy_file.write_bytes(mutated)
    mutated_md5 = md5_bytes(mutated)
    print(f"RUN {name}: {m['edit']} ({before} -> {mutated_md5})", flush=True)
    result = None
    build_note = "n/a"
    try:
        if m["kind"] == "core":
            build = run(["pnpm", "--filter", "@schedule-workbench/core", "run", "build"], 300)
            build_note = f"build exit {build.returncode}"
            if build.returncode != 0:
                raise RuntimeError(f"{name}: core build failed\n{build.stdout}")
            result = run(["pnpm", "exec", "vitest", "run", PIN_CORE], 300)
        else:
            clean_port(3211, name)
            result = run(["pnpm", "--filter", "web", "exec", "playwright", "test", "e2e/board-move.spec.ts"], 1200)
            clean_port(3211, name + " postcheck")
        log_name = f"mutation-{name}-final.txt"
        log_path = args.evidence_dir / log_name
        log_path.write_text(result.stdout, encoding="utf-8")
        after = md5_bytes(original)
        if after != before:
            raise RuntimeError(f"{name}: before/after mismatch {before} != {after}")
        marker = "×" if m["kind"] == "core" else "✘"
        if result.returncode == 0:
            raise RuntimeError(f"{name}: mutation stayed green")
        if not re.search(marker + r"[^\n]*" + re.escape(m["expect"]), result.stdout):
            raise RuntimeError(f"{name}: expected failing test not found: {m['expect']}")
        if m["kind"] == "e2e" and "Failed to compile" in result.stdout:
            raise RuntimeError(f"{name}: e2e failed at compile, not at an assertion")
        if m["kind"] == "core" and ("Failed to resolve import" in result.stdout or "Cannot find module" in result.stdout):
            raise RuntimeError(f"{name}: core failed at resolution, not at an assertion")
        print(f"PASS {name}: exit {result.returncode}, {m['expect']}", flush=True)
    finally:
        copy_file.write_bytes(original)
        if md5_file(copy_file) != before:
            raise RuntimeError(f"{name}: restore failed")
        if m["kind"] == "core":
            restored = run(["pnpm", "--filter", "@schedule-workbench/core", "run", "build"], 300)
            if restored.returncode != 0:
                raise RuntimeError(f"{name}: core restore build failed\n{restored.stdout}")
    with (args.evidence_dir / "md5-receipts.txt").open("a", encoding="utf-8") as fh:
        fh.write(f"{name}\t{m['kind']}\t{m['file']}\t{before}\t{mutated_md5}\t{before}\t{result.returncode}\t{m['edit']}\n")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--ids", default="")
    parser.add_argument("--evidence-dir", default=str(EVID))
    args = parser.parse_args()
    args.evidence_dir = Path(args.evidence_dir)
    args.evidence_dir.mkdir(parents=True, exist_ok=True)

    for path, expected in PIN_MD5.items():
        if md5_file(COPY / path) != expected or md5_file(MAIN / path) != expected:
            raise SystemExit(f"pin md5 mismatch for {path}")
    if not (args.evidence_dir / "md5-receipts.txt").exists():
        (args.evidence_dir / "md5-receipts.txt").write_text(
            "id\tkind\tfile\tbefore_md5\tmutated_md5\tafter_md5\texit\tedit\n", encoding="utf-8"
        )
    ids = [x for x in args.ids.split(",") if x] or list(MUTS)
    for name in ids:
        if name not in MUTS:
            raise SystemExit(f"unknown mutation {name}")
        one(name, args)
    print("all requested mutations completed", flush=True)

if __name__ == "__main__":
    main()

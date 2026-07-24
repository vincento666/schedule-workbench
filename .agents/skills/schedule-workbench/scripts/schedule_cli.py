#!/usr/bin/env python3
"""Run the project CLI while preserving its JSON-only stdout contract."""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--project-root", type=Path)
    parser.add_argument("cli_args", nargs=argparse.REMAINDER)
    parsed = parser.parse_args()

    project_root = (
        parsed.project_root.resolve()
        if parsed.project_root
        else Path(__file__).resolve().parents[4]
    )
    cli_args = parsed.cli_args
    if cli_args[:1] == ["--"]:
        cli_args = cli_args[1:]
    if not cli_args:
        parser.error("provide CLI arguments after --")

    node = shutil.which("node")
    if node is None:
        parser.error("node is required")

    result = subprocess.run(
        [
            node,
            "--import",
            "tsx",
            str(project_root / "src/cli/main.ts"),
            *cli_args,
        ],
        cwd=project_root,
        check=False,
    )
    return result.returncode


if __name__ == "__main__":
    sys.exit(main())

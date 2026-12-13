#!/usr/bin/env bash
# Red-proof sweep for loop/check-loop.py.
#
#   bash specs/loop-harness-refactor/harness/run.sh            # full sweep + the case table
#   bash specs/loop-harness-refactor/harness/run.sh --only C42 # one case
#   bash specs/loop-harness-refactor/harness/run.sh --json out.json
#
# Rebuilds the tree copies under $LOOP_SWEEP_SCRATCH/work (default
# /tmp/loop-sweep/work) from $LOOP_HARNESS_REPO (default the branch worktree),
# runs every case against the copy and prints the coverage table.
# Writes NOTHING inside the repository.
set -u
cd "$(dirname "$0")"
exec python3 sweep.py --md "$@"

import { spawnSync } from "node:child_process";
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const wrapperPath = join(
  projectRoot,
  ".agents/skills/schedule-workbench/scripts/schedule_cli.py",
);

// The wrapper is a Python script, and the interpreter's name is platform
// specific: Windows has no `python3` alias (python.org ships `python`, plus the
// `py` launcher), while POSIX images usually only ship `python3`. Probe the
// candidates and use the first that actually runs; if none does, fail loudly
// rather than skipping — the wrapper staying callable is the claim under test.
const PYTHON_CANDIDATES =
  process.platform === "win32" ? ["python", "py", "python3"] : ["python3", "python"];

function pythonInterpreter(): string {
  for (const candidate of PYTHON_CANDIDATES) {
    const probe = spawnSync(candidate, ["--version"], { encoding: "utf8" });
    if (probe.status === 0) {
      return candidate;
    }
  }
  throw new Error(
    `no Python interpreter found on PATH (tried: ${PYTHON_CANDIDATES.join(", ")})`,
  );
}

test("project skill wrapper returns the CLI JSON without package-manager noise", async () => {
  const tempRoot = await mkdtemp(join(tmpdir(), "schedule-skill-"));
  const workspaceRoot = join(tempRoot, "workspace");

  const result = spawnSync(
    pythonInterpreter(),
    [
      wrapperPath,
      "--project-root",
      projectRoot,
      "--",
      "workspace",
      "init",
      "--root",
      workspaceRoot,
    ],
    { cwd: projectRoot, encoding: "utf8" },
  );

  expect(result.status, result.stderr).toBe(0);
  expect(JSON.parse(result.stdout)).toMatchObject({
    ok: true,
    workspace: { aiWritePolicy: "manual_each" },
  });
});

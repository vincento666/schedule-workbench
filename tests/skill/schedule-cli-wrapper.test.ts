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

test("project skill wrapper returns the CLI JSON without package-manager noise", async () => {
  const tempRoot = await mkdtemp(join(tmpdir(), "schedule-skill-"));
  const workspaceRoot = join(tempRoot, "workspace");

  const result = spawnSync(
    "python3",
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

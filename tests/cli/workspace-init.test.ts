import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, readdir, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, test } from "vitest";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const cliPath = join(projectRoot, "src/cli/main.ts");

function runCli(args: string[]) {
  return spawnSync(process.execPath, ["--import", "tsx", cliPath, ...args], {
    cwd: projectRoot,
    encoding: "utf8",
  });
}

describe("workspace init", () => {
  test("creates the canonical JSON directory layout with manual AI approval by default", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");

    const result = runCli([
      "workspace",
      "init",
      "--root",
      workspaceRoot,
      "--name",
      "My Schedule",
      "--timezone",
      "Asia/Shanghai",
    ]);

    expect(result.status, result.stderr).toBe(0);
    expect(JSON.parse(result.stdout)).toMatchObject({
      ok: true,
      workspace: {
        name: "My Schedule",
        defaultTimeZone: "Asia/Shanghai",
        aiWritePolicy: "manual_each",
        schemaVersion: 1,
      },
    });

    const workspace = JSON.parse(
      await readFile(join(workspaceRoot, "workspace.json"), "utf8"),
    );
    expect(workspace).toMatchObject({
      name: "My Schedule",
      defaultTimeZone: "Asia/Shanghai",
      aiWritePolicy: "manual_each",
      schemaVersion: 1,
      version: 1,
    });

    for (const directory of ["projects", "items", "proposals", "audit"]) {
      expect((await stat(join(workspaceRoot, directory))).isDirectory()).toBe(true);
    }
  });

  test("refuses to reinitialize an existing workspace", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");
    expect(
      runCli(["workspace", "init", "--root", workspaceRoot]).status,
    ).toBe(0);
    expect(
      runCli([
        "policy",
        "set",
        "--root",
        workspaceRoot,
        "--mode",
        "auto_apply",
      ]).status,
    ).toBe(0);

    const secondInit = runCli([
      "workspace",
      "init",
      "--root",
      workspaceRoot,
    ]);

    expect(secondInit.status).not.toBe(0);
    expect(JSON.parse(secondInit.stderr)).toMatchObject({
      ok: false,
      error: expect.stringContaining("already exists"),
    });
    expect(
      JSON.parse(
        await readFile(join(workspaceRoot, "workspace.json"), "utf8"),
      ),
    ).toMatchObject({ aiWritePolicy: "auto_apply", version: 2 });
  });

  test("rejects an unsupported IANA time zone without creating a workspace", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");

    const result = runCli([
      "workspace",
      "init",
      "--root",
      workspaceRoot,
      "--timezone",
      "Not/ARealZone",
    ]);

    expect(result.status).not.toBe(0);
    expect(JSON.parse(result.stderr)).toMatchObject({
      ok: false,
      error: expect.stringMatching(/time zone/i),
    });
    await expect(
      stat(join(workspaceRoot, "workspace.json")),
    ).rejects.toMatchObject({ code: "ENOENT" });
  });
});

describe("manual AI writes", () => {
  test("shows a pending proposal without changing canonical item files", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");
    expect(
      runCli(["workspace", "init", "--root", workspaceRoot]).status,
    ).toBe(0);

    const putResult = runCli([
      "item",
      "put",
      "--root",
      workspaceRoot,
      "--actor",
      "ai",
      "--json",
      JSON.stringify({
        id: "item-1",
        title: "Draft launch brief",
        kind: "milestone",
        plainDate: "2026-07-24",
      }),
    ]);

    expect(putResult.status, putResult.stderr).toBe(0);
    const pendingResult = JSON.parse(putResult.stdout);
    expect(pendingResult).toMatchObject({
      ok: true,
      status: "pending",
      record: {
        id: "item-1",
        title: "Draft launch brief",
        plainDate: "2026-07-24",
      },
    });
    expect(pendingResult.proposalId).toEqual(expect.any(String));
    expect(pendingResult.operationId).toEqual(expect.any(String));

    await expect(
      readFile(join(workspaceRoot, "items", "item-1.json"), "utf8"),
    ).rejects.toMatchObject({ code: "ENOENT" });

    const listResult = runCli([
      "item",
      "list",
      "--root",
      workspaceRoot,
      "--include-proposals",
    ]);
    expect(listResult.status, listResult.stderr).toBe(0);
    expect(JSON.parse(listResult.stdout)).toMatchObject({
      ok: true,
      canonical: [],
      pending: [
        {
          proposalId: pendingResult.proposalId,
          operationId: pendingResult.operationId,
          record: {
            id: "item-1",
            title: "Draft launch brief",
          },
        },
      ],
    });
  });

  test("writes one pending operation to canonical JSON only after approval", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");
    expect(
      runCli(["workspace", "init", "--root", workspaceRoot]).status,
    ).toBe(0);

    const pending = JSON.parse(
      runCli([
        "item",
        "put",
        "--root",
        workspaceRoot,
        "--actor",
        "ai",
        "--json",
        JSON.stringify({
          id: "item-approve",
          title: "Approve this milestone",
          kind: "milestone",
          plainDate: "2026-07-25",
        }),
      ]).stdout,
    );

    const approveResult = runCli([
      "proposal",
      "approve",
      "--root",
      workspaceRoot,
      "--proposal",
      pending.proposalId,
      "--operation",
      pending.operationId,
    ]);

    expect(approveResult.status, approveResult.stderr).toBe(0);
    expect(JSON.parse(approveResult.stdout)).toMatchObject({
      ok: true,
      status: "applied",
      proposalId: pending.proposalId,
      operationId: pending.operationId,
      record: {
        id: "item-approve",
        title: "Approve this milestone",
      },
    });

    const canonical = JSON.parse(
      await readFile(
        join(workspaceRoot, "items", "item-approve.json"),
        "utf8",
      ),
    );
    expect(canonical).toMatchObject({
      id: "item-approve",
      title: "Approve this milestone",
    });

    const proposal = JSON.parse(
      await readFile(
        join(workspaceRoot, "proposals", `${pending.proposalId}.json`),
        "utf8",
      ),
    );
    expect(proposal).toMatchObject({
      state: "applied",
      operations: [{ id: pending.operationId, state: "applied" }],
    });
  });

  test("records an audit event when a pending AI operation is approved", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");
    expect(
      runCli(["workspace", "init", "--root", workspaceRoot]).status,
    ).toBe(0);
    const pending = JSON.parse(
      runCli([
        "item",
        "put",
        "--root",
        workspaceRoot,
        "--actor",
        "ai",
        "--json",
        JSON.stringify({
          id: "manual-audit-item",
          title: "Manual approval audit",
          kind: "milestone",
          plainDate: "2026-07-25",
        }),
      ]).stdout,
    );
    expect(
      runCli([
        "proposal",
        "approve",
        "--root",
        workspaceRoot,
        "--proposal",
        pending.proposalId,
        "--operation",
        pending.operationId,
      ]).status,
    ).toBe(0);

    const months = await readdir(join(workspaceRoot, "audit"));
    expect(months).toHaveLength(1);
    const events = await readdir(join(workspaceRoot, "audit", months[0]!));
    expect(events).toHaveLength(1);
    expect(
      JSON.parse(
        await readFile(
          join(workspaceRoot, "audit", months[0]!, events[0]!),
          "utf8",
        ),
      ),
    ).toMatchObject({
      actor: "ai",
      action: "put_item",
      policy: "manual_each",
      after: { id: "manual-audit-item" },
    });
  });

  test("rejects approval when a human changed the canonical item after proposal", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");
    expect(
      runCli(["workspace", "init", "--root", workspaceRoot]).status,
    ).toBe(0);
    expect(
      runCli([
        "item",
        "put",
        "--root",
        workspaceRoot,
        "--actor",
        "human",
        "--json",
        JSON.stringify({
          id: "conflict-item",
          title: "Original",
          kind: "task",
          plainDate: "2026-07-25",
        }),
      ]).status,
    ).toBe(0);
    const pending = JSON.parse(
      runCli([
        "item",
        "put",
        "--root",
        workspaceRoot,
        "--actor",
        "ai",
        "--json",
        JSON.stringify({
          id: "conflict-item",
          title: "AI proposal",
          kind: "task",
          plainDate: "2026-07-26",
        }),
      ]).stdout,
    );
    expect(
      runCli([
        "item",
        "put",
        "--root",
        workspaceRoot,
        "--actor",
        "human",
        "--json",
        JSON.stringify({
          id: "conflict-item",
          title: "Human revision",
          kind: "task",
          plainDate: "2026-07-27",
        }),
      ]).status,
    ).toBe(0);

    const approval = runCli([
      "proposal",
      "approve",
      "--root",
      workspaceRoot,
      "--proposal",
      pending.proposalId,
      "--operation",
      pending.operationId,
    ]);

    expect(approval.status).not.toBe(0);
    expect(JSON.parse(approval.stderr)).toMatchObject({
      ok: false,
      error: expect.stringContaining("version conflict"),
    });
    expect(
      JSON.parse(
        await readFile(
          join(workspaceRoot, "items", "conflict-item.json"),
          "utf8",
        ),
      ),
    ).toMatchObject({
      title: "Human revision",
      plainDate: "2026-07-27",
      version: 2,
    });
  });
});

describe("human writes", () => {
  test("writes directly to canonical JSON while AI is in manual mode", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");
    expect(
      runCli(["workspace", "init", "--root", workspaceRoot]).status,
    ).toBe(0);

    const putResult = runCli([
      "item",
      "put",
      "--root",
      workspaceRoot,
      "--actor",
      "human",
      "--json",
      JSON.stringify({
        id: "human-item",
        title: "Human edit",
        kind: "task",
        plainDate: "2026-07-26",
      }),
    ]);

    expect(putResult.status, putResult.stderr).toBe(0);
    expect(JSON.parse(putResult.stdout)).toMatchObject({
      ok: true,
      status: "applied",
      record: { id: "human-item", title: "Human edit" },
    });
    expect(
      JSON.parse(
        await readFile(
          join(workspaceRoot, "items", "human-item.json"),
          "utf8",
        ),
      ),
    ).toMatchObject({ id: "human-item", title: "Human edit" });
  });

  test("increments version while preserving createdAt when a human edits an item", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");
    expect(
      runCli(["workspace", "init", "--root", workspaceRoot]).status,
    ).toBe(0);
    expect(
      runCli([
        "item",
        "put",
        "--root",
        workspaceRoot,
        "--actor",
        "human",
        "--json",
        JSON.stringify({
          id: "editable-item",
          title: "Original title",
          kind: "task",
          plainDate: "2026-07-26",
        }),
      ]).status,
    ).toBe(0);
    const original = JSON.parse(
      await readFile(
        join(workspaceRoot, "items", "editable-item.json"),
        "utf8",
      ),
    );

    const editResult = runCli([
      "item",
      "put",
      "--root",
      workspaceRoot,
      "--actor",
      "human",
      "--json",
      JSON.stringify({
        id: "editable-item",
        title: "Revised title",
        kind: "task",
        plainDate: "2026-07-27",
      }),
    ]);

    expect(editResult.status, editResult.stderr).toBe(0);
    const revised = JSON.parse(editResult.stdout).record;
    expect(revised).toMatchObject({
      id: "editable-item",
      title: "Revised title",
      plainDate: "2026-07-27",
      version: 2,
      createdAt: original.createdAt,
    });
  });
});

describe("AI write policy", () => {
  test("changes policy only through an explicit policy command", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");
    expect(
      runCli(["workspace", "init", "--root", workspaceRoot]).status,
    ).toBe(0);

    const policyResult = runCli([
      "policy",
      "set",
      "--root",
      workspaceRoot,
      "--mode",
      "auto_apply",
    ]);

    expect(policyResult.status, policyResult.stderr).toBe(0);
    expect(JSON.parse(policyResult.stdout)).toMatchObject({
      ok: true,
      aiWritePolicy: "auto_apply",
      version: 2,
    });
    expect(
      JSON.parse(
        await readFile(join(workspaceRoot, "workspace.json"), "utf8"),
      ),
    ).toMatchObject({
      aiWritePolicy: "auto_apply",
      version: 2,
    });
  });

  test("applies an AI item directly when policy is auto_apply", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");
    expect(
      runCli(["workspace", "init", "--root", workspaceRoot]).status,
    ).toBe(0);
    expect(
      runCli([
        "policy",
        "set",
        "--root",
        workspaceRoot,
        "--mode",
        "auto_apply",
      ]).status,
    ).toBe(0);

    const putResult = runCli([
      "item",
      "put",
      "--root",
      workspaceRoot,
      "--actor",
      "ai",
      "--json",
      JSON.stringify({
        id: "auto-item",
        title: "Auto-applied item",
        kind: "milestone",
        plainDate: "2026-07-27",
      }),
    ]);

    expect(putResult.status, putResult.stderr).toBe(0);
    expect(JSON.parse(putResult.stdout)).toMatchObject({
      ok: true,
      status: "applied",
      record: { id: "auto-item", title: "Auto-applied item" },
    });
    expect(
      JSON.parse(
        await readFile(
          join(workspaceRoot, "items", "auto-item.json"),
          "utf8",
        ),
      ),
    ).toMatchObject({ id: "auto-item", title: "Auto-applied item" });
    expect(await readdir(join(workspaceRoot, "proposals"))).toEqual([]);
  });

  test("records an audit event for an auto-applied AI item", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");
    expect(
      runCli(["workspace", "init", "--root", workspaceRoot]).status,
    ).toBe(0);
    expect(
      runCli([
        "policy",
        "set",
        "--root",
        workspaceRoot,
        "--mode",
        "auto_apply",
      ]).status,
    ).toBe(0);
    expect(
      runCli([
        "item",
        "put",
        "--root",
        workspaceRoot,
        "--actor",
        "ai",
        "--json",
        JSON.stringify({
          id: "audited-item",
          title: "Audited AI item",
          kind: "task",
          plainDate: "2026-07-28",
        }),
      ]).status,
    ).toBe(0);

    const months = await readdir(join(workspaceRoot, "audit"));
    expect(months).toHaveLength(1);
    const events = await readdir(join(workspaceRoot, "audit", months[0]!));
    expect(events).toHaveLength(1);
    const auditEvent = JSON.parse(
      await readFile(
        join(workspaceRoot, "audit", months[0]!, events[0]!),
        "utf8",
      ),
    );
    expect(auditEvent).toMatchObject({
      schemaVersion: 1,
      actor: "ai",
      action: "put_item",
      policy: "auto_apply",
      before: null,
      after: { id: "audited-item", title: "Audited AI item" },
    });
  });

  test("captures the previous canonical item when AI auto-applies an edit", async () => {
    const tempRoot = await mkdtemp(join(tmpdir(), "schedule-workbench-"));
    const workspaceRoot = join(tempRoot, "workspace");
    expect(
      runCli(["workspace", "init", "--root", workspaceRoot]).status,
    ).toBe(0);
    expect(
      runCli([
        "item",
        "put",
        "--root",
        workspaceRoot,
        "--actor",
        "human",
        "--json",
        JSON.stringify({
          id: "audit-edit",
          title: "Before AI edit",
          kind: "task",
          plainDate: "2026-07-28",
        }),
      ]).status,
    ).toBe(0);
    expect(
      runCli([
        "policy",
        "set",
        "--root",
        workspaceRoot,
        "--mode",
        "auto_apply",
      ]).status,
    ).toBe(0);
    expect(
      runCli([
        "item",
        "put",
        "--root",
        workspaceRoot,
        "--actor",
        "ai",
        "--json",
        JSON.stringify({
          id: "audit-edit",
          title: "After AI edit",
          kind: "task",
          plainDate: "2026-07-29",
        }),
      ]).status,
    ).toBe(0);

    const months = await readdir(join(workspaceRoot, "audit"));
    const events = await readdir(join(workspaceRoot, "audit", months[0]!));
    const auditEvent = JSON.parse(
      await readFile(
        join(workspaceRoot, "audit", months[0]!, events[0]!),
        "utf8",
      ),
    );
    expect(auditEvent).toMatchObject({
      before: { id: "audit-edit", title: "Before AI edit", version: 1 },
      after: { id: "audit-edit", title: "After AI edit", version: 2 },
    });
  });
});

import { parseArgs } from "node:util";
import { join, resolve } from "node:path";

import {
  approveProposalOperation,
  listItems,
  putItem,
  setAiWritePolicy,
} from "../application/schedule-service.js";
import { workspaceSchema } from "../domain/workspace.js";
import {
  ensureWorkspaceDirectories,
  readJsonIfExists,
  writeJsonAtomic,
} from "../storage/json-files.js";

function printJson(value: unknown): void {
  process.stdout.write(`${JSON.stringify(value)}\n`);
}

function fail(message: string): never {
  process.stderr.write(`${JSON.stringify({ ok: false, error: message })}\n`);
  process.exit(1);
}

async function initializeWorkspace(args: string[]): Promise<void> {
  const { values } = parseArgs({
    args,
    options: {
      root: { type: "string" },
      name: { type: "string", default: "Schedule Workbench" },
      timezone: { type: "string", default: "UTC" },
    },
    strict: true,
  });

  if (!values.root) {
    fail("--root is required");
  }

  const root = resolve(values.root);
  const workspacePath = join(root, "workspace.json");
  if (await readJsonIfExists(workspacePath)) {
    fail(`workspace already exists: ${workspacePath}`);
  }
  const timestamp = new Date().toISOString();
  const workspace = workspaceSchema.parse({
    schemaVersion: 1,
    id: "default",
    name: values.name,
    defaultTimeZone: values.timezone,
    weekStart: "monday",
    aiWritePolicy: "manual_each",
    version: 1,
    createdAt: timestamp,
    updatedAt: timestamp,
  });

  await ensureWorkspaceDirectories(root);
  await writeJsonAtomic(workspacePath, workspace);
  printJson({ ok: true, workspace });
}

async function putItemCommand(args: string[]): Promise<void> {
  const { values } = parseArgs({
    args,
    options: {
      root: { type: "string" },
      actor: { type: "string" },
      json: { type: "string" },
    },
    strict: true,
  });
  if (!values.root) {
    fail("--root is required");
  }
  if (values.actor !== "human" && values.actor !== "ai") {
    fail("--actor must be human or ai");
  }
  if (typeof values.json !== "string") {
    fail("--json is required");
  }
  const result = await putItem(
    resolve(values.root),
    values.actor,
    JSON.parse(values.json),
  );
  printJson({ ok: true, ...result });
}

async function listItemsCommand(args: string[]): Promise<void> {
  const { values } = parseArgs({
    args,
    options: {
      root: { type: "string" },
      "include-proposals": { type: "boolean", default: false },
    },
    strict: true,
  });
  if (!values.root) {
    fail("--root is required");
  }
  const result = await listItems(
    resolve(values.root),
    values["include-proposals"],
  );
  printJson({ ok: true, ...result });
}

async function approveProposalCommand(args: string[]): Promise<void> {
  const { values } = parseArgs({
    args,
    options: {
      root: { type: "string" },
      proposal: { type: "string" },
      operation: { type: "string" },
    },
    strict: true,
  });
  if (!values.root || !values.proposal || !values.operation) {
    fail("--root, --proposal, and --operation are required");
  }
  const result = await approveProposalOperation(
    resolve(values.root),
    values.proposal,
    values.operation,
  );
  printJson({ ok: true, status: "applied", ...result });
}

async function setPolicyCommand(args: string[]): Promise<void> {
  const { values } = parseArgs({
    args,
    options: {
      root: { type: "string" },
      mode: { type: "string" },
    },
    strict: true,
  });
  if (!values.root || !values.mode) {
    fail("--root and --mode are required");
  }
  const workspace = await setAiWritePolicy(
    resolve(values.root),
    values.mode,
  );
  printJson({
    ok: true,
    aiWritePolicy: workspace.aiWritePolicy,
    version: workspace.version,
  });
}

async function main(): Promise<void> {
  const [resource, action, ...args] = process.argv.slice(2);

  if (resource === "workspace" && action === "init") {
    await initializeWorkspace(args);
    return;
  }

  if (resource === "item" && action === "put") {
    await putItemCommand(args);
    return;
  }

  if (resource === "item" && action === "list") {
    await listItemsCommand(args);
    return;
  }

  if (resource === "proposal" && action === "approve") {
    await approveProposalCommand(args);
    return;
  }

  if (resource === "policy" && action === "set") {
    await setPolicyCommand(args);
    return;
  }

  fail("unknown command");
}

main().catch((error: unknown) => {
  fail(error instanceof Error ? error.message : "unknown error");
});

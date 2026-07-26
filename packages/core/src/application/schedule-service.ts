import { randomUUID } from "node:crypto";
import { unlink } from "node:fs/promises";
import { join } from "node:path";

import { auditEventSchema } from "../domain/audit.js";
import {
  itemInputSchema,
  itemSchema,
  type ItemInput,
  type ScheduleItem,
} from "../domain/item.js";
import {
  proposalSchema,
  type Proposal,
} from "../domain/proposal.js";
import {
  aiWritePolicySchema,
  workspaceSchema,
  type Workspace,
} from "../domain/workspace.js";
import {
  projectColorTokenSchema,
  projectSchema,
  type Project,
  type ProjectColorToken,
} from "../domain/project.js";
import {
  readJson,
  readJsonDirectory,
  readJsonIfExists,
  writeJsonAtomic,
} from "../storage/json-files.js";

export interface PendingItem {
  proposalId: string;
  operationId: string;
  record: ScheduleItem;
}

function createItem(
  input: ItemInput,
  previous: ScheduleItem | undefined,
): ScheduleItem {
  const timestamp = new Date().toISOString();
  return itemSchema.parse({
    ...input,
    schemaVersion: 1,
    projectId: input.projectId ?? null,
    status: input.status ?? "planned",
    version: previous ? previous.version + 1 : 1,
    createdAt: previous?.createdAt ?? timestamp,
    updatedAt: timestamp,
  });
}

async function writePutItemAudit(
  root: string,
  actor: "human" | "ai",
  policy: "human_direct" | "manual_each" | "auto_apply",
  before: ScheduleItem | null,
  record: ScheduleItem,
): Promise<void> {
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  const event = auditEventSchema.parse({
    schemaVersion: 1,
    id,
    actor,
    action: "put_item",
    policy,
    before,
    after: record,
    createdAt,
  });
  await writeJsonAtomic(
    join(root, "audit", createdAt.slice(0, 7), `${id}.json`),
    event,
  );
}

export async function putItem(
  root: string,
  actor: "human" | "ai",
  input: unknown,
): Promise<
  | { status: "pending"; proposalId: string; operationId: string; record: ScheduleItem }
  | { status: "applied"; record: ScheduleItem }
> {
  const workspace = workspaceSchema.parse(
    await readJson(join(root, "workspace.json")),
  );
  const parsedInput = itemInputSchema.parse(input);
  const itemPath = join(root, "items", `${parsedInput.id}.json`);
  const existingDocument = await readJsonIfExists(itemPath);
  const previous = existingDocument
    ? itemSchema.parse(existingDocument)
    : undefined;
  const record = createItem(parsedInput, previous);

  if (actor === "human") {
    await writeJsonAtomic(itemPath, record);
    return { status: "applied", record };
  }

  if (workspace.aiWritePolicy === "manual_each") {
    const proposalId = randomUUID();
    const operationId = randomUUID();
    const timestamp = new Date().toISOString();
    const proposal = proposalSchema.parse({
      schemaVersion: 1,
      id: proposalId,
      actor: "ai",
      state: "pending",
      operations: [
        {
          id: operationId,
          type: "put_item",
          state: "pending",
          baseVersion: previous?.version ?? null,
          record,
        },
      ],
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    await writeJsonAtomic(
      join(root, "proposals", `${proposalId}.json`),
      proposal,
    );
    return { status: "pending", proposalId, operationId, record };
  }

  await writeJsonAtomic(itemPath, record);
  await writePutItemAudit(root, "ai", "auto_apply", previous ?? null, record);
  return { status: "applied", record };
}

export async function listItems(
  root: string,
  includeProposals: boolean,
): Promise<{ canonical: ScheduleItem[]; pending: PendingItem[] }> {
  const canonical = (await readJsonDirectory(join(root, "items"))).map(
    (document) => itemSchema.parse(document),
  );
  if (!includeProposals) {
    return { canonical, pending: [] };
  }

  const proposals = (await readJsonDirectory(join(root, "proposals"))).map(
    (document) => proposalSchema.parse(document),
  );
  const pending = proposals.flatMap((proposal: Proposal) =>
    proposal.operations
      .filter((operation) => operation.state === "pending")
      .map((operation) => ({
        proposalId: proposal.id,
        operationId: operation.id,
        record: operation.record,
      })),
  );
  return { canonical, pending };
}

export async function approveProposalOperation(
  root: string,
  proposalId: string,
  operationId: string,
): Promise<{ proposalId: string; operationId: string; record: ScheduleItem }> {
  const proposalPath = join(root, "proposals", `${proposalId}.json`);
  const proposal = proposalSchema.parse(await readJson(proposalPath));
  const operation = proposal.operations.find(
    (candidate) => candidate.id === operationId,
  );
  if (!operation) {
    throw new Error(`proposal operation not found: ${operationId}`);
  }
  if (operation.state !== "pending") {
    throw new Error(`proposal operation is not pending: ${operationId}`);
  }

  const itemPath = join(root, "items", `${operation.record.id}.json`);
  const currentDocument = await readJsonIfExists(itemPath);
  const current = currentDocument ? itemSchema.parse(currentDocument) : null;
  const currentVersion = current?.version ?? null;
  if (currentVersion !== operation.baseVersion) {
    throw new Error(
      `version conflict for ${operation.record.id}: expected ${String(operation.baseVersion)}, found ${String(currentVersion)}`,
    );
  }

  await writeJsonAtomic(itemPath, operation.record);
  await writePutItemAudit(
    root,
    "ai",
    "manual_each",
    current,
    operation.record,
  );

  const operations = proposal.operations.map((candidate) =>
    candidate.id === operationId
      ? { ...candidate, state: "applied" as const }
      : candidate,
  );
  const updatedProposal = proposalSchema.parse({
    ...proposal,
    state: operations.every((candidate) => candidate.state === "applied")
      ? "applied"
      : "partially_applied",
    operations,
    updatedAt: new Date().toISOString(),
  });
  await writeJsonAtomic(proposalPath, updatedProposal);

  return { proposalId, operationId, record: operation.record };
}

export async function setAiWritePolicy(
  root: string,
  mode: unknown,
): Promise<Workspace> {
  const workspacePath = join(root, "workspace.json");
  const workspace = workspaceSchema.parse(await readJson(workspacePath));
  const updatedWorkspace = workspaceSchema.parse({
    ...workspace,
    aiWritePolicy: aiWritePolicySchema.parse(mode),
    version: workspace.version + 1,
    updatedAt: new Date().toISOString(),
  });
  await writeJsonAtomic(workspacePath, updatedWorkspace);
  return updatedWorkspace;
}

const projectColors: ProjectColorToken[] = [
  "blue",
  "green",
  "purple",
  "orange",
  "pink",
  "teal",
];

function nextProjectColor(existing: Project[]): ProjectColorToken {
  return projectColors[existing.length % projectColors.length] ?? "blue";
}

function slugifyTitle(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

export async function listProjects(root: string): Promise<Project[]> {
  return (await readJsonDirectory(join(root, "projects"))).map((document) =>
    projectSchema.parse(document),
  );
}

const rawIdPattern = /^[A-Za-z0-9][A-Za-z0-9_-]*$/;

export async function getItem(root: string, id: string): Promise<ScheduleItem | null> {
  if (!rawIdPattern.test(id)) return null;
  const document = await readJsonIfExists(join(root, "items", `${id}.json`));
  return document ? itemSchema.parse(document) : null;
}

export async function deleteItem(root: string, id: string): Promise<boolean> {
  if (!rawIdPattern.test(id)) return false;
  try {
    await unlink(join(root, "items", `${id}.json`));
    return true;
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
}

export async function putProject(
  root: string,
  input: { id?: string; title: string; colorToken?: ProjectColorToken },
): Promise<Project> {
  const projects = await listProjects(root);
  let id = input.id ?? slugifyTitle(input.title);
  const existingById = projects.find((p) => p.id === id);
  // An explicit id always wins. Otherwise fall back to a generated id when the
  // slug is empty (non-Latin titles) or would overwrite a different project.
  if (!input.id && (!id || (existingById && existingById.title !== input.title))) {
    id = `p-${randomUUID().slice(0, 8)}`;
  }
  const existingPath = join(root, "projects", `${id}.json`);
  const existingDocument = await readJsonIfExists(existingPath);
  const previous = existingDocument ? projectSchema.parse(existingDocument) : undefined;
  const timestamp = new Date().toISOString();
  const record = projectSchema.parse({
    schemaVersion: 1,
    id,
    title: input.title,
    colorToken: input.colorToken ?? nextProjectColor(projects),
    version: previous ? previous.version + 1 : 1,
    createdAt: previous?.createdAt ?? timestamp,
    updatedAt: timestamp,
  });
  await writeJsonAtomic(existingPath, record);
  return record;
}

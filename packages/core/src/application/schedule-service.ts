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
  activeTimerSchema,
  aiWritePolicySchema,
  DEFAULT_DAILY_CAPACITY_MINUTES,
  weekStartSchema,
  workspaceSchema,
  type ActiveTimer,
  type TimerMode,
  type Workspace,
} from "../domain/workspace.js";
import {
  projectColorTokenSchema,
  projectSchema,
  type Project,
  type ProjectColorToken,
} from "../domain/project.js";
import { stageSchema, type Stage, type StageColorToken } from "../domain/stage.js";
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

async function readWorkspaceFile(root: string): Promise<Workspace> {
  return workspaceSchema.parse(await readJson(join(root, "workspace.json")));
}

async function writeWorkspaceFile(
  root: string,
  workspace: Workspace,
  updatedAt: Date = new Date(),
): Promise<Workspace> {
  const updated = workspaceSchema.parse({
    ...workspace,
    version: workspace.version + 1,
    updatedAt: updatedAt.toISOString(),
  });
  await writeJsonAtomic(join(root, "workspace.json"), updated);
  return updated;
}

// Wall-clock elapsed seconds: paused sessions only carry their folded base.
// The running segment clamps at zero so clock skew (now before startedAt)
// can never produce a negative credit.
function elapsedSeconds(timer: ActiveTimer, now: Date): number {
  const running = timer.paused
    ? 0
    : Math.max(0, Math.floor((now.getTime() - new Date(timer.startedAt).getTime()) / 1000));
  return timer.elapsedBeforePauseSeconds + running;
}

// Session writes are time facts: credit whole elapsed minutes onto the item
// with a normal version + 1 / updatedAt rewrite (mirrors the deleteStage
// cascade), never through the proposal/undo seam.
async function creditActiveTimer(
  root: string,
  workspace: Workspace,
  now: Date,
): Promise<void> {
  const timer = workspace.activeTimer;
  if (!timer) {
    return;
  }
  const minutes = Math.floor(elapsedSeconds(timer, now) / 60);
  const itemPath = join(root, "items", `${timer.itemId}.json`);
  const document = await readJsonIfExists(itemPath);
  if (!document) {
    // The item may be gone (deleted chip, deleted project cascade): skip the
    // credit but never wedge the session — the caller still stops/starts.
    return;
  }
  const item = itemSchema.parse(document);
  const updated = itemSchema.parse({
    ...item,
    actualMinutes: (item.actualMinutes ?? 0) + minutes,
    version: item.version + 1,
    updatedAt: now.toISOString(),
  });
  await writeJsonAtomic(itemPath, updated);
}

export async function startTimer(
  root: string,
  itemId: string,
  mode: TimerMode,
  now: Date,
): Promise<Workspace> {
  const workspace = await readWorkspaceFile(root);
  const item = await getItem(root, itemId);
  if (!item) {
    throw new Error(`item not found: ${itemId}`);
  }
  // Single timer: a running session (even on the same item) is credited
  // before the new one starts fresh.
  await creditActiveTimer(root, workspace, now);
  return writeWorkspaceFile(
    root,
    {
      ...workspace,
      activeTimer: activeTimerSchema.parse({
        itemId,
        mode,
        startedAt: now.toISOString(),
        elapsedBeforePauseSeconds: 0,
        paused: false,
      }),
    },
    now,
  );
}

export async function pauseTimer(root: string, now: Date): Promise<Workspace> {
  const workspace = await readWorkspaceFile(root);
  const timer = workspace.activeTimer;
  if (!timer) {
    throw new Error("no active timer");
  }
  if (timer.paused) {
    throw new Error("timer is already paused");
  }
  return writeWorkspaceFile(
    root,
    {
      ...workspace,
      activeTimer: {
        ...timer,
        startedAt: now.toISOString(),
        elapsedBeforePauseSeconds: elapsedSeconds(timer, now),
        paused: true,
      },
    },
    now,
  );
}

export async function resumeTimer(root: string, now: Date): Promise<Workspace> {
  const workspace = await readWorkspaceFile(root);
  const timer = workspace.activeTimer;
  if (!timer) {
    throw new Error("no active timer");
  }
  if (!timer.paused) {
    throw new Error("timer is not paused");
  }
  return writeWorkspaceFile(
    root,
    {
      ...workspace,
      activeTimer: { ...timer, startedAt: now.toISOString(), paused: false },
    },
    now,
  );
}

export async function stopTimer(root: string, now: Date): Promise<Workspace> {
  const workspace = await readWorkspaceFile(root);
  if (!workspace.activeTimer) {
    throw new Error("no active timer");
  }
  await creditActiveTimer(root, workspace, now);
  const { activeTimer: _cleared, ...rest } = workspace;
  return writeWorkspaceFile(root, rest, now);
}

/**
 * Read-only view of the active session (006.4a): null when none. Exists so
 * the stop route can read the session through the service surface (to echo
 * the credited item) instead of hand-parsing workspace.json; validation and
 * error behavior are exactly readWorkspaceFile's.
 */
export async function getActiveTimer(root: string): Promise<ActiveTimer | null> {
  const workspace = await readWorkspaceFile(root);
  return workspace.activeTimer ?? null;
}

export async function getDailyCapacityMinutes(root: string): Promise<number> {
  const workspace = await readWorkspaceFile(root);
  // Service-layer default for legacy workspaces without the optional field.
  return workspace.dailyCapacityMinutes ?? DEFAULT_DAILY_CAPACITY_MINUTES;
}

// Mirrors setAiWritePolicy: writeWorkspaceFile re-parses with workspaceSchema,
// so a non-positive or non-integer value throws ZodError before any write.
export async function setDailyCapacityMinutes(
  root: string,
  minutes: number,
): Promise<Workspace> {
  const workspace = await readWorkspaceFile(root);
  return writeWorkspaceFile(root, {
    ...workspace,
    dailyCapacityMinutes: minutes,
  });
}

/**
 * 010.1: the workspace's week start becomes writable, so the Sunday week start
 * that 008.2 and 009 made correct can actually be produced. The value arrives
 * untyped from the HTTP boundary, so it is validated here — the same shape as
 * `setAiWritePolicy`. An invalid value throws before any write, so the
 * canonical file is untouched when the write is rejected.
 */
export async function setWeekStart(
  root: string,
  weekStart: unknown,
): Promise<Workspace> {
  const workspace = await readWorkspaceFile(root);
  return writeWorkspaceFile(root, {
    ...workspace,
    weekStart: weekStartSchema.parse(weekStart),
  });
}

export async function listStages(root: string): Promise<Stage[]> {
  const workspace = await readWorkspaceFile(root);
  return workspace.stages ?? [];
}

export async function addStage(
  root: string,
  input: { id?: string; title: string; colorToken: StageColorToken },
): Promise<Stage> {
  const workspace = await readWorkspaceFile(root);
  const stages = workspace.stages ?? [];
  let id = input.id ?? slugifyTitle(input.title);
  const existingById = stages.find((stage) => stage.id === id);
  // Mirrors putProject: an explicit id always wins; a generated slug that is
  // empty (non-Latin titles) or collides with a different title falls back.
  if (!input.id && (!id || (existingById && existingById.title !== input.title))) {
    id = `s-${randomUUID().slice(0, 8)}`;
  }
  const stage = stageSchema.parse({
    id,
    title: input.title,
    colorToken: input.colorToken,
  });
  const replaced = stages.some((candidate) => candidate.id === stage.id);
  const nextStages = replaced
    ? stages.map((candidate) => (candidate.id === stage.id ? stage : candidate))
    : [...stages, stage];
  await writeWorkspaceFile(root, { ...workspace, stages: nextStages });
  return stage;
}

export async function renameStage(
  root: string,
  id: string,
  title: string,
): Promise<Stage> {
  const workspace = await readWorkspaceFile(root);
  const stages = workspace.stages ?? [];
  const index = stages.findIndex((stage) => stage.id === id);
  const existing = stages[index];
  if (!existing) {
    throw new Error(`stage not found: ${id}`);
  }
  const renamed = stageSchema.parse({ ...existing, title });
  const nextStages = stages.map((stage) => (stage.id === id ? renamed : stage));
  await writeWorkspaceFile(root, { ...workspace, stages: nextStages });
  return renamed;
}

export async function recolorStage(
  root: string,
  id: string,
  colorToken: StageColorToken,
): Promise<Stage> {
  const workspace = await readWorkspaceFile(root);
  const stages = workspace.stages ?? [];
  const existing = stages.find((stage) => stage.id === id);
  if (!existing) {
    throw new Error(`stage not found: ${id}`);
  }
  const recolored = stageSchema.parse({ ...existing, colorToken });
  const nextStages = stages.map((stage) => (stage.id === id ? recolored : stage));
  await writeWorkspaceFile(root, { ...workspace, stages: nextStages });
  return recolored;
}

export async function moveStage(
  root: string,
  id: string,
  direction: "up" | "down",
): Promise<Stage[]> {
  const workspace = await readWorkspaceFile(root);
  const stages = workspace.stages ?? [];
  const index = stages.findIndex((stage) => stage.id === id);
  if (index === -1) {
    throw new Error(`stage not found: ${id}`);
  }
  const target = direction === "up" ? index - 1 : index + 1;
  // Moving past either edge is a no-op: no write, no version bump.
  if (target < 0 || target >= stages.length) {
    return stages;
  }
  const nextStages = [...stages];
  const current = nextStages[index];
  const neighbour = nextStages[target];
  if (!current || !neighbour) {
    return stages;
  }
  nextStages[index] = neighbour;
  nextStages[target] = current;
  await writeWorkspaceFile(root, { ...workspace, stages: nextStages });
  return nextStages;
}

export async function deleteStage(root: string, id: string): Promise<void> {
  const workspace = await readWorkspaceFile(root);
  const stages = workspace.stages ?? [];
  if (!stages.some((stage) => stage.id === id)) {
    throw new Error(`stage not found: ${id}`);
  }
  // Cascade: clear stageId on every referencing item with a normal
  // version + 1 / updatedAt rewrite.
  const items = (await readJsonDirectory(join(root, "items"))).map((document) =>
    itemSchema.parse(document),
  );
  for (const item of items) {
    if (item.stageId !== id) {
      continue;
    }
    const { stageId: _cleared, ...rest } = item;
    const updated = itemSchema.parse({
      ...rest,
      version: item.version + 1,
      updatedAt: new Date().toISOString(),
    });
    await writeJsonAtomic(join(root, "items", `${item.id}.json`), updated);
  }
  await writeWorkspaceFile(root, {
    ...workspace,
    stages: stages.filter((stage) => stage.id !== id),
  });
}

export async function deleteProject(root: string, id: string): Promise<boolean> {
  if (!rawIdPattern.test(id)) return false;
  try {
    await unlink(join(root, "projects", `${id}.json`));
  } catch (error: unknown) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
  // Cascade: remove every item of the project (dated and undated alike).
  const items = (await readJsonDirectory(join(root, "items"))).map((document) =>
    itemSchema.parse(document),
  );
  for (const item of items) {
    if (item.projectId !== id) continue;
    try {
      await unlink(join(root, "items", `${item.id}.json`));
    } catch (error: unknown) {
      if (!(error instanceof Error && "code" in error && error.code === "ENOENT")) {
        throw error;
      }
    }
  }
  return true;
}

export async function putProject(  root: string,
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

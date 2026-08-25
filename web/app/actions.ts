// Typed ScheduleAdapter seam. The UI depends only on this interface; the HTTP
// implementation behind Next.js API routes is replaceable without changing the
// UI. Browser components must not import storage (node:fs) code directly.

import type { Project, ProjectColorToken, ScheduleItem, Stage, StageColorToken } from "@schedule-workbench/core";

export interface WorkspaceState {
  workspace: { name: string; weekStart?: "monday" | "sunday" };
  today: string;
  rangeStart: string;
  rangeEnd: string;
  projects: Project[];
  items: ScheduleItem[];
  stages: Stage[];
}

export interface MoveItemInput {
  itemId: string;
  targetProjectId: string;
  targetDate: string;
}

export interface MoveItemResult {
  ok: boolean;
  reason?: "not_found" | "invalid_target";
}

export interface CreateProjectInput {
  title: string;
  /** Restore path for undo-delete: recreate with the original record id. */
  id?: string;
  colorToken?: ProjectColorToken;
}

export type CreateProjectResult =
  | { ok: true; project: Project }
  | { ok: false; error: string };

export interface CreateNodeInput {
  projectId: string;
  /** Optional: undated nodes live in the inbox. */
  plainDate?: string;
  title: string;
  kind: string;
  /** Optional initial status (undo-delete restores the original value). */
  status?: string;
  /** Optional stage assignment; must reference an existing workspace stage. */
  stageId?: string;
  /** Optional local wall-clock range for time_block nodes. */
  startsAt?: string;
  endsAt?: string;
  /** Restore path for undo-delete: recreate with the original record id. */
  id?: string;
}

export type CreateNodeResult =
  | { ok: true; item: ScheduleItem }
  | { ok: false; error: string };

export type ImportResult = { ok: true } | { ok: false; error: string };

export interface CreateStageInput {
  title: string;
  colorToken: StageColorToken;
  /** Restore path for undo-delete: recreate with the original stage id. */
  id?: string;
}

export type CreateStageResult =
  | { ok: true; stage: Stage }
  | { ok: false; error: string };

export interface ScheduleAdapter {
  loadState(): Promise<WorkspaceState>;
  createProject(input: CreateProjectInput): Promise<CreateProjectResult>;
  createNode(input: CreateNodeInput): Promise<CreateNodeResult>;
  moveItem(input: MoveItemInput): Promise<MoveItemResult>;
  updateNode(
    itemId: string,
    patch: {
      title?: string;
      kind?: string;
      status?: string;
      projectId?: string;
      stageId?: string | null;
      plainDate?: string | null;
      startsAt?: string | null;
      endsAt?: string | null;
    },
  ): Promise<boolean>;
  deleteNode(itemId: string): Promise<boolean>;
  createStage(input: CreateStageInput): Promise<CreateStageResult>;
  renameStage(stageId: string, title: string): Promise<boolean>;
  recolorStage(stageId: string, colorToken: StageColorToken): Promise<boolean>;
  moveStage(stageId: string, direction: "up" | "down"): Promise<boolean>;
  deleteStage(stageId: string): Promise<boolean>;
  renameProject(projectId: string, title: string): Promise<boolean>;
  deleteProject(projectId: string): Promise<boolean>;
  exportWorkspace(): Promise<unknown>;
  importWorkspace(payload: unknown): Promise<ImportResult>;
}

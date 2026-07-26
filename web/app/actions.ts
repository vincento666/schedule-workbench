// Typed ScheduleAdapter seam. The UI depends only on this interface; the HTTP
// implementation behind Next.js API routes is replaceable without changing the
// UI. Browser components must not import storage (node:fs) code directly.

import type { Project, ScheduleItem } from "@schedule-workbench/core";

export interface WorkspaceState {
  workspace: { name: string };
  today: string;
  rangeStart: string;
  rangeEnd: string;
  projects: Project[];
  items: ScheduleItem[];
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
}

export type CreateProjectResult =
  | { ok: true; project: Project }
  | { ok: false; error: string };

export interface CreateNodeInput {
  projectId: string;
  plainDate: string;
  title: string;
  kind: string;
  /** Restore path for undo-delete: recreate with the original record id. */
  id?: string;
}

export type CreateNodeResult =
  | { ok: true; item: ScheduleItem }
  | { ok: false; error: string };

export type ImportResult = { ok: true } | { ok: false; error: string };

export interface ScheduleAdapter {
  loadState(): Promise<WorkspaceState>;
  createProject(input: CreateProjectInput): Promise<CreateProjectResult>;
  createNode(input: CreateNodeInput): Promise<CreateNodeResult>;
  moveItem(input: MoveItemInput): Promise<MoveItemResult>;
  updateNode(itemId: string, patch: { title: string }): Promise<boolean>;
  deleteNode(itemId: string): Promise<boolean>;
  exportWorkspace(): Promise<unknown>;
  importWorkspace(payload: unknown): Promise<ImportResult>;
}

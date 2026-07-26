// HTTP implementation of the ScheduleAdapter seam, backed by the Next.js API
// routes. All data access for the prototype UI lives behind this module.

import type { Project, ScheduleItem } from "@schedule-workbench/core";
import type {
  CreateNodeInput,
  CreateNodeResult,
  CreateProjectInput,
  CreateProjectResult,
  ImportResult,
  MoveItemInput,
  MoveItemResult,
  ScheduleAdapter,
  WorkspaceState,
} from "../actions";

async function readError(res: Response, fallback: string): Promise<string> {
  const body = (await res.json().catch(() => null)) as { error?: string } | null;
  return body?.error ?? fallback;
}

export function createHttpScheduleAdapter(): ScheduleAdapter {
  return {
    async loadState(): Promise<WorkspaceState> {
      const res = await fetch("/api/state");
      if (!res.ok) throw new Error(await res.text());
      return (await res.json()) as WorkspaceState;
    },

    async createProject(input: CreateProjectInput): Promise<CreateProjectResult> {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) return { ok: false, error: await readError(res, "Failed to create project") };
      const body = (await res.json()) as { project: Project };
      return { ok: true, project: body.project };
    },

    async createNode(input: CreateNodeInput): Promise<CreateNodeResult> {
      const res = await fetch("/api/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) return { ok: false, error: await readError(res, "Failed to create node") };
      const body = (await res.json()) as { item: ScheduleItem };
      return { ok: true, item: body.item };
    },

    async moveItem(input: MoveItemInput): Promise<MoveItemResult> {
      const res = await fetch(`/api/items/${input.itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: input.targetProjectId,
          plainDate: input.targetDate,
        }),
      });
      return res.ok ? { ok: true } : { ok: false, reason: "not_found" };
    },

    async deleteNode(itemId: string): Promise<boolean> {
      const res = await fetch(`/api/items/${itemId}`, { method: "DELETE" });
      return res.ok;
    },

    async updateNode(itemId: string, patch: { title: string }): Promise<boolean> {
      const res = await fetch(`/api/items/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      return res.ok;
    },

    async exportWorkspace(): Promise<unknown> {
      const res = await fetch("/api/export");
      if (!res.ok) throw new Error("Export failed");
      return res.json();
    },

    async importWorkspace(payload: unknown): Promise<ImportResult> {
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) return { ok: false, error: await readError(res, "Invalid workspace file") };
      return { ok: true };
    },
  };
}

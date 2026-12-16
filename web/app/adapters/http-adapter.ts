// HTTP implementation of the ScheduleAdapter seam, backed by the Next.js API
// routes. All data access for the prototype UI lives behind this module.

import type {
  ActiveTimer,
  Project,
  ScheduleItem,
  Stage,
  StageColorToken,
  TimerMode,
} from "@schedule-workbench/core";
import type {
  CreateNodeInput,
  CreateNodeResult,
  CreateProjectInput,
  CreateProjectResult,
  CreateStageInput,
  CreateStageResult,
  ImportResult,
  MoveItemInput,
  MoveItemResult,
  ScheduleAdapter,
  TimerResult,
  WorkspaceState,
} from "../actions";
import type { WeekStart } from "../lib/week-start";

async function readError(res: Response, fallback: string): Promise<string> {
  const body = (await res.json().catch(() => null)) as { error?: string } | null;
  return body?.error ?? fallback;
}

/**
 * 011.4: ONE item's writes are serialized.
 *
 * The item route is a read-modify-write: it reads the record, edits the
 * fields the patch names and writes the WHOLE record back. Two overlapping
 * writes for the SAME item can therefore lose a field — the timeline's row
 * reorder writes the rank, and a gesture that starts right afterwards would
 * read the record before that write landed and write the rank away. The
 * client chains the writes of one item, so the second read always sees the
 * first write. (Writes for DIFFERENT items stay parallel.)
 */
const itemWriteQueues = new Map<string, Promise<unknown>>();

function enqueueItemWrite<T>(itemId: string, task: () => Promise<T>): Promise<T> {
  const previous = itemWriteQueues.get(itemId) ?? Promise.resolve();
  const next = previous.then(task, task);
  itemWriteQueues.set(
    itemId,
    next.then(
      () => undefined,
      () => undefined,
    ),
  );
  return next;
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
      return enqueueItemWrite(input.itemId, async () => {
        const res = await fetch(`/api/items/${input.itemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            projectId: input.targetProjectId,
            plainDate: input.targetDate,
            // 007.2: 跨天条整体拖拽时随 date 一并平移 endsDate。
            ...(input.targetEndsDate !== undefined
              ? { endsDate: input.targetEndsDate }
              : {}),
          }),
        });
        return res.ok ? { ok: true } : { ok: false, reason: "not_found" };
      });
    },

    async deleteNode(itemId: string): Promise<boolean> {
      return enqueueItemWrite(itemId, async () => {
        const res = await fetch(`/api/items/${itemId}`, { method: "DELETE" });
        return res.ok;
      });
    },

    async updateNode(
      itemId: string,
      patch: {
        title?: string;
        kind?: string;
        status?: string;
        projectId?: string;
        stageId?: string | null;
        plainDate?: string | null;
        endsDate?: string | null;
        startsAt?: string | null;
        endsAt?: string | null;
        estimatedMinutes?: number | null;
        // 011.4: the timeline's row rank — a string sets it, null clears it.
        timelineRank?: string | null;
      },
    ): Promise<boolean> {
      return enqueueItemWrite(itemId, async () => {
        const res = await fetch(`/api/items/${itemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        });
        return res.ok;
      });
    },

    async createStage(input: CreateStageInput): Promise<CreateStageResult> {
      const res = await fetch("/api/stages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!res.ok) return { ok: false, error: await readError(res, "Failed to create stage") };
      const body = (await res.json()) as { stage: Stage };
      return { ok: true, stage: body.stage };
    },

    async renameStage(stageId: string, title: string): Promise<boolean> {
      const res = await fetch(`/api/stages/${stageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      return res.ok;
    },

    async recolorStage(stageId: string, colorToken: StageColorToken): Promise<boolean> {
      const res = await fetch(`/api/stages/${stageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ colorToken }),
      });
      return res.ok;
    },

    async moveStage(stageId: string, direction: "up" | "down"): Promise<boolean> {
      const res = await fetch(`/api/stages/${stageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ direction }),
      });
      return res.ok;
    },

    // 013.2: the WIP limit is one more body shape on the EXISTING stage route.
    async setStageWipLimit(stageId: string, wipLimit: number | null): Promise<boolean> {
      const res = await fetch(`/api/stages/${stageId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wipLimit }),
      });
      return res.ok;
    },

    async deleteStage(stageId: string): Promise<boolean> {
      const res = await fetch(`/api/stages/${stageId}`, { method: "DELETE" });
      return res.ok;
    },

    async renameProject(projectId: string, title: string): Promise<boolean> {
      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
      });
      return res.ok;
    },

    async deleteProject(projectId: string): Promise<boolean> {
      const res = await fetch(`/api/projects/${projectId}`, { method: "DELETE" });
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

    async startTimer(itemId: string, mode: TimerMode): Promise<TimerResult> {
      const res = await fetch("/api/timer/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemId, mode }),
      });
      if (!res.ok) return { ok: false, error: await readError(res, "Failed to start timer") };
      const body = (await res.json()) as { activeTimer: ActiveTimer | null };
      return { ok: true, activeTimer: body.activeTimer };
    },

    async pauseTimer(): Promise<TimerResult> {
      const res = await fetch("/api/timer/pause", { method: "POST" });
      if (!res.ok) return { ok: false, error: await readError(res, "Failed to pause timer") };
      const body = (await res.json()) as { activeTimer: ActiveTimer | null };
      return { ok: true, activeTimer: body.activeTimer };
    },

    async resumeTimer(): Promise<TimerResult> {
      const res = await fetch("/api/timer/resume", { method: "POST" });
      if (!res.ok) return { ok: false, error: await readError(res, "Failed to resume timer") };
      const body = (await res.json()) as { activeTimer: ActiveTimer | null };
      return { ok: true, activeTimer: body.activeTimer };
    },

    async stopTimer(): Promise<TimerResult> {
      const res = await fetch("/api/timer/stop", { method: "POST" });
      if (!res.ok) return { ok: false, error: await readError(res, "Failed to stop timer") };
      const body = (await res.json()) as { activeTimer: ActiveTimer | null };
      return { ok: true, activeTimer: body.activeTimer };
    },

    async updateDailyCapacity(minutes: number): Promise<boolean> {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dailyCapacityMinutes: minutes }),
      });
      return res.ok;
    },

    async updateWeekStart(weekStart: WeekStart): Promise<boolean> {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weekStart }),
      });
      return res.ok;
    },

    // 012.1: the turn-on reaches the server as ONE field on the EXISTING
    // workspace route — no new write path, and no new route.
    async enableTeamDimension(memberName: string): Promise<boolean> {
      const res = await fetch("/api/workspace", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enableTeam: true, memberName }),
      });
      return res.ok;
    },
  };
}

// Typed ScheduleAdapter seam. The UI depends only on this interface; the HTTP
// implementation behind Next.js API routes is replaceable without changing the
// UI. Browser components must not import storage (node:fs) code directly.

import type { ActiveTimer, Member, Project, ProjectColorToken, ScheduleItem, Stage, StageColorToken, TimerMode } from "@schedule-workbench/core";

import type { WeekStart } from "./lib/week-start";

export interface WorkspaceState {
  workspace: {
    name: string;
    weekStart?: WeekStart;
    /** Raw optional: unset means the client applies the 480 fallback. */
    dailyCapacityMinutes?: number;
    /**
     * 012.1: the workspace's members. ABSENT means the team dimension is off.
     * The field is STORED and never CONSULTED — the client never branches on
     * a member's role or agent flag.
     */
    members?: Member[];
  };
  today: string;
  rangeStart: string;
  rangeEnd: string;
  projects: Project[];
  items: ScheduleItem[];
  stages: Stage[];
  /** null when no focus session exists. */
  activeTimer: ActiveTimer | null;
}

export interface MoveItemInput {
  itemId: string;
  targetProjectId: string;
  targetDate: string;
  /** 007.2: 跨天条整体拖拽保长;string 设置,null 清除,缺省不动。 */
  targetEndsDate?: string | null;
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
  /** Optional span end (007.1); undo-delete restores the original value. */
  endsDate?: string;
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

/** Timer ops return the post-call session state; stop yields null. */
export type TimerResult =
  | { ok: true; activeTimer: ActiveTimer | null }
  | { ok: false; error: string };

export interface CreateStageInput {
  title: string;
  colorToken: StageColorToken;
  /** Restore path for undo-delete: recreate with the original stage id. */
  id?: string;
  /** 013.2: the column's WIP limit; omitted means "no limit". */
  wipLimit?: number;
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
      /** 007.2: 跨天终点;string 设置,null 清除,缺省不动。 */
      endsDate?: string | null;
      startsAt?: string | null;
      endsAt?: string | null;
      /** 006.3: number sets the estimate; explicit null clears it. */
      estimatedMinutes?: number | null;
      /** 011.4: the timeline's row rank — a string sets it; explicit null clears it. */
      timelineRank?: string | null;
    },
  ): Promise<boolean>;
  deleteNode(itemId: string): Promise<boolean>;
  createStage(input: CreateStageInput): Promise<CreateStageResult>;
  renameStage(stageId: string, title: string): Promise<boolean>;
  recolorStage(stageId: string, colorToken: StageColorToken): Promise<boolean>;
  moveStage(stageId: string, direction: "up" | "down"): Promise<boolean>;
  /**
   * 013.2: set or clear a stage's WIP limit. A positive integer sets it and an
   * explicit null CLEARS the field — the EXISTING stage route with one more
   * discriminated body shape, no new route.
   */
  setStageWipLimit(stageId: string, wipLimit: number | null): Promise<boolean>;
  deleteStage(stageId: string): Promise<boolean>;
  renameProject(projectId: string, title: string): Promise<boolean>;
  deleteProject(projectId: string): Promise<boolean>;
  exportWorkspace(): Promise<unknown>;
  importWorkspace(payload: unknown): Promise<ImportResult>;
  startTimer(itemId: string, mode: TimerMode): Promise<TimerResult>;
  pauseTimer(): Promise<TimerResult>;
  resumeTimer(): Promise<TimerResult>;
  stopTimer(): Promise<TimerResult>;
  updateDailyCapacity(minutes: number): Promise<boolean>;
  updateWeekStart(weekStart: WeekStart): Promise<boolean>;
  /**
   * 012.1: the ONE explicit action that turns the team dimension on. It is
   * the EXISTING workspace route with one extra field — no new write path.
   */
  enableTeamDimension(memberName: string): Promise<boolean>;
}

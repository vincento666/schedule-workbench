"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragCancelEvent,
  type DragEndEvent,
  type DragMoveEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type {
  Project,
  ScheduleItem,
  Stage,
  StageColorToken,
} from "@schedule-workbench/core";
import { createHttpScheduleAdapter } from "../adapters/http-adapter";
import { Inspector, type NodeEditPatch } from "../components/inspector";
import { TimerBar } from "../components/timer-bar";
import { RolloverDialog } from "../components/rollover-dialog";
import { useFocusTimer } from "./use-focus-timer";
import { useRollover } from "./use-rollover";
import { NewNodePopover, type NodeKind } from "../components/new-node-popover";
import { NewProjectPopover } from "../components/new-project-popover";
import { MonthCalendar } from "../components/month-calendar";
import { BoardView } from "../components/board-view";
import type { BoardItem } from "../lib/board-view";
import { TableView } from "../components/table-view";
import {
  TimelineView,
  type TimelineDragPreview,
  type TimelineResizePreview,
} from "../components/timeline-view";
import { InboxRail } from "../components/inbox";
import { WeekAgenda } from "../components/week-agenda";
import {
  AXIS_END_MIN,
  AXIS_START_MIN,
  PX_PER_MIN,
  minutesToTime,
  snapTo,
  timeToMinutes,
  type WeekDropPreview,
} from "../components/week-agenda";
import { Popover, type AnchorRect } from "../components/popover";
import { StageManagerPopover } from "../components/stage-manager";
import { SettingsPopover } from "../components/settings-popover";
import {
  DEFAULT_DAILY_CAPACITY_MINUTES,
  overCapacityByDate,
} from "../lib/capacity";
import {
  ScheduleMatrix,
  type CreateCellRequest,
  type DropTarget,
  type KeyboardGrab,
  type ProjectView,
} from "../components/schedule-matrix";
import { ThemeToggle } from "../components/theme-toggle";
import { strings } from "../lib/strings";
import type { WeekStart } from "../lib/week-start";
import type { MoveItemResult, WorkspaceState } from "../actions";
import { statusGlyph, type FixtureNode } from "../fixtures";
import {
  minuteInDay,
  shiftedSpanEnd,
  timelineDragResult,
  timelineLanding,
  timelineResizeResult,
  TIMELINE_DEFAULT_TIER,
  TIMELINE_REORDER_THRESHOLD_PX,
  type TimelineInstant,
  type TimelineTier,
} from "../lib/timeline-layout";
import { encodeTimelineRank } from "@schedule-workbench/core/timeline-rank";

function generateDays(start: string, end: string): string[] {
  const days: string[] = [];
  const current = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (current.getTime() <= last.getTime()) {
    days.push(current.toISOString().slice(0, 10));
    current.setUTCDate(current.getUTCDate() + 1);
  }
  return days;
}

/**
 * Pointer position (viewport coords) of a dnd-kit drag event: activator point
 * plus the current translate. Week columns never scroll horizontally, so
 * delta.x needs no scroll adjustment.
 */
function weekPointerFrom(event: DragMoveEvent | DragEndEvent): { x: number; y: number } | null {
  const activator = event.activatorEvent as Partial<PointerEvent>;
  if (typeof activator.clientX !== "number" || typeof activator.clientY !== "number") {
    return null;
  }
  return { x: activator.clientX + event.delta.x, y: activator.clientY + event.delta.y };
}

interface WeekGridTarget {
  date: string;
  colTop: number;
}

/**
 * The ONE week-grid drop resolution shared by the ghost preview and the drop
 * (004.UAT R4 item 3): hit-test the pointer against the live `.week-day-col`
 * rects. Never key this off dnd-kit's `over` — onDragMove fires with a
 * one-render-stale `over` (dnd-kit syncs its over state only after the move
 * effect runs), which left the ghost in the previous column, or lingering
 * over the inter-column gap, while the release landed elsewhere.
 */
function resolveWeekGridTarget(pointer: { x: number; y: number } | null): WeekGridTarget | null {
  if (!pointer) return null;
  for (const col of document.querySelectorAll<HTMLElement>(".week-day-col")) {
    const rect = col.getBoundingClientRect();
    if (
      pointer.x >= rect.left &&
      pointer.x <= rect.right &&
      pointer.y >= rect.top &&
      pointer.y <= rect.bottom
    ) {
      return { date: col.dataset.date!, colTop: rect.top };
    }
  }
  return null;
}

/**
 * 011.2: the timeline's drop target is an INSTANT — the date the pointer is
 * over and the minute it is at inside that day's segment of the axis. The
 * resolution is still by pointer hit-testing (never dnd-kit's stale `over`),
 * now against the axis instead of against a day column.
 */
function resolveTimelineTarget(pointer: { x: number; y: number } | null): TimelineInstant | null {
  if (!pointer) return null;
  for (const col of document.querySelectorAll<HTMLElement>(".timeline-day-col")) {
    const rect = col.getBoundingClientRect();
    if (
      pointer.x >= rect.left &&
      pointer.x <= rect.right &&
      pointer.y >= rect.top &&
      pointer.y <= rect.bottom
    ) {
      return {
        date: col.dataset.date!,
        minutes: minuteInDay(pointer.x, rect.left, rect.width),
      };
    }
  }
  return null;
}

/**
 * 011.2: the timeline's current tick tier. The tier is VIEW-LOCAL state
 * (011.1): it lives in the timeline component, is never written anywhere and
 * does not survive a reload. The workspace needs it to snap a drop or a
 * resize to the tier's interval, so it reads the value the view publishes —
 * the same way it resolves a drop against the timeline's DOM, and never from
 * a stale drag-overlay state.
 */
function readTimelineTier(): TimelineTier {
  const raw = document
    .querySelector(".timeline-view")
    ?.getAttribute("data-timeline-tier");
  return raw === "1h" || raw === "30min" || raw === "15min" ? raw : TIMELINE_DEFAULT_TIER;
}

/**
 * 011.4: the visible week's FIRST day — the key of the rank a reorder writes.
 * The anchor is view-local state (011.1), so the view publishes the week the
 * same way it publishes the tier; the rank must name the week it was made in,
 * because the item's own `plainDate` does not stand in for it.
 */
function readTimelineWeek(): string | null {
  return document.querySelector(".timeline-view")?.getAttribute("data-timeline-week") ?? null;
}

/**
 * 011.4: the LANDING ROW of a timeline drag — the row the pointer is over.
 *
 * The same rule the landing TIME follows: the pointer is hit-tested against
 * the rendered rows, never against dnd-kit's one-render-stale `over` (004.UAT
 * R4 item 3). A pointer in the gap between two rows resolves to the nearer
 * one.
 */
function resolveTimelineRow(pointer: { x: number; y: number } | null): string | null {
  if (!pointer) return null;
  let best: { id: string; distance: number } | null = null;
  for (const row of document.querySelectorAll<HTMLElement>(".timeline-row")) {
    const id = row.dataset.rowId;
    if (!id) continue;
    const rect = row.getBoundingClientRect();
    const inside = pointer.y >= rect.top && pointer.y <= rect.bottom;
    const distance = inside
      ? 0
      : Math.min(Math.abs(pointer.y - rect.top), Math.abs(pointer.y - rect.bottom));
    if (!best || distance < best.distance) best = { id, distance };
  }
  return best?.id ?? null;
}

/**
 * 011.4: the row a timeline drag would land in. The drag's VERTICAL component
 * is ACTIVE only past the threshold (the Contract Gate's 8 px decision: a
 * displacement of exactly 8 px changes the time alone, and dnd-kit activates a
 * drag only on a movement strictly greater than 8 px). Below the threshold the
 * landing row stays the dragged item's own row.
 */
function timelineLandingRow(
  pointer: { x: number; y: number } | null,
  deltaY: number,
  ownId: string,
): string {
  if (Math.abs(deltaY) <= TIMELINE_REORDER_THRESHOLD_PX) return ownId;
  return resolveTimelineRow(pointer) ?? ownId;
}

/** 011.4: the rendered row order — the rows the user sees, top to bottom. */
function visibleTimelineRowIds(): string[] {
  return Array.from(document.querySelectorAll<HTMLElement>(".timeline-row"))
    .map((row) => row.dataset.rowId ?? "")
    .filter((id) => id.length > 0);
}

function itemToNode(item: ScheduleItem): FixtureNode {
  return {
    id: item.id,
    projectId: item.projectId ?? "",
    title: item.title,
    kind: item.kind,
    status: item.status,
    date: item.plainDate ?? "",
    updatedAt: item.updatedAt,
    ...(item.actualMinutes !== undefined ? { actualMinutes: item.actualMinutes } : {}),
    ...(item.estimatedMinutes !== undefined ? { estimatedMinutes: item.estimatedMinutes } : {}),
    ...(item.stageId ? { stageId: item.stageId } : {}),
    ...(item.endsDate ? { endsDate: item.endsDate } : {}),
    // 011.4: the timeline's row rank — carried like every other optional
    // field, so the view can order the rows the user arranged.
    ...(item.timelineRank !== undefined ? { timelineRank: item.timelineRank } : {}),
    // 013.2: the board renders the live client state, so the item's assignee
    // must ride in it — a stage write must not be the only field the views see.
    ...(item.assigneeId ? { assigneeId: item.assigneeId } : {}),
    ...(item.startsAt && item.endsAt
      ? { startsAt: item.startsAt, endsAt: item.endsAt }
      : {}),
  };
}

/**
 * 013.2: the client node as the BOARD consumes it. The board renders the LIVE
 * node state, exactly as the matrix, the calendar and the table do — so a move
 * is visible at once, and a stage set anywhere else in the app reaches the
 * board too. The projection is the board's own narrow item shape; it carries
 * no role, no agent flag and nothing the card does not show.
 */
function nodeToBoardItem(node: FixtureNode): BoardItem {
  return {
    id: node.id,
    title: node.title,
    kind: node.kind,
    projectId: node.projectId === "" ? null : node.projectId,
    ...(node.stageId ? { stageId: node.stageId } : {}),
    ...(node.assigneeId ? { assigneeId: node.assigneeId } : {}),
    ...(node.date ? { plainDate: node.date } : {}),
    ...(node.endsDate ? { endsDate: node.endsDate } : {}),
    ...(node.estimatedMinutes !== undefined ? { estimatedMinutes: node.estimatedMinutes } : {}),
    // `actualMinutes` is a number on every record the API serves; a legacy
    // string value renders as 无 rather than as a fabricated number.
    ...(typeof node.actualMinutes === "number" ? { actualMinutes: node.actualMinutes } : {}),
  };
}

type UndoEntry =
  | {
      type: "move";
      itemId: string;
      // 007.2: 跨天条整体拖拽也改 endsDate,undo 需要把旧跨度一并还原。
      from: { projectId: string; date: string; endsDate?: string | null };
    }
  | { type: "create"; itemId: string }
  | { type: "delete"; node: FixtureNode }
  | { type: "edit"; itemId: string; oldTitle: string }
  // Inspector form edit: full-field snapshot for the inverse.
  | {
      type: "node-edit";
      itemId: string;
      before: {
        title: string;
        kind: FixtureNode["kind"];
        status: FixtureNode["status"];
        stageId?: string;
        date: string;
        endsDate?: string;
        startsAt?: string;
        endsAt?: string;
        estimatedMinutes?: number;
      };
    }
  | { type: "stage-add"; stageId: string }
  | { type: "stage-rename"; stageId: string; oldTitle: string }
  | { type: "stage-recolor"; stageId: string; oldColorToken: StageColorToken }
  | { type: "stage-move"; stageId: string; direction: "up" | "down" }
  // Snapshot for the inverse: the stage itself plus every item whose stageId
  // the delete cascade cleared.
  | { type: "stage-delete"; stage: Stage; affectedItemIds: string[] }
  // Snapshot for the inverse: the project itself plus every node the delete
  // cascade removed (dated and undated alike).
  | { type: "project-delete"; project: Project; nodes: FixtureNode[] }
  | { type: "project-rename"; projectId: string; oldTitle: string }
  // Week-agenda move/resize and inbox schedule/unschedule: full snapshot for
  // the inverse (projectId + date + time range; 007.3: span end too).
  | {
      type: "node-schedule";
      itemId: string;
      before: {
        projectId: string;
        date: string;
        endsDate?: string;
        startsAt?: string;
        endsAt?: string;
      };
    }
  // 011.4: a timeline gesture that moved a ROW — and, in the same gesture,
  // the item's TIME (the two-axis block drag). One entry per gesture, so one
  // undo reverts the whole gesture.
  | {
      type: "timeline-order";
      /** The item the gesture moved. */
      itemId: string;
      /** The item's placement BEFORE the gesture (null = the time did not move). */
      before: {
        date: string;
        endsDate?: string | null;
        startsAt?: string | null;
        endsAt?: string | null;
      } | null;
      /** Every item whose rank the gesture changed: id → its rank BEFORE
       *  (undefined = the item carried no rank). */
      beforeRanks: Record<string, string | undefined>;
    };

function swapStageLocal(
  stages: Stage[],
  stageId: string,
  direction: "up" | "down",
): Stage[] {
  const index = stages.findIndex((s) => s.id === stageId);
  const target = direction === "up" ? index - 1 : index + 1;
  if (index === -1 || target < 0 || target >= stages.length) return stages;
  const next = [...stages];
  const current = next[index]!;
  next[index] = next[target]!;
  next[target] = current;
  return next;
}

type ViewMode = "matrix" | "calendar" | "table" | "board";
type CalendarMode = "month" | "week" | "timeline";

function readStoredView(): ViewMode {
  if (typeof window === "undefined") return "matrix";
  const stored = window.localStorage.getItem("sw.view");
  // 013.1: the board is the FOURTH view and rides the EXISTING `sw.view` key —
  // there is no second persistence mechanism.
  return stored === "calendar" || stored === "table" || stored === "board" ? stored : "matrix";
}

function readStoredCalendarMode(): CalendarMode {
  if (typeof window === "undefined") return "month";
  const stored = window.localStorage.getItem("sw.calendarMode");
  return stored === "week" || stored === "timeline" ? stored : "month";
}

const UNDO_LIMIT = 10;

export function PrototypeWorkspace() {
  const [state, setState] = useState<WorkspaceState | null>(null);
  const [inspectorCollapsed, setInspectorCollapsed] = useState<boolean>(
    () =>
      typeof window !== "undefined" &&
      window.localStorage.getItem("inspector-collapsed") === "1",
  );
  const [inboxCollapsed, setInboxCollapsed] = useState<boolean>(
    () =>
      typeof window !== "undefined" &&
      window.localStorage.getItem("inbox-collapsed") === "1",
  );
  // Pure UI state: never persisted to canonical data, never pushed to undo.
  // The selection itself is mirrored to localStorage so it survives reload.
  const [view, setViewState] = useState<ViewMode>(readStoredView);
  const [calendarMode, setCalendarModeState] =
    useState<CalendarMode>(readStoredCalendarMode);

  function setView(next: ViewMode) {
    window.localStorage.setItem("sw.view", next);
    setViewState(next);
  }

  function setCalendarMode(next: CalendarMode) {
    window.localStorage.setItem("sw.calendarMode", next);
    setCalendarModeState(next);
  }
  const [projects, setProjects] = useState<Project[]>([]);
  const [stages, setStages] = useState<Stage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Nodes are kept in client state so pointer/keyboard moves update the UI
  // immediately; every mutation also persists through the mutation API.
  const [nodes, setNodes] = useState<FixtureNode[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [weekPreview, setWeekPreview] = useState<WeekDropPreview | null>(null);
  // 007.2: 时间线边缘拖拽的实时跨度预览(松手才提交)。
  const [timelineResize, setTimelineResize] = useState<TimelineResizePreview | null>(null);
  // 011.3: 时间线整条拖拽的落点幽灵(松手才提交)。幽灵的落位来自与落手
  // 同一个解析(resolveTimelineTarget + timelineLanding),绝不来自 dnd-kit
  // 的 `over`(004.UAT R4 第 3 条)。
  const [timelineDrag, setTimelineDrag] = useState<TimelineDragPreview | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [grab, setGrab] = useState<KeyboardGrab | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const [newProjectAnchor, setNewProjectAnchor] = useState<AnchorRect | null>(null);
  const [createRequest, setCreateRequest] = useState<CreateCellRequest | null>(null);
  const [undoStack, setUndoStack] = useState<UndoEntry[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [importAnchor, setImportAnchor] = useState<AnchorRect | null>(null);
  const [stageAnchor, setStageAnchor] = useState<AnchorRect | null>(null);
  const [settingsAnchor, setSettingsAnchor] = useState<AnchorRect | null>(null);
  const [importPayload, setImportPayload] = useState<unknown | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const adapter = useMemo(() => createHttpScheduleAdapter(), []);

  const undoRef = useRef(undoStack);
  undoRef.current = undoStack;

  // 006.4a: focus-timer state/handlers and rollover dialog state/handlers
  // live in extracted hooks (pure code motion; same state, effects, and
  // handler logic — this component keeps the JSX and wiring).
  const { now, handleStartTimer, handlePauseTimer, handleResumeTimer, handleStopTimer } =
    useFocusTimer({
      activeTimer: state?.activeTimer,
      adapter,
      loadState,
      showNotice,
    });
  const { rolloverRows, captureOverdueIds, handleRolloverAction, dismissRollover } =
    useRollover({
      today: state?.today,
      nodes,
      projects,
      scheduleNode,
      commitNodeEdit,
    });

  function pushUndo(entry: UndoEntry) {
    setUndoStack((prev) => [...prev.slice(-(UNDO_LIMIT - 1)), entry]);
  }

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2500);
  }

  /**
   * 006.4b: shared optimistic-rollback failure point. Every node-mutation
   * seam (schedule/move/edit/title/delete) reverts through here so a failed
   * server round-trip surfaces the same zh-CN notice instead of silently
   * restoring the previous state.
   */
  function revertOptimisticNodes(previous: FixtureNode[]) {
    setNodes(previous);
    showNotice(strings.notices.updateFailed);
  }

  async function loadState() {
    const snapshot = await adapter.loadState();
    setState(snapshot);
    setProjects(snapshot.projects);
    setStages(snapshot.stages);
    setNodes(snapshot.items.map(itemToNode));
    return snapshot;
  }

  // 005.6 settings: daily capacity is workspace config, not item data — the
  // commit is intentionally NOT pushed onto the undo stack (session writes and
  // stage ops set the precedent: settings changes are re-made, not undone).
  async function commitDailyCapacity(minutes: number): Promise<boolean> {
    const ok = await adapter.updateDailyCapacity(minutes);
    if (!ok) return false;
    setState((prev) =>
      prev
        ? { ...prev, workspace: { ...prev.workspace, dailyCapacityMinutes: minutes } }
        : prev,
    );
    return true;
  }

  // 010.1: the week start is workspace config, not item data — like the daily
  // capacity, the commit is intentionally NOT pushed onto the undo stack
  // (settings changes are re-made, not undone).
  // 010.2: the settings popover is where the control now lives, and the
  // matrix's 28-day window is computed SERVER-side (`/api/state`) while the
  // month grid, week agenda and timeline read the week start out of the state
  // too — so the client RE-READS the state after the commit instead of
  // assuming the value it just picked. What lands on screen is the server's
  // answer, not the user's click.
  async function commitWeekStart(weekStart: WeekStart): Promise<boolean> {
    const ok = await adapter.updateWeekStart(weekStart);
    if (!ok) return false;
    await loadState();
    return true;
  }

  // 012.1: the team dimension's ONE explicit action. Like the other settings
  // commits it is workspace config, not item data, so it is intentionally NOT
  // pushed onto the undo stack. The state is RE-READ after the commit — the
  // server's answer (the member and the four default stages) is what lands
  // on screen, not the click.
  async function commitEnableTeamDimension(memberName: string): Promise<boolean> {
    const ok = await adapter.enableTeamDimension(memberName);
    if (!ok) return false;
    await loadState();
    return true;
  }

  useEffect(() => {
    let cancelled = false;
    loadState()
      .then((snapshot) => {
        if (cancelled) return;
        setLoading(false);
        // 005.5: overdue detection runs only here, on the initial load (not
        // after later mutations or loadState refetches).
        captureOverdueIds(snapshot);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : strings.workspace.loadFailed);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nodesRef = useRef(nodes);
  nodesRef.current = nodes;

  function applyMove(
    itemId: string,
    targetProjectId: string,
    targetDate: string,
    recordUndo: boolean,
    insertIndex?: number,
    // 007.2: undefined = 不动 endsDate;null = 清除(缩回单日);string = 新跨度。
    targetEndsDate?: string | null,
  ): MoveItemResult {
    const node = nodesRef.current.find((n) => n.id === itemId);
    if (!node) return { ok: false, reason: "not_found" };
    // 007.3: 未显式指定 endsDate 且节点跨天时,整段平移保长(与 007.2 时间线
    // 整条拖拽同规则,共享 shiftedSpanEnd)——矩阵/月历/键盘移动走同一条缝,不会
    // 留下 endsDate < date 的 400。
    const effectiveEndsDate =
      targetEndsDate === undefined ? shiftedSpanEnd(node, targetDate) : targetEndsDate;
    // Optimistic local update. Without an index the node appends (arrival
    // order); with an index it splices at that position within the target
    // cell. The adapter persists; failure reverts.
    const before = nodesRef.current;
    const moved = { ...node, projectId: targetProjectId, date: targetDate };
    if (effectiveEndsDate !== undefined) {
      moved.endsDate = effectiveEndsDate ?? undefined;
    }
    setNodes((prev) => {
      const without = prev.filter((n) => n.id !== itemId);
      if (insertIndex === undefined) return [...without, moved];
      let seen = 0;
      let position = without.length;
      for (let i = 0; i < without.length; i++) {
        const candidate = without[i]!;
        if (candidate.projectId === targetProjectId && candidate.date === targetDate) {
          if (seen === insertIndex) {
            position = i;
            break;
          }
          seen++;
        }
      }
      const next = [...without];
      next.splice(position, 0, moved);
      return next;
    });
    void adapter
      .moveItem({
        itemId,
        targetProjectId,
        targetDate,
        ...(effectiveEndsDate !== undefined ? { targetEndsDate: effectiveEndsDate } : {}),
      })
      .then((result) => {
        if (!result.ok) {
          revertOptimisticNodes(before);
        }
      });
    if (recordUndo) {
      pushUndo({
        type: "move",
        itemId,
        from: {
          projectId: node.projectId,
          date: node.date,
          // 只有这次移动真的改了跨度,undo 才需要还原 endsDate。
          ...(effectiveEndsDate !== undefined ? { endsDate: node.endsDate ?? null } : {}),
        },
      });
    }
    return { ok: true };
  }

  async function undo() {
    const entry = undoRef.current[undoRef.current.length - 1];
    if (!entry) return;
    setUndoStack((prev) => prev.slice(0, -1));
    switch (entry.type) {
      case "move": {
        const node = nodesRef.current.find((n) => n.id === entry.itemId);
        // endsDate 只在原 move 改过跨度时出现在快照里;缺省 = 保持现状。
        if (node) {
          applyMove(
            entry.itemId,
            entry.from.projectId,
            entry.from.date,
            false,
            undefined,
            entry.from.endsDate,
          );
        }
        showNotice(strings.notices.undoMove);
        return;
      }
      case "create": {
        setNodes((prev) => prev.filter((n) => n.id !== entry.itemId));
        setSelectedNodeId((prev) => (prev === entry.itemId ? null : prev));
        // Awaited so the notice signals the canonical undo has landed (a quick
        // reload would otherwise cancel the in-flight request).
        await adapter.deleteNode(entry.itemId);
        showNotice(strings.notices.undoCreate);
        return;
      }
      case "node-edit": {
        const b = entry.before;
        setNodes((prev) =>
          prev.map((n) =>
            n.id === entry.itemId
              ? {
                  ...n,
                  title: b.title,
                  kind: b.kind,
                  status: b.status,
                  stageId: b.stageId,
                  date: b.date,
                  endsDate: b.endsDate,
                  startsAt: b.startsAt,
                  endsAt: b.endsAt,
                  estimatedMinutes: b.estimatedMinutes,
                }
              : n,
          ),
        );
        await adapter.updateNode(entry.itemId, {
          title: b.title,
          kind: b.kind,
          status: b.status,
          stageId: b.stageId ?? null,
          plainDate: b.date === "" ? null : b.date,
          endsDate: b.endsDate ?? null,
          startsAt: b.startsAt ?? null,
          endsAt: b.endsAt ?? null,
          estimatedMinutes: b.estimatedMinutes ?? null,
        });
        showNotice(strings.inspector.undo);
        return;
      }
      case "edit": {
        setNodes((prev) =>
          prev.map((n) => (n.id === entry.itemId ? { ...n, title: entry.oldTitle } : n)),
        );
        await adapter.updateNode(entry.itemId, { title: entry.oldTitle });
        showNotice(strings.notices.undoEdit);
        return;
      }
      case "stage-add": {
        setStages((prev) => prev.filter((s) => s.id !== entry.stageId));
        await adapter.deleteStage(entry.stageId);
        showNotice(strings.stageNotice.undo);
        return;
      }
      case "stage-rename": {
        setStages((prev) =>
          prev.map((s) => (s.id === entry.stageId ? { ...s, title: entry.oldTitle } : s)),
        );
        await adapter.renameStage(entry.stageId, entry.oldTitle);
        showNotice(strings.stageNotice.undo);
        return;
      }
      case "stage-recolor": {
        setStages((prev) =>
          prev.map((s) =>
            s.id === entry.stageId ? { ...s, colorToken: entry.oldColorToken } : s,
          ),
        );
        await adapter.recolorStage(entry.stageId, entry.oldColorToken);
        showNotice(strings.stageNotice.undo);
        return;
      }
      case "stage-move": {
        const opposite = entry.direction === "up" ? "down" : "up";
        setStages((prev) => swapStageLocal(prev, entry.stageId, opposite));
        await adapter.moveStage(entry.stageId, opposite);
        showNotice(strings.stageNotice.undo);
        return;
      }
      case "stage-delete": {
        // Restore the stage (original id), then re-assign every item the delete
        // cascade cleared. Awaited so the notice signals the canonical restore
        // is complete (a reload before it finishes would drop the in-flight
        // writes).
        const restored = entry.stage;
        setStages((prev) => [...prev, restored]);
        setNodes((prev) =>
          prev.map((n) =>
            entry.affectedItemIds.includes(n.id) ? { ...n, stageId: restored.id } : n,
          ),
        );
        const result = await adapter.createStage({
          id: restored.id,
          title: restored.title,
          colorToken: restored.colorToken,
          // 013.2 repair: the snapshot this entry recorded is the ONLY place
          // the field survives a delete — `addStage` carries a limit forward
          // from a stage that still exists, and after the cascade there is no
          // such stage. So the restore names it, conditionally: a stage that
          // never had a limit must come back WITHOUT the field, which is what
          // renders exactly as 013.1 rendered.
          ...(restored.wipLimit !== undefined ? { wipLimit: restored.wipLimit } : {}),
        });
        if (result.ok) {
          for (const itemId of entry.affectedItemIds) {
            await adapter.updateNode(itemId, { stageId: restored.id });
          }
        }
        showNotice(strings.stageNotice.undo);
        return;
      }
      case "project-rename": {
        setProjects((prev) =>
          prev.map((p) =>
            p.id === entry.projectId ? { ...p, title: entry.oldTitle } : p,
          ),
        );
        await adapter.renameProject(entry.projectId, entry.oldTitle);
        showNotice(strings.project.undo);
        return;
      }
      case "project-delete": {
        // Restore the project first (original id and color), then every node the
        // cascade removed (original ids, cells, stage, and time range). Awaited
        // so the notice signals the canonical restore has landed (a reload
        // before it finishes would drop the in-flight writes).
        const project = entry.project;
        setProjects((prev) => [...prev, project]);
        setNodes((prev) => [...prev, ...entry.nodes]);
        const result = await adapter.createProject({
          id: project.id,
          title: project.title,
          colorToken: project.colorToken,
        });
        if (result.ok) {
          for (const node of entry.nodes) {
            await adapter.createNode({
              id: node.id,
              projectId: node.projectId,
              ...(node.date ? { plainDate: node.date } : {}),
              // 007-review R1: the span end rides along — dropping it here
              // loses the span on reload.
              ...(node.endsDate ? { endsDate: node.endsDate } : {}),
              title: node.title,
              kind: node.kind,
              status: node.status,
              ...(node.stageId ? { stageId: node.stageId } : {}),
              ...(node.startsAt && node.endsAt
                ? { startsAt: node.startsAt, endsAt: node.endsAt }
                : {}),
            });
          }
        }
        showNotice(strings.project.undo);
        return;
      }
      case "node-schedule": {
        const before = entry.before;
        setNodes((prev) =>
          prev.map((n) =>
            n.id === entry.itemId
              ? {
                  ...n,
                  projectId: before.projectId,
                  date: before.date,
                  endsDate: before.endsDate,
                  startsAt: before.startsAt,
                  endsAt: before.endsAt,
                }
              : n,
          ),
        );
        await adapter.updateNode(entry.itemId, {
          projectId: before.projectId,
          plainDate: before.date === "" ? null : before.date,
          // 007-review R4: always send endsDate — for single-day items the
          // explicit null is an idempotent clear, so a hypothetical
          // set-span-then-undo can't leave residue on the canonical record.
          endsDate: before.endsDate ?? null,
          startsAt: before.startsAt ?? null,
          endsAt: before.endsAt ?? null,
        });
        showNotice(strings.weekAgenda.undo);
        return;
      }
      case "timeline-order": {
        // 011.4: one undo reverts the whole gesture — the item's placement
        // (when the gesture moved it in time) AND every rank it changed.
        const before = entry.before;
        setNodes((prev) =>
          prev.map((n) => {
            const ranked = Object.prototype.hasOwnProperty.call(entry.beforeRanks, n.id);
            const moved = n.id === entry.itemId && before ? before : null;
            if (!ranked && !moved) return n;
            return {
              ...n,
              ...(ranked ? { timelineRank: entry.beforeRanks[n.id] } : {}),
              ...(moved
                ? {
                    date: moved.date,
                    endsDate: moved.endsDate ?? undefined,
                    startsAt: moved.startsAt ?? undefined,
                    endsAt: moved.endsAt ?? undefined,
                  }
                : {}),
            };
          }),
        );
        if (before) {
          await adapter.updateNode(entry.itemId, {
            plainDate: before.date === "" ? null : before.date,
            endsDate: before.endsDate ?? null,
            startsAt: before.startsAt ?? null,
            endsAt: before.endsAt ?? null,
          });
        }
        for (const [id, rank] of Object.entries(entry.beforeRanks)) {
          await adapter.updateNode(id, { timelineRank: rank ?? null });
        }
        showNotice(strings.notices.undoMove);
        return;
      }
      case "delete": {
        // Restore the original record (same id). Full snapshot restore (same
        // shape as the project-delete branch): stage and time range ride along
        // with the core fields.
        const restored = entry.node;
        setNodes((prev) => [...prev, restored]);
        setSelectedNodeId(restored.id);
        await adapter.createNode({
          id: restored.id,
          projectId: restored.projectId,
          ...(restored.date ? { plainDate: restored.date } : {}),
          // 007-review R1: the span end rides along — dropping it here loses
          // the span on reload (pinned by the undo-delete span e2e).
          ...(restored.endsDate ? { endsDate: restored.endsDate } : {}),
          title: restored.title,
          kind: restored.kind,
          status: restored.status,
          ...(restored.stageId ? { stageId: restored.stageId } : {}),
          ...(restored.startsAt && restored.endsAt
            ? { startsAt: restored.startsAt, endsAt: restored.endsAt }
            : {}),
        });
        showNotice(strings.notices.undoDelete);
        return;
      }
      default: {
        // Compile-time exhaustive check: a new UndoEntry variant must get its
        // own case — the old if-chain silently fell through to the delete
        // restore, which this makes impossible.
        const exhaustive: never = entry;
        throw new Error(`unknown undo entry: ${JSON.stringify(exhaustive)}`);
      }
    }
  }

  // Global Ctrl/Cmd+Z (ignored while typing in form fields).
  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === "z") {
        const target = event.target as HTMLElement | null;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
        event.preventDefault();
        void undo();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  // Alt held during a week-agenda drag switches the snap step 30 → 15 minutes.
  const altRef = useRef(false);
  useEffect(() => {
    const down = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Alt") altRef.current = true;
    };
    const up = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Alt") altRef.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  const collisionDetection: CollisionDetection = (args) => {
    // The drop target is the cell that geometrically contains the pointer —
    // not the max-area intersection, which picks the wrong row near borders
    // when cells have different heights. Outside the matrix viewport only the
    // inbox rail is a valid drop target (keeps the 003.2 clipped-cell fix).
    const view = document
      .querySelector(`[role="grid"][aria-label="${strings.matrix.regionLabel}"]`)
      ?.getBoundingClientRect();
    const pointer = args.pointerCoordinates;
    if (!view || !pointer) return pointerWithin(args);
    const inside =
      pointer.x >= view.left &&
      pointer.x <= view.right &&
      pointer.y >= view.top &&
      pointer.y <= view.bottom;
    if (!inside) {
      return pointerWithin(args)
        .filter((collision) => String(collision.id) === "inbox")
        .map((collision) => ({
          id: collision.id,
          data: { droppableContainer: collision.data?.droppableContainer, value: 1 },
        }));
    }
    const match = args.droppableContainers.find((container) => {
      const rect = container.rect.current;
      return (
        rect !== null &&
        pointer.x >= rect.left &&
        pointer.x <= rect.right &&
        pointer.y >= rect.top &&
        pointer.y <= rect.bottom
      );
    });
    return match ? [{ id: match.id, data: { droppableContainer: match, value: 1 } }] : [];
  };

  const activeNode = activeId
    ? (nodes.find((n) => n.id === activeNodeId(activeId)) ?? null)
    : null;
  const selectedNode = selectedNodeId ? (nodes.find((n) => n.id === selectedNodeId) ?? null) : null;

  /**
 * 011.4: the dragged ITEM of a drag id — the row-title gesture's id carries
 * the `trow:` prefix, but the overlay shows the item itself.
 */
function activeNodeId(activeId: string): string {
  return activeId.startsWith("trow:") ? activeId.slice("trow:".length) : activeId;
}

function handleDragStart(event: DragStartEvent) {
    const id = String(event.active.id);
    setActiveId(id);
    // The accent selection ring follows the dragged block (004.UAT R3):
    // without this, pointer-down focus selects the cell's FIRST node and the
    // highlight lands on a chip other than the one being dragged.
    const itemId = id.startsWith("block:")
      ? id.slice("block:".length)
      : id.startsWith("resize:") || id.startsWith("tresize:")
        ? null
        : id.startsWith("trow:")
          ? id.slice("trow:".length)
          : id;
    if (itemId && nodesRef.current.some((n) => n.id === itemId)) {
      setSelectedNodeId(itemId);
    }
  }

  /**
   * Ghost landing preview while a week block (or inbox time_block chip) hovers
   * a week day column. Grab-offset aware by construction: the block top tracks
   * the pointer delta wherever inside the block the drag was grabbed, so the
   * preview uses the same start+delta math the drop applies.
   *
   * The target column comes from resolveWeekGridTarget (004.UAT R4 item 3) —
   * the same shared resolution the drop applies — never from dnd-kit's `over`.
   */
  function weekPreviewFor(event: DragMoveEvent, target: WeekGridTarget): WeekDropPreview | null {
    const activeStr = String(event.active.id);
    const step = altRef.current ? 15 : 30;
    if (activeStr.startsWith("block:")) {
      const node = nodesRef.current.find((n) => n.id === activeStr.slice("block:".length));
      if (!node?.startsAt || !node.endsAt) return null;
      const duration = timeToMinutes(node.endsAt) - timeToMinutes(node.startsAt);
      const startMin = Math.max(
        AXIS_START_MIN,
        Math.min(
          AXIS_END_MIN - duration,
          snapTo(timeToMinutes(node.startsAt) + event.delta.y / PX_PER_MIN, step),
        ),
      );
      return { date: target.date, startMin, durationMin: duration };
    }
    // Chip → week grid: mirror the drop handler (time_block kind without an
    // existing time range — inbox chips and untimed dated chips alike),
    // snapped to the pointer with the default 60-minute duration.
    const node = nodesRef.current.find((n) => n.id === activeStr);
    if (!node || node.kind !== "time_block" || (node.date && node.startsAt)) return null;
    const pointerY = weekPointerFrom(event)?.y ?? null;
    if (pointerY === null) return null;
    const startMin = Math.max(
      AXIS_START_MIN,
      Math.min(
        AXIS_END_MIN - 60,
        snapTo(AXIS_START_MIN + (pointerY - target.colTop) / PX_PER_MIN, 30),
      ),
    );
    return { date: target.date, startMin, durationMin: 60 };
  }

  /**
   * 011.2 时间线边缘拖拽:由手柄 id(`tresize:{side}:{nodeId}`)+ 指针所在的
   * 轴上瞬时点算出提交后的 {date, endsDate, startsAt, endsAt}。定时项沿挂钟
   * 移动(按刻度吸附),日期级项仍是日粒度(拖回单日即清除 endsDate);与现状
   * 相同返回 null(预览不闪、drop 不提交)。预览与 drop 共用这一个结果 ——
   * 所见即所得。
   */
  function timelineResizePreview(
    activeIdStr: string,
    instant: TimelineInstant | null,
  ): TimelineResizePreview | null {
    if (!instant) return null;
    const [, side, nodeId] = activeIdStr.split(":");
    const node = nodesRef.current.find((n) => n.id === nodeId);
    if (!node) return null;
    const placement = timelineResizeResult(
      node,
      side === "left" ? "left" : "right",
      instant,
      readTimelineTier(),
    );
    return placement ? { nodeId: node.id, ...placement } : null;
  }

  function handleDragMove(event: DragMoveEvent) {
    // 007.2 时间线边缘拖拽:预览 = 同一个 timelineResizeResult,drop 只是
    // 把它提交,所见即所得。
    const activeIdStr = String(event.active.id);
    if (activeIdStr.startsWith("tresize:")) {
      const instant = resolveTimelineTarget(weekPointerFrom(event));
      const next = timelineResizePreview(activeIdStr, instant);
      setTimelineResize((prev) =>
        prev?.nodeId === next?.nodeId &&
        prev?.date === next?.date &&
        prev?.endsDate === next?.endsDate &&
        prev?.startsAt === next?.startsAt &&
        prev?.endsAt === next?.endsAt
          ? prev
          : next,
      );
      return;
    }
    // 011.3: 时间线整条拖拽的落点幽灵。幽灵的落位与落手同一个解析 ——
    // 指针命中 `.timeline-day-col` 得到瞬时点(resolveTimelineTarget),再用
    // 与 drop 相同的落位函数(timelineLanding → timelineDragResult +
    // shiftedSpanEnd)算出新位置,绝不取 dnd-kit 可能滞后的 `over`
    // (004.UAT R4 第 3 条)。幽灵只写视图状态,不写任何数据;真正落手时才
    // 提交。
    //
    // 时间线是唯一渲染 `.timeline-day-col` 的视图(三种日历模式互斥),所以
    // 只有在时间线视图里才会走到这里。
    if (document.querySelector(".timeline-view")) {
      const pointer = weekPointerFrom(event);
      const instant = resolveTimelineTarget(pointer);
      const node = nodesRef.current.find((n) => n.id === activeIdStr);
      const landing =
        instant && node ? timelineLanding(node, instant, readTimelineTier()) : null;
      // 011.4: the landing ROW — the ghost sits in the row the block would
      // take. Below the vertical threshold the vertical component is inactive
      // and the landing row stays the dragged item's own row.
      const rowId = node ? timelineLandingRow(pointer, event.delta.y, node.id) : null;
      setTimelineDrag(landing && node && rowId ? { nodeId: node.id, rowId, ...landing } : null);
      return;
    }
    setTimelineDrag(null);
    // Week-grid ghost: the target column resolves from the pointer position
    // (shared with the drop), never from dnd-kit's `over` — onDragMove fires
    // with a one-render-stale `over` (004.UAT R4 item 3).
    const weekTarget = resolveWeekGridTarget(weekPointerFrom(event));
    if (weekTarget) {
      setDropTarget(null);
      const next = weekPreviewFor(event, weekTarget);
      setWeekPreview((prev) =>
        prev?.date === next?.date &&
        prev?.startMin === next?.startMin &&
        prev?.durationMin === next?.durationMin
          ? prev
          : next,
      );
      return;
    }
    setWeekPreview(null);
    if (!event.over) {
      setDropTarget(null);
      return;
    }
    const overId = String(event.over.id);
    // Non-matrix droppables need no insertion-index tracking. (The week time
    // grid is owned by resolveWeekGridTarget above.)
    if (
      overId.startsWith("month:") ||
      overId.startsWith("week-allday:") ||
      overId.startsWith("timeline:") ||
      overId === "inbox"
    ) {
      setDropTarget(null);
      return;
    }
    const [projectId, date] = overId.split(":");
    if (!projectId || !date) {
      setDropTarget(null);
      return;
    }
    // Insertion index from pointer Y relative to the cell's chips.
    const activator = event.activatorEvent as Partial<PointerEvent>;
    const pointerY =
      typeof activator.clientY === "number" ? activator.clientY + event.delta.y : null;
    const cellEl = document.querySelector(
      `[data-project-id="${projectId}"] [role="gridcell"][data-date="${date}"]`,
    );
    if (pointerY === null || !cellEl) {
      setDropTarget(null);
      return;
    }
    let index = 0;
    cellEl.querySelectorAll('[data-testid="schedule-node"]').forEach((chip) => {
      const rect = chip.getBoundingClientRect();
      if (pointerY > rect.top + rect.height / 2) index++;
    });
    setDropTarget((prev) =>
      prev?.projectId === projectId && prev?.date === date && prev?.index === index
        ? prev
        : { projectId, date, index },
    );
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    setWeekPreview(null);
    setTimelineResize(null);
    // 011.3: 幽灵随拖拽结束而消失(松手)。
    setTimelineDrag(null);
    const insert = dropTarget;
    setDropTarget(null);
    const activeIdStr = String(active.id);

    // 007.2/011.2 时间线边缘 resize:目标瞬时点由指针命中 `.timeline-day-col`
    // 解析(与预览同一个 resolveTimelineTarget,绝不用可能滞后的 `over`);
    // 结果与现状相同则不提交。
    if (activeIdStr.startsWith("tresize:")) {
      const instant = resolveTimelineTarget(weekPointerFrom(event));
      const result = timelineResizePreview(activeIdStr, instant);
      if (!result) return;
      void commitNodeEdit(result.nodeId, {
        plainDate: result.date,
        endsDate: result.endsDate ?? null,
        startsAt: result.startsAt ?? null,
        endsAt: result.endsAt ?? null,
      });
      return;
    }

    // Week-agenda bottom-edge resize: only the vertical delta matters.
    if (activeIdStr.startsWith("resize:")) {
      const itemId = activeIdStr.slice("resize:".length);
      const node = nodesRef.current.find((n) => n.id === itemId);
      if (!node?.startsAt || !node.endsAt) return;
      const step = altRef.current ? 15 : 30;
      const start = timeToMinutes(node.startsAt);
      let newEnd = snapTo(timeToMinutes(node.endsAt) + event.delta.y / PX_PER_MIN, step);
      // Duration floor = snap step; the end may reach 24:00 itself (004.10b:
      // the day boundary is a valid endsAt).
      newEnd = Math.max(start + step, Math.min(AXIS_END_MIN, newEnd));
      void updateNodeSchedule(itemId, {
        date: node.date,
        startsAt: node.startsAt,
        endsAt: minutesToTime(newEnd),
      });
      return;
    }

    // Any dated node dropped on the inbox rail: clear date (+time range).
    // Checked before the block branch so week blocks can be unscheduled too.
    if (over && String(over.id) === "inbox") {
      const itemId = activeIdStr.startsWith("block:")
        ? activeIdStr.slice("block:".length)
        : activeIdStr;
      const node = nodesRef.current.find((n) => n.id === itemId);
      if (!node || !node.date) return;
      // 007.3: endsDate requires plainDate — unscheduling a span clears the
      // span end in the same patch, or the API 400s.
      void scheduleNode(itemId, { date: null, endsDate: null, startsAt: null, endsAt: null }).then(() =>
        showNotice(strings.inbox.unscheduled),
      );
      return;
    }

    // Week-agenda block body drag: cross-column date + snapped start time.
    if (activeIdStr.startsWith("block:")) {
      const itemId = activeIdStr.slice("block:".length);
      const node = nodesRef.current.find((n) => n.id === itemId);
      if (!node?.startsAt || !node.endsAt) return;
      const step = altRef.current ? 15 : 30;
      const duration = timeToMinutes(node.endsAt) - timeToMinutes(node.startsAt);
      let newStart = snapTo(timeToMinutes(node.startsAt) + event.delta.y / PX_PER_MIN, step);
      newStart = Math.max(AXIS_START_MIN, Math.min(AXIS_END_MIN - duration, newStart));
      // Same shared resolution as the ghost preview (004.UAT R4 item 3): the
      // drop lands exactly where the ghost sat, even when dnd-kit's `over` is
      // stale or null (inter-column gap).
      const date = resolveWeekGridTarget(weekPointerFrom(event))?.date ?? node.date;
      void updateNodeSchedule(itemId, {
        date,
        startsAt: minutesToTime(newStart),
        endsAt: minutesToTime(newStart + duration),
      });
      return;
    }

    // 011.4: the ROW-TITLE reorder gesture — vertical only, the item's time
    // is untouched. The gesture moves the row the pointer is over; below the
    // vertical threshold it moves nothing.
    if (activeIdStr.startsWith("trow:")) {
      const itemId = activeIdStr.slice("trow:".length);
      const node = nodesRef.current.find((n) => n.id === itemId);
      if (!node) return;
      const landingRowId = timelineLandingRow(weekPointerFrom(event), event.delta.y, itemId);
      if (landingRowId === itemId) return;
      const plan = planTimelineOrder(itemId, landingRowId);
      if (!plan) return;
      void commitTimelineOrder({ itemId, before: null, placement: null, ranks: plan.ranks });
      return;
    }

    // 006.2/011.2 timeline bar drag: the drop target resolves to an INSTANT
    // by pointer hit-testing against the axis (resolveTimelineTarget), never
    // dnd-kit's `over` — same shared-resolution rule as the week grid
    // (004.UAT R4 item 3). Only already-dated bars move; an inbox chip over
    // the timeline is a no-op (no create/schedule here).
    const pointer = weekPointerFrom(event);
    const instant = resolveTimelineTarget(pointer);
    if (instant) {
      const node = nodesRef.current.find((n) => n.id === activeIdStr);
      if (!node || !node.date) return;
      // 011.4: the VERTICAL component of the two-axis drag — the row the
      // block would take. Below the threshold the gesture changes the time
      // alone (the Contract Gate's 8 px decision).
      const landingRowId = timelineLandingRow(pointer, event.delta.y, node.id);
      const plan = landingRowId !== node.id ? planTimelineOrder(node.id, landingRowId) : null;
      // 011.2 挂钟拖拽:定时项的起点跟着指针走(按当前刻度吸附),时长不变,
      // 终点随之平移;undo 还原日期与时间。
      const placement = timelineDragResult(node, instant, readTimelineTier());
      if (placement) {
        // 011.4: the time and the row move in the SAME gesture — one write
        // pass, one undo entry.
        void commitTimelineOrder({
          itemId: node.id,
          before: {
            date: node.date,
            endsDate: node.endsDate ?? null,
            startsAt: node.startsAt ?? null,
            endsAt: node.endsAt ?? null,
          },
          placement: {
            date: placement.date,
            startsAt: placement.startsAt ?? null,
            endsAt: placement.endsAt ?? null,
          },
          ranks: plan?.ranks ?? {},
        });
        setSelectedNodeId(node.id);
        return;
      }
      // 日期级项(以及整段平移的跨天条)保持日粒度移动:它不获得时刻。
      if (node.date === instant.date && !plan) return;
      // 007.2: 跨天条整体拖拽保长——endsDate 随 date 平移相同天数(共享
      // shiftedSpanEnd 规则)。
      const targetEndsDate = shiftedSpanEnd(node, instant.date);
      const before = {
        date: node.date,
        endsDate: node.endsDate ?? null,
        startsAt: node.startsAt ?? null,
        endsAt: node.endsAt ?? null,
      };
      const result = applyMove(
        activeIdStr,
        node.projectId,
        instant.date,
        !plan,
        undefined,
        targetEndsDate,
      );
      if (result.ok) {
        // 011.4: the row moves in the same gesture; the undo entry covers
        // both the date and the ranks.
        if (plan) {
          void commitTimelineOrder({ itemId: node.id, before, placement: null, ranks: plan.ranks });
        }
        setSelectedNodeId(activeIdStr);
      }
      return;
    }

    if (!over) return;
    const overId = String(over.id);

    // A `timeline:` droppable that reached here was not under the pointer —
    // never parse it as a matrix "projectId:date" cell id.
    if (overId.startsWith("timeline:")) return;

    // Chip onto the week all-day strip: set the date only. Inbox chips get
    // the 已排期 notice; all-day strip chips (dated) move date-only like a
    // matrix move (004.UAT R3), keeping any time range they carry.
    if (overId.startsWith("week-allday:")) {
      const targetDate = overId.slice("week-allday:".length);
      const node = nodesRef.current.find((n) => n.id === activeIdStr);
      if (!node || node.date === targetDate) return;
      // 007.3: 跨天片整段平移保长(共享 shiftedSpanEnd 规则)。只有起点日的片
      // 可拖,所以 date 即段起点,直接平移 endsDate。
      const shiftedEnd = shiftedSpanEnd(node, targetDate);
      void scheduleNode(node.id, {
        date: targetDate,
        // Inbox chips carry no times; a dated chip keeps its time range.
        ...(node.date ? {} : { startsAt: null, endsAt: null }),
        ...(shiftedEnd ? { endsDate: shiftedEnd } : {}),
      }).then(() => {
        if (!node.date) showNotice(strings.inbox.scheduled);
      });
      setSelectedNodeId(node.id);
      return;
    }
    // Chip onto the week time grid: time_block gets a snapped startsAt plus a
    // default 60-minute duration; other kinds take the date only and land in
    // the all-day strip (kind is never silently changed). Inbox chips and
    // dated all-day strip chips follow the same rules (004.UAT R3); a dated
    // chip keeps its existing time range when it lands date-only.
    // The target column uses the same shared resolution as the ghost preview
    // (004.UAT R4 item 3), so preview ≡ drop by construction.
    const weekTarget = resolveWeekGridTarget(weekPointerFrom(event));
    if (weekTarget) {
      const targetDate = weekTarget.date;
      const node = nodesRef.current.find((n) => n.id === activeIdStr);
      if (!node) return;
      const fromInbox = !node.date;
      if (node.kind === "time_block" && (fromInbox || !node.startsAt)) {
        const pointerY = weekPointerFrom(event)?.y ?? null;
        let startMin = 9 * 60;
        if (pointerY !== null) {
          startMin = snapTo(
            AXIS_START_MIN + (pointerY - weekTarget.colTop) / PX_PER_MIN,
            30,
          );
        }
        startMin = Math.max(AXIS_START_MIN, Math.min(AXIS_END_MIN - 60, startMin));
        void scheduleNode(node.id, {
          date: targetDate,
          startsAt: minutesToTime(startMin),
          endsAt: minutesToTime(startMin + 60),
        }).then(() => {
          if (fromInbox) showNotice(strings.inbox.scheduled);
        });
      } else {
        if (node.date === targetDate) return;
        // 007.3: 跨天片落到时间网格仍进全天条,整段平移保长(共享
        // shiftedSpanEnd 规则)。
        const shiftedEnd = shiftedSpanEnd(node, targetDate);
        void scheduleNode(node.id, {
          date: targetDate,
          // Inbox chips carry no times; a dated chip keeps its time range.
          ...(fromInbox ? { startsAt: null, endsAt: null } : {}),
          ...(shiftedEnd ? { endsDate: shiftedEnd } : {}),
        }).then(() => {
          if (fromInbox) showNotice(strings.inbox.scheduled);
        });
      }
      setSelectedNodeId(node.id);
      return;
    }
    // Month-calendar drop: only the date changes; the node keeps its project.
    if (overId.startsWith("month:")) {
      const targetDate = overId.slice("month:".length);
      const node = nodesRef.current.find((n) => n.id === String(active.id));
      if (!node || node.date === targetDate) return;
      // Inbox (undated) chip: schedule with the full snapshot undo command.
      if (!node.date) {
        void scheduleNode(node.id, { date: targetDate }).then(() => {
          showNotice(strings.inbox.scheduled);
        });
        setSelectedNodeId(node.id);
        return;
      }
      const result = applyMove(String(active.id), node.projectId, targetDate, true);
      if (result.ok) setSelectedNodeId(String(active.id));
      return;
    }
    const [targetProjectId, targetDate] = overId.split(":");
    if (!targetProjectId || !targetDate) return;
    // Inbox (undated) chip onto a matrix cell: set project + date in one
    // undoable command (the target row's project may differ).
    const dragged = nodesRef.current.find((n) => n.id === String(active.id));
    if (dragged && !dragged.date) {
      void scheduleNode(dragged.id, {
        projectId: targetProjectId,
        date: targetDate,
      }).then(() => {
        showNotice(strings.inbox.scheduled);
      });
      setSelectedNodeId(dragged.id);
      return;
    }
    const index =
      insert?.projectId === targetProjectId && insert?.date === targetDate
        ? insert.index
        : undefined;
    const result = applyMove(String(active.id), targetProjectId, targetDate, true, index);
    if (result.ok) setSelectedNodeId(String(active.id));
  }

  function handleDragCancel(_: DragCancelEvent) {
    setActiveId(null);
    setDropTarget(null);
    setWeekPreview(null);
    setTimelineResize(null);
    // 011.3: 幽灵随拖拽取消而消失(Esc / 在外面松手)。
    setTimelineDrag(null);
  }

  function handleNodeKeyDown(node: FixtureNode, event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === " ") {
      event.preventDefault();
      if (grab && grab.nodeId === node.id) {
        const result = applyMove(grab.nodeId, grab.targetProjectId, grab.targetDate, true);
        if (result.ok) setSelectedNodeId(grab.nodeId);
        setGrab(null);
      } else if (!grab) {
        setGrab({ nodeId: node.id, targetProjectId: node.projectId, targetDate: node.date });
      }
      return;
    }
    if (!grab || grab.nodeId !== node.id) return;
    if (!state) return;
    const days = generateDays(state.rangeStart, state.rangeEnd);
    const projIdx = projects.findIndex((p) => p.id === grab.targetProjectId);
    const dayIdx = days.indexOf(grab.targetDate);
    switch (event.key) {
      case "ArrowUp": {
        event.preventDefault();
        const next = projects[projIdx - 1];
        if (next) setGrab({ ...grab, targetProjectId: next.id });
        break;
      }
      case "ArrowDown": {
        event.preventDefault();
        const next = projects[projIdx + 1];
        if (next) setGrab({ ...grab, targetProjectId: next.id });
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        const next = days[dayIdx - 1];
        if (next) setGrab({ ...grab, targetDate: next });
        break;
      }
      case "ArrowRight": {
        event.preventDefault();
        const next = days[dayIdx + 1];
        if (next) setGrab({ ...grab, targetDate: next });
        break;
      }
      case "Escape": {
        event.preventDefault();
        setGrab(null);
        break;
      }
    }
  }

  if (loading) {
    return (
      <main className="prototype">
        <div className="loading">{strings.workspace.loading}</div>
      </main>
    );
  }

  if (error || !state) {
    return (
      <main className="prototype">
        <div className="error">{error ?? strings.workspace.loadFailed}</div>
      </main>
    );
  }

  const days = generateDays(state.rangeStart, state.rangeEnd);
  // 013.2: the board reads the LIVE nodes — the same state the other three
  // views render — so a move is visible at once.
  const boardItems: BoardItem[] = nodes.map(nodeToBoardItem);
  const projectViews: ProjectView[] = projects.map((p) => ({
    id: p.id,
    title: p.title,
    colorToken: p.colorToken,
  }));
  const isEmpty = projectViews.length === 0;
  const activeTimer = state.activeTimer;
  // 005.6 capacity warning: pure visualization derived from live nodes state
  // (nothing persisted). Raw-optional canonical value; unset ⇒ 480 fallback.
  const dailyCapacity = state.workspace.dailyCapacityMinutes ?? DEFAULT_DAILY_CAPACITY_MINUTES;
  const overCapacity = overCapacityByDate(nodes, dailyCapacity);

  async function createProject(title: string): Promise<string | null> {
    const result = await adapter.createProject({ title });
    if (!result.ok) return result.error;
    setProjects((prev) => [...prev, result.project]);
    return null;
  }

  async function addStage(title: string): Promise<void> {
    const result = await adapter.createStage({ title, colorToken: "blue" });
    if (!result.ok) return;
    setStages((prev) => [...prev, result.stage]);
    pushUndo({ type: "stage-add", stageId: result.stage.id });
    showNotice(strings.stageNotice.added);
  }

  async function renameStageById(stageId: string, title: string): Promise<void> {
    const oldTitle = stages.find((s) => s.id === stageId)?.title;
    const ok = await adapter.renameStage(stageId, title);
    if (!ok) return;
    setStages((prev) => prev.map((s) => (s.id === stageId ? { ...s, title } : s)));
    if (oldTitle !== undefined) pushUndo({ type: "stage-rename", stageId, oldTitle });
    showNotice(strings.stageNotice.renamed);
  }

  async function deleteStageById(stageId: string): Promise<void> {
    const stage = stages.find((s) => s.id === stageId);
    if (!stage) return;
    const affectedItemIds = nodesRef.current
      .filter((n) => n.stageId === stageId)
      .map((n) => n.id);
    const ok = await adapter.deleteStage(stageId);
    if (!ok) return;
    setStages((prev) => prev.filter((s) => s.id !== stageId));
    // Mirror the core cascade locally: referencing nodes lose their stageId.
    setNodes((prev) =>
      prev.map((n) => {
        if (n.stageId !== stageId) return n;
        const { stageId: _cleared, ...rest } = n;
        return rest;
      }),
    );
    pushUndo({ type: "stage-delete", stage, affectedItemIds });
    showNotice(strings.stageNotice.deleted);
  }

  async function recolorStageById(stageId: string, colorToken: StageColorToken): Promise<void> {
    const oldColorToken = stages.find((s) => s.id === stageId)?.colorToken;
    const ok = await adapter.recolorStage(stageId, colorToken);
    if (!ok) return;
    setStages((prev) => prev.map((s) => (s.id === stageId ? { ...s, colorToken } : s)));
    if (oldColorToken !== undefined) {
      pushUndo({ type: "stage-recolor", stageId, oldColorToken });
    }
    showNotice(strings.stageNotice.recolored);
  }

  async function moveStageById(stageId: string, direction: "up" | "down"): Promise<void> {
    const ok = await adapter.moveStage(stageId, direction);
    if (!ok) return;
    setStages((prev) => swapStageLocal(prev, stageId, direction));
    pushUndo({ type: "stage-move", stageId, direction });
    showNotice(strings.stageNotice.moved);
  }

  /**
   * 013.2: a card MOVE — the board's one write.
   *
   * It goes through the EXISTING `updateNode` → `PUT /api/items/[id]` route and
   * names ONLY `stageId` (an explicit null clears it for the catch-all
   * column), so every other field is carried forward by the route. The move is
   * an ITEM mutation, so it joins the existing undo stack as the same
   * `node-edit` snapshot the inspector pushes — Ctrl+Z restores the card's
   * old column.
   */
  async function moveCardToStage(itemId: string, stageId: string | null): Promise<void> {
    const node = nodesRef.current.find((n) => n.id === itemId);
    if (!node) return;
    const previous = nodesRef.current;
    pushUndo({
      type: "node-edit",
      itemId,
      before: {
        title: node.title,
        kind: node.kind,
        status: node.status,
        ...(node.stageId ? { stageId: node.stageId } : {}),
        date: node.date,
        ...(node.endsDate ? { endsDate: node.endsDate } : {}),
        ...(node.startsAt ? { startsAt: node.startsAt } : {}),
        ...(node.endsAt ? { endsAt: node.endsAt } : {}),
        ...(node.estimatedMinutes !== undefined
          ? { estimatedMinutes: node.estimatedMinutes }
          : {}),
      },
    });
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id !== itemId) return n;
        if (stageId === null) {
          const { stageId: _cleared, ...rest } = n;
          return rest;
        }
        return { ...n, stageId };
      }),
    );
    const ok = await adapter.updateNode(itemId, { stageId });
    if (!ok) revertOptimisticNodes(previous);
  }

  /**
   * 013.2: set or CLEAR a stage's WIP limit through the EXISTING stage route.
   * It is a stage-configuration write like a rename or a recolour, so the
   * local stage list is mirrored optimistically and the server's refusal
   * restores it.
   */
  async function setStageLimit(stageId: string, wipLimit: number | null): Promise<void> {
    const previous = stages;
    setStages((prev) =>
      prev.map((stage) => {
        if (stage.id !== stageId) return stage;
        if (wipLimit === null) {
          const { wipLimit: _cleared, ...rest } = stage;
          return rest;
        }
        return { ...stage, wipLimit };
      }),
    );
    const ok = await adapter.setStageWipLimit(stageId, wipLimit);
    if (!ok) {
      setStages(previous);
      showNotice(strings.notices.updateFailed);
    }
  }

  async function renameProjectById(projectId: string, title: string): Promise<void> {
    const project = projects.find((p) => p.id === projectId);
    if (!project || project.title === title) return;
    const ok = await adapter.renameProject(projectId, title);
    if (!ok) return;
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, title } : p)));
    pushUndo({ type: "project-rename", projectId, oldTitle: project.title });
    showNotice(strings.project.renamed);
  }

  async function deleteProjectById(projectId: string): Promise<void> {
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;
    // Snapshot before the cascade so a single undo restores everything.
    const removedNodes = nodesRef.current.filter((n) => n.projectId === projectId);
    const ok = await adapter.deleteProject(projectId);
    if (!ok) return;
    // The API cascades to every item of the project; mirror that locally.
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    setNodes((prev) => prev.filter((n) => n.projectId !== projectId));
    setSelectedNodeId((prev) =>
      prev && removedNodes.some((n) => n.id === prev) ? null : prev,
    );
    pushUndo({ type: "project-delete", project, nodes: removedNodes });
    showNotice(strings.project.deleted);
  }

  async function updateNodeSchedule(
    itemId: string,
    patch: { date: string; startsAt: string; endsAt: string },
  ): Promise<void> {
    const node = nodesRef.current.find((n) => n.id === itemId);
    if (!node) return;
    if (
      node.date === patch.date &&
      node.startsAt === patch.startsAt &&
      node.endsAt === patch.endsAt
    ) {
      return;
    }
    const before = {
      projectId: node.projectId,
      date: node.date,
      startsAt: node.startsAt,
      endsAt: node.endsAt,
    };
    const previous = nodesRef.current;
    setNodes((prev) =>
      prev.map((n) =>
        n.id === itemId
          ? { ...n, date: patch.date, startsAt: patch.startsAt, endsAt: patch.endsAt }
          : n,
      ),
    );
    pushUndo({ type: "node-schedule", itemId, before });
    const ok = await adapter.updateNode(itemId, {
      plainDate: patch.date,
      startsAt: patch.startsAt,
      endsAt: patch.endsAt,
    });
    if (!ok) revertOptimisticNodes(previous);
  }

  /**
   * Inbox schedule/unschedule: project, date, and time range in one command.
   * Like commitNodeEdit it reports success: false when the node is gone or the
   * write failed (the optimistic local change is already reverted then).
   */
  async function scheduleNode(
    itemId: string,
    patch: {
      projectId?: string;
      date: string | null;
      // 007.3: string 平移跨度;null 清除(取消排期必须同 patch 清除,否则 400)。
      endsDate?: string | null;
      startsAt?: string | null;
      endsAt?: string | null;
    },
  ): Promise<boolean> {
    const node = nodesRef.current.find((n) => n.id === itemId);
    if (!node) return false;
    const before = {
      projectId: node.projectId,
      date: node.date,
      endsDate: node.endsDate,
      startsAt: node.startsAt,
      endsAt: node.endsAt,
    };
    const previous = nodesRef.current;
    const nextDate = patch.date === null ? "" : patch.date;
    const nextEndsDate =
      patch.endsDate === null ? undefined : (patch.endsDate ?? node.endsDate);
    const nextStartsAt =
      patch.startsAt === null ? undefined : (patch.startsAt ?? node.startsAt);
    const nextEndsAt = patch.endsAt === null ? undefined : (patch.endsAt ?? node.endsAt);
    setNodes((prev) =>
      prev.map((n) =>
        n.id === itemId
          ? {
              ...n,
              projectId: patch.projectId ?? n.projectId,
              date: nextDate,
              endsDate: nextEndsDate,
              startsAt: nextStartsAt,
              endsAt: nextEndsAt,
              // Mirror the server write: the item just changed, so it is the
              // newest — the all-day strip orders by updatedAt (004.UAT R4).
              updatedAt: new Date().toISOString(),
            }
          : n,
      ),
    );
    pushUndo({ type: "node-schedule", itemId, before });
    const ok = await adapter.updateNode(itemId, {
      ...(patch.projectId ? { projectId: patch.projectId } : {}),
      plainDate: patch.date,
      ...(patch.endsDate !== undefined ? { endsDate: patch.endsDate } : {}),
      ...(patch.startsAt !== undefined || patch.endsAt !== undefined
        ? {
            startsAt: patch.startsAt ?? null,
            endsAt: patch.endsAt ?? null,
          }
        : {}),
    });
    if (!ok) {
      revertOptimisticNodes(previous);
      return false;
    }
    return true;
  }

  /** Inspector form commit: full-field snapshot undo, revert on failure. */
  async function commitNodeEdit(
    itemId: string,
    patch: NodeEditPatch,
  ): Promise<boolean> {
    const node = nodesRef.current.find((n) => n.id === itemId);
    if (!node) return false;
    const before = {
      title: node.title,
      kind: node.kind,
      status: node.status,
      stageId: node.stageId,
      date: node.date,
      endsDate: node.endsDate,
      startsAt: node.startsAt,
      endsAt: node.endsAt,
      estimatedMinutes: node.estimatedMinutes,
    };
    const previous = nodesRef.current;
    setNodes((prev) =>
      prev.map((n) => {
        if (n.id !== itemId) return n;
        const next = { ...n };
        if (patch.title !== undefined) next.title = patch.title;
        if (patch.kind !== undefined) next.kind = patch.kind as FixtureNode["kind"];
        if (patch.status !== undefined) next.status = patch.status as FixtureNode["status"];
        if (patch.stageId !== undefined) next.stageId = patch.stageId ?? undefined;
        if (patch.plainDate !== undefined) next.date = patch.plainDate ?? "";
        if (patch.endsDate !== undefined) next.endsDate = patch.endsDate ?? undefined;
        if (patch.startsAt !== undefined) next.startsAt = patch.startsAt ?? undefined;
        if (patch.endsAt !== undefined) next.endsAt = patch.endsAt ?? undefined;
        if (patch.estimatedMinutes !== undefined) {
          next.estimatedMinutes = patch.estimatedMinutes ?? undefined;
        }
        return next;
      }),
    );
    pushUndo({ type: "node-edit", itemId, before });
    const ok = await adapter.updateNode(itemId, patch);
    if (!ok) {
      revertOptimisticNodes(previous);
      return false;
    }
    showNotice(strings.inspector.updated);
    return true;
  }

  /**
   * 011.4: the plan of a ROW reorder — the new order of the visible week and
   * the rank every item of that week carries afterwards.
   *
   * The rows are read from the RENDERED order (the order the user sees), the
   * dragged item is removed and re-inserted at the target row's index — so it
   * takes the target's position and the rows between shift to make room — and
   * EVERY item of that week gets a rank. The first manual reorder therefore
   * materializes that week only; every other week keeps the derived order
   * until the user rearranges it too.
   */
  function planTimelineOrder(
    itemId: string,
    targetRowId: string,
  ): { week: string; itemId: string; order: string[]; ranks: Record<string, string> } | null {
    const week = readTimelineWeek();
    if (!week) return null;
    const order = visibleTimelineRowIds();
    const from = order.indexOf(itemId);
    const to = order.indexOf(targetRowId);
    if (from < 0 || to < 0) return null;
    const next = [...order];
    next.splice(from, 1);
    next.splice(to, 0, itemId);
    const ranks: Record<string, string> = {};
    next.forEach((id, index) => {
      ranks[id] = encodeTimelineRank({ week, position: index + 1 });
    });
    return { week, itemId, order: next, ranks };
  }

  /**
   * 011.4: commit a timeline gesture that moved a ROW — and, in the same
   * gesture, the item's TIME (the two-axis block drag).
   *
   * ONE optimistic pass (the whole gesture lands together, so no intermediate
   * order is ever observable), ONE undo entry (one undo reverts the gesture)
   * and ONE write per affected item.
   */
  async function commitTimelineOrder(params: {
    itemId: string;
    /** The item's placement BEFORE the gesture (null = the time did not move). */
    before: {
      date: string;
      endsDate?: string | null;
      startsAt?: string | null;
      endsAt?: string | null;
    } | null;
    /** The item's NEW placement (the horizontal component), or null. */
    placement: {
      date: string;
      endsDate?: string | null;
      startsAt?: string | null;
      endsAt?: string | null;
    } | null;
    /** The new ranks of the visible week (the vertical component). */
    ranks: Record<string, string>;
  }): Promise<boolean> {
    const beforeRanks: Record<string, string | undefined> = {};
    const changedRanks: Record<string, string> = {};
    for (const [id, rank] of Object.entries(params.ranks)) {
      const current = nodesRef.current.find((n) => n.id === id)?.timelineRank;
      beforeRanks[id] = current;
      // Only the items whose rank really changes are written — the write
      // stays small, and an item that keeps its rank keeps its timestamp.
      if (current !== rank) changedRanks[id] = rank;
    }
    const previous = nodesRef.current;
    setNodes((prev) =>
      prev.map((n) => {
        const rank = changedRanks[n.id];
        const moved = n.id === params.itemId && params.placement ? params.placement : null;
        if (rank === undefined && !moved) return n;
        return {
          ...n,
          ...(rank !== undefined ? { timelineRank: rank } : {}),
          ...(moved
            ? {
                date: moved.date,
                endsDate: moved.endsDate ?? undefined,
                startsAt: moved.startsAt ?? undefined,
                endsAt: moved.endsAt ?? undefined,
                updatedAt: new Date().toISOString(),
              }
            : {}),
        };
      }),
    );
    pushUndo({
      type: "timeline-order",
      itemId: params.itemId,
      before: params.before,
      beforeRanks,
    });
    const writes: Promise<boolean>[] = [];
    for (const [id, rank] of Object.entries(changedRanks)) {
      const moved = id === params.itemId && params.placement ? params.placement : null;
      writes.push(
        adapter.updateNode(id, {
          timelineRank: rank,
          ...(moved
            ? {
                plainDate: moved.date,
                startsAt: moved.startsAt ?? null,
                endsAt: moved.endsAt ?? null,
                ...(moved.endsDate !== undefined ? { endsDate: moved.endsDate } : {}),
              }
            : {}),
        }),
      );
    }
    // A gesture that moved the item in TIME only (no reorder) still writes
    // the time — the rank map is empty then.
    if (params.placement && !Object.prototype.hasOwnProperty.call(changedRanks, params.itemId)) {
      writes.push(
        adapter.updateNode(params.itemId, {
          plainDate: params.placement.date,
          startsAt: params.placement.startsAt ?? null,
          endsAt: params.placement.endsAt ?? null,
          ...(params.placement.endsDate !== undefined ? { endsDate: params.placement.endsDate } : {}),
        }),
      );
    }
    const results = await Promise.all(writes);
    if (results.some((ok) => !ok)) {
      revertOptimisticNodes(previous);
      return false;
    }
    return true;
  }

  async function createNode(
    title: string,
    kind: NodeKind,
    stageId?: string,
    projectIdArg?: string,
    startsAt?: string,
    endsAt?: string,
    toInbox?: boolean,
  ): Promise<string | null> {
    if (!createRequest) return strings.newNode.noTargetCell;
    const projectId = projectIdArg ?? createRequest.projectId;
    if (!projectId) return strings.newNode.noProject;
    const undated = createRequest.undated || toInbox;
    const result = await adapter.createNode({
      projectId,
      ...(undated ? {} : { plainDate: createRequest.date }),
      title,
      kind,
      ...(stageId ? { stageId } : {}),
      // No date means no time range: an inbox-bound node is submitted without
      // a time range, even if the form had one filled in.
      ...(undated || !startsAt || !endsAt ? {} : { startsAt, endsAt }),
    });
    if (!result.ok) return result.error;
    setNodes((prev) => [...prev, itemToNode(result.item)]);
    setSelectedNodeId(result.item.id);
    pushUndo({ type: "create", itemId: result.item.id });
    return null;
  }

  function deleteNode(nodeId: string): void {
    // Optimistic removal; restore on failure. Full node kept for undo-delete.
    const node = nodesRef.current.find((n) => n.id === nodeId);
    if (!node) return;
    const before = nodesRef.current;
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setSelectedNodeId((prev) => (prev === nodeId ? null : prev));
    pushUndo({ type: "delete", node });
    void adapter.deleteNode(nodeId).then((ok) => {
      if (!ok) revertOptimisticNodes(before);
    });
  }

  function editNodeTitle(nodeId: string, title: string): void {
    const node = nodesRef.current.find((n) => n.id === nodeId);
    if (!node || node.title === title) return;
    const before = nodesRef.current;
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, title } : n)));
    pushUndo({ type: "edit", itemId: nodeId, oldTitle: node.title });
    void adapter.updateNode(nodeId, { title }).then((ok) => {
      if (!ok) revertOptimisticNodes(before);
    });
  }

  // Selecting a node also surfaces the inspector (auto-expand if collapsed).
  function selectNode(nodeId: string): void {
    setSelectedNodeId(nodeId);
    setInspectorCollapsed((prev) => {
      if (prev) window.localStorage.setItem("inspector-collapsed", "0");
      return false;
    });
  }

  async function handleImportFile(file: File) {
    setImportError(null);
    try {
      const text = await file.text();
      setImportPayload(JSON.parse(text));
    } catch {
      setImportPayload(null);
      setImportError(strings.importWorkspace.invalidFile);
    }
  }

  async function confirmImport() {
    const result = await adapter.importWorkspace(importPayload);
    if (!result.ok) {
      setImportError(strings.importWorkspace.failed);
      return;
    }
    setImportAnchor(null);
    setImportPayload(null);
    setImportError(null);
    setUndoStack([]);
    await loadState();
    showNotice(strings.notices.imported);
  }

  async function downloadExport() {
    const data = await adapter.exportWorkspace();
    const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `schedule-workbench-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <DndContext
      id="prototype-dnd"
      sensors={sensors}
      collisionDetection={collisionDetection}
      // Auto-scroll shifts cells under a stationary pointer and makes drops
      // land on the wrong date; disabled until drag-scroll UX is designed.
      autoScroll={false}
      onDragStart={handleDragStart}
      onDragMove={handleDragMove}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      {/* dnd-dragging suppresses hover/focus affordances (chip delete overlay,
          week hover "+") for the duration of a drag (004.UAT R3). */}
      <main className={`prototype${activeId ? " dnd-dragging" : ""}`}>
        <header className="toolbar">
          <div role="tablist" aria-label={strings.viewSwitcher.label} className="view-switcher">
            <button
              type="button"
              role="tab"
              aria-selected={view === "matrix"}
              className="view-switcher-tab"
              onClick={() => setView("matrix")}
            >
              {strings.viewSwitcher.matrix}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "calendar"}
              className="view-switcher-tab"
              onClick={() => setView("calendar")}
            >
              {strings.viewSwitcher.calendar}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "table"}
              className="view-switcher-tab"
              onClick={() => setView("table")}
            >
              {strings.viewSwitcher.table}
            </button>
            {/* 013.1: the board is a tab in the SAME tablist — the matrix, the
                calendar and the table DOM are all absent while it is selected. */}
            <button
              type="button"
              role="tab"
              aria-selected={view === "board"}
              className="view-switcher-tab"
              onClick={() => setView("board")}
            >
              {strings.viewSwitcher.board}
            </button>
          </div>
          {activeTimer ? (
            <TimerBar
              timer={activeTimer}
              item={nodes.find((n) => n.id === activeTimer.itemId) ?? null}
              now={now}
              today={state.today}
              onPause={() => void handlePauseTimer()}
              onResume={() => void handleResumeTimer()}
              onStop={() => void handleStopTimer()}
            />
          ) : null}
          <button
            type="button"
            className="toolbar-action"
            aria-label={strings.toolbar.undo}
            disabled={undoStack.length === 0}
            onClick={() => void undo()}
          >
            ↩
          </button>
          <button
            type="button"
            className="toolbar-action"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setImportError(null);
              setImportAnchor({
                top: rect.top,
                left: rect.left,
                right: rect.right,
                bottom: rect.bottom,
              });
              fileInputRef.current?.click();
            }}
          >
            {strings.toolbar.import}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void handleImportFile(file);
            }}
          />
          <button
            type="button"
            className="toolbar-action"
            onClick={() => void downloadExport()}
          >
            {strings.toolbar.export}
          </button>
          <button
            type="button"
            className="toolbar-action"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setNewProjectAnchor({
                top: rect.top,
                left: rect.left,
                right: rect.right,
                bottom: rect.bottom,
              });
            }}
          >
            {strings.toolbar.newProject}
          </button>
          <button
            type="button"
            className="toolbar-action"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setStageAnchor({
                top: rect.top,
                left: rect.left,
                right: rect.right,
                bottom: rect.bottom,
              });
            }}
          >
            {strings.stageManager.open}
          </button>
          <button
            type="button"
            className="toolbar-action"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setSettingsAnchor({
                top: rect.top,
                left: rect.left,
                right: rect.right,
                bottom: rect.bottom,
              });
            }}
          >
            {strings.settings.open}
          </button>
          <ThemeToggle />
        </header>
        <div className="view-area">
          <InboxRail
            nodes={nodes}
            projects={projectViews}
            stages={stages}
            collapsed={inboxCollapsed}
            onToggleCollapsed={() =>
              setInboxCollapsed((prev) => {
                window.localStorage.setItem("inbox-collapsed", prev ? "0" : "1");
                return !prev;
              })
            }
            onQuickAdd={(anchor) =>
              setCreateRequest({ date: "", anchor, undated: true })
            }
            onSelectNode={selectNode}
          />
          {view === "board" ? (
          // 013.2: the board renders the LIVE node state (like the other three
          // views) and can MOVE a card. The move is the workspace's EXISTING
          // item write — it adds no write path of its own.
          <BoardView
            stages={stages}
            members={state.workspace.members}
            projects={projectViews}
            items={boardItems}
            onMoveCard={(itemId, stageId) => void moveCardToStage(itemId, stageId)}
          />
          ) : view === "table" ? (
          <TableView
            nodes={nodes}
            projects={projectViews}
            stages={stages}
            selectedNodeId={selectedNodeId}
            onSelectNode={selectNode}
          />
          ) : view === "calendar" ? (
          <section className="calendar-view">
            <div
              role="tablist"
              aria-label={strings.calendarMode.label}
              className="view-switcher"
            >
              <button
                type="button"
                role="tab"
                aria-selected={calendarMode === "month"}
                className="view-switcher-tab"
                onClick={() => setCalendarMode("month")}
              >
                {strings.calendarMode.month}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={calendarMode === "week"}
                className="view-switcher-tab"
                onClick={() => setCalendarMode("week")}
              >
                {strings.calendarMode.week}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={calendarMode === "timeline"}
                className="view-switcher-tab"
                onClick={() => setCalendarMode("timeline")}
              >
                {strings.calendarMode.timeline}
              </button>
            </div>
            {calendarMode === "month" ? (
              <MonthCalendar
                nodes={nodes}
                stages={stages}
                weekStart={state.workspace.weekStart ?? "monday"}
                capacityMinutes={dailyCapacity}
                overCapacity={overCapacity}
                onCreateAt={(date, anchor) => setCreateRequest({ date, anchor })}
                onSelectNode={selectNode}
              />
            ) : calendarMode === "timeline" ? (
              <TimelineView
                nodes={nodes}
                stages={stages}
                weekStart={state.workspace.weekStart ?? "monday"}
                selectedNodeId={selectedNodeId}
                resizePreview={timelineResize}
                dragPreview={timelineDrag}
                onSelectNode={selectNode}
              />
            ) : (
              <WeekAgenda
                nodes={nodes}
                stages={stages}
                weekStart={state.workspace.weekStart ?? "monday"}
                dropPreview={weekPreview}
                activeTimer={activeTimer}
                now={now}
                capacityMinutes={dailyCapacity}
                overCapacity={overCapacity}
                onCreateBlock={(request) =>
                  setCreateRequest({
                    date: request.date,
                    anchor: request.anchor,
                    startsAt: request.startsAt,
                    endsAt: request.endsAt,
                    lockKind: "time_block",
                  })
                }
                onCreateDateItem={(request) =>
                  setCreateRequest({ date: request.date, anchor: request.anchor })
                }
                onSelectNode={selectNode}
              />
            )}
          </section>
        ) : isEmpty ? (
          <div className="empty-matrix">
            <ScheduleMatrix
              projects={projectViews}
              days={days}
              today={state.today}
              nodes={nodes}
              stages={stages}
              activeId={activeId}
              grab={grab}
              onNodeKeyDown={handleNodeKeyDown}
              onCellCreate={setCreateRequest}
              onDeleteNode={deleteNode}
              onSelectNode={selectNode}
            onEditTitle={editNodeTitle}
              onRenameProject={(id, title) => void renameProjectById(id, title)}
              onDeleteProject={(id) => void deleteProjectById(id)}
              onCancelGrab={() => setGrab(null)}
              dropTarget={dropTarget}
              selectedNodeId={selectedNodeId}
            />
            <div className="empty-state-overlay">
              <h2>{strings.workspace.emptyTitle}</h2>
              <p>{strings.workspace.emptyHint}</p>
            </div>
          </div>
        ) : (
          <ScheduleMatrix
            projects={projectViews}
            days={days}
            today={state.today}
            nodes={nodes}
            stages={stages}
            activeId={activeId}
            grab={grab}
            onNodeKeyDown={handleNodeKeyDown}
            onCellCreate={setCreateRequest}
            onDeleteNode={deleteNode}
            onSelectNode={selectNode}
              onEditTitle={editNodeTitle}
              onRenameProject={(id, title) => void renameProjectById(id, title)}
              onDeleteProject={(id) => void deleteProjectById(id)}
            onCancelGrab={() => setGrab(null)}
            dropTarget={dropTarget}
            selectedNodeId={selectedNodeId}
          />
          )}
        </div>
        <Inspector
          node={selectedNode}
          projects={projectViews}
          stages={stages}
          notice={notice}
          collapsed={inspectorCollapsed}
          activeTimer={activeTimer}
          now={now}
          today={state.today}
          onStartTimer={(itemId, mode) => void handleStartTimer(itemId, mode)}
          onCommit={commitNodeEdit}
          onToggleCollapsed={() =>
            setInspectorCollapsed((prev) => {
              window.localStorage.setItem("inspector-collapsed", prev ? "0" : "1");
              return !prev;
            })
          }
        />
        {newProjectAnchor ? (
          <NewProjectPopover
            anchor={newProjectAnchor}
            existingTitles={projects.map((p) => p.title)}
            onSubmit={createProject}
            onClose={() => setNewProjectAnchor(null)}
          />
        ) : null}
        {stageAnchor ? (
          <StageManagerPopover
            anchor={stageAnchor}
            stages={stages}
            onAdd={addStage}
            onRename={renameStageById}
            onRecolor={recolorStageById}
            onMove={moveStageById}
            onDelete={deleteStageById}
            onSetLimit={setStageLimit}
            onClose={() => setStageAnchor(null)}
          />
        ) : null}
        {settingsAnchor ? (
          <SettingsPopover
            anchor={settingsAnchor}
            capacity={dailyCapacity}
            weekStart={state.workspace.weekStart ?? "monday"}
            // 012.1: the dimension is ON when the workspace carries members.
            // Its ABSENCE means off — the state of every workspace that never
            // turned it on.
            teamEnabled={(state.workspace.members?.length ?? 0) > 0}
            onCommit={commitDailyCapacity}
            onWeekStartCommit={commitWeekStart}
            onEnableTeam={commitEnableTeamDimension}
            onClose={() => setSettingsAnchor(null)}
          />
        ) : null}
        {createRequest
          ? (() => {
              // Matrix cells carry a fixed project; the month view offers a
              // project select instead.
              if (!createRequest.projectId) {
                return (
                  <NewNodePopover
                    anchor={createRequest.anchor}
                    projects={projectViews}
                    date={createRequest.date}
                    stages={stages}
                    lockKind={createRequest.lockKind}
                    initialStartsAt={createRequest.startsAt}
                    initialEndsAt={createRequest.endsAt}
                    undated={createRequest.undated}
                    onSubmit={createNode}
                    onClose={() => setCreateRequest(null)}
                  />
                );
              }
              const project = projects.find((p) => p.id === createRequest.projectId);
              if (!project) return null;
              return (
                <NewNodePopover
                  anchor={createRequest.anchor}
                  projectTitle={project.title}
                  projectColorToken={project.colorToken}
                  date={createRequest.date}
                  stages={stages}
                  onSubmit={createNode}
                  onClose={() => setCreateRequest(null)}
                />
              );
            })()
          : null}
        {rolloverRows.length > 0 ? (
          <RolloverDialog
            rows={rolloverRows}
            onAction={(itemId, action) => void handleRolloverAction(itemId, action)}
            onDismiss={dismissRollover}
          />
        ) : null}
        {importAnchor && (importPayload !== null || importError) ? (
          <Popover
            anchor={importAnchor}
            label={strings.importWorkspace.dialogLabel}
            onClose={() => {
              setImportAnchor(null);
              setImportPayload(null);
              setImportError(null);
            }}
          >
            <div className="popover-form">
              <p className="popover-context">
                {strings.importWorkspace.description}
              </p>
              {importError ? (
                <p role="alert" className="popover-error">
                  {importError}
                </p>
              ) : null}
              <div className="popover-actions">
                <button
                  type="button"
                  className="popover-primary"
                  disabled={importPayload === null}
                  onClick={() => void confirmImport()}
                >
                  {strings.importWorkspace.confirm}
                </button>
              </div>
            </div>
          </Popover>
        ) : null}
      </main>
      <DragOverlay dropAnimation={null}>
        {activeNode ? (
          <DragOverlayNode
            node={activeNode}
            stage={
              activeNode.stageId
                ? (stages.find((s) => s.id === activeNode.stageId) ?? null)
                : null
            }
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function DragOverlayNode({ node, stage }: { node: FixtureNode; stage: Stage | null }) {
  return (
    <div
      data-testid="schedule-node"
      className={`node node-${node.kind} node-${node.status}${stage ? " node-staged" : ""} node-dragging`}
      style={stage ? { background: `var(--stage-chip-${stage.colorToken})` } : undefined}
      aria-label={`${node.title}, ${stage ? stage.title : strings.inspector.kindNames[node.kind]}, ${strings.inspector.statusNames[node.status]}`}
    >
      <span className="node-status" aria-hidden="true">
        {statusGlyph[node.status]}
      </span>
      {stage ? <span className="node-stage-label">{stage.title}</span> : null}
      <span className="node-title">{node.title}</span>
    </div>
  );
}

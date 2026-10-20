import { useState } from "react";
import type { Project } from "@schedule-workbench/core";
import type { NodeEditPatch } from "../components/inspector";
import type { RolloverAction, RolloverRow } from "../components/rollover-dialog";
import type { WorkspaceState } from "../actions";
import type { FixtureNode } from "../fixtures";
import { isOverdueBefore, shiftedSpanEnd } from "../lib/timeline-layout";

/** Next ISO day (plain dates — the day math stays UTC, like generateDays). */
function nextDayIso(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

/**
 * 005.5 rollover dialog state/handlers, extracted from workspace.tsx (006.4a
 * — pure code motion). 007.4: overdue detection is span-aware (the end date
 * decides, not the start), and the date dispositions shift a span's endsDate
 * together with date so the length is preserved.
 */
export function useRollover({
  today,
  nodes,
  projects,
  scheduleNode,
  commitNodeEdit,
}: {
  /** Server "today" from /api/state; undefined until the first load lands. */
  today: string | undefined;
  nodes: FixtureNode[];
  projects: Project[];
  scheduleNode: (
    itemId: string,
    patch: {
      projectId?: string;
      date: string | null;
      /** 007.4: string 平移跨度终点;null 清除(收回必须同 patch,否则 400)。 */
      endsDate?: string | null;
      startsAt?: string | null;
      endsAt?: string | null;
    },
  ) => Promise<boolean>;
  commitNodeEdit: (itemId: string, patch: NodeEditPatch) => Promise<boolean>;
}) {
  // 005.5 rollover: overdue-item ids captured ONCE from the initial /api/state
  // payload (one dialog per open; later mutations never re-trigger it). `null`
  // until the first load lands. Dismissal is in-memory only — a reload
  // re-detects from canonical state.
  const [rolloverIds, setRolloverIds] = useState<string[] | null>(null);
  const [rolloverDismissed, setRolloverDismissed] = useState(false);

  /**
   * Overdue detection runs only from the initial load (not after later
   * mutations or loadState refetches). "Today" is the server's value from
   * /api/state (workspace time zone aware, 004.12).
   */
  function captureOverdueIds(snapshot: WorkspaceState) {
    setRolloverIds(
      snapshot.items
        .filter(
          (item) =>
            item.plainDate !== undefined &&
            item.status !== "done" &&
            // 007.4: 跨天段以结束日判定过期 —— 结束日仍是今天/未来的段不进对话框。
            isOverdueBefore(
              { date: item.plainDate, endsDate: item.endsDate },
              snapshot.today,
            ),
        )
        .map((item) => item.id),
    );
  }

  // Rows for the ids captured at initial load; details resolve live so a
  // disposed item drops out even before its id is filtered. Hidden after
  // 暂不处理 until the next open (both states are in-memory only).
  const rolloverRows: RolloverRow[] =
    rolloverIds === null || rolloverDismissed
      ? []
      : rolloverIds.flatMap((id) => {
          const node = nodes.find((n) => n.id === id);
          if (!node || !node.date) return [];
          return [
            {
              id: node.id,
              title: node.title,
              date: node.date,
              endsDate: node.endsDate,
              kind: node.kind,
              status: node.status,
              projectTitle:
                projects.find((p) => p.id === node.projectId)?.title ?? "",
            },
          ];
        });

  /**
   * 005.5 rollover dispositions. Every action reuses an existing undoable
   * command seam: 改期今天/明天 and 收回收件箱 go through scheduleNode
   * (node-schedule undo — date-level items stay date-level, timed blocks keep
   * their times since no time patch is sent; inbox clears date + endsDate +
   * times per the no-date⇒no-span/no-times invariant), 标记完成 through
   * commitNodeEdit (node-edit
   * undo covers status). Only a successful action removes the row — a failed
   * write already reverted the optimistic local change, and the row stays so
   * the disposition can be retried (005.7: all four branches consistent).
   */
  /**
   * 007.4: 跨天项的改期整段平移保长(共享 shiftedSpanEnd 规则)——date 与
   * endsDate 平移相同天数,否则 endsDate < plainDate 会被 API 400。
   */
  function spanShiftPatch(itemId: string, targetDate: string): { endsDate?: string } {
    const node = nodes.find((n) => n.id === itemId);
    const endsDate = node ? shiftedSpanEnd(node, targetDate) : undefined;
    return endsDate ? { endsDate } : {};
  }

  async function handleRolloverAction(itemId: string, action: RolloverAction) {
    if (!today) return;
    let ok: boolean;
    switch (action) {
      case "today":
        ok = await scheduleNode(itemId, { date: today, ...spanShiftPatch(itemId, today) });
        break;
      case "tomorrow": {
        const target = nextDayIso(today);
        ok = await scheduleNode(itemId, { date: target, ...spanShiftPatch(itemId, target) });
        break;
      }
      case "done":
        ok = await commitNodeEdit(itemId, { status: "done" });
        break;
      case "inbox":
        // 007.4: endsDate requires plainDate — 收回跨天项必须同 patch 清除终点。
        ok = await scheduleNode(itemId, {
          date: null,
          endsDate: null,
          startsAt: null,
          endsAt: null,
        });
        break;
    }
    if (!ok) return;
    setRolloverIds((prev) => (prev ? prev.filter((id) => id !== itemId) : prev));
  }

  function dismissRollover() {
    setRolloverDismissed(true);
  }

  return { rolloverRows, captureOverdueIds, handleRolloverAction, dismissRollover };
}

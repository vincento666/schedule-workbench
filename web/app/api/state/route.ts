import { join } from "node:path";
import { NextResponse } from "next/server";
import {
  ensureWorkspaceDirectories,
  listItems,
  listProjects,
  readJsonIfExists,
  todayInTimeZone,
  workspaceSchema,
  writeJsonAtomic,
} from "@schedule-workbench/core";
import { getReferenceDate, getWorkspaceRoot } from "@/app/lib/workspace-root";
import { withScheduleHeaders } from "@/app/lib/schedule-http";
import { matrixRange } from "@/app/lib/week-start";

async function getState() {
  const root = getWorkspaceRoot();
  const stored = await readJsonIfExists(join(root, "workspace.json"));
  let workspace;
  if (!stored) {
    const timestamp = new Date().toISOString();
    const newWorkspace = workspaceSchema.parse({
      schemaVersion: 1,
      id: "default",
      name: "Schedule Workbench",
      defaultTimeZone: "UTC",
      weekStart: "monday",
      aiWritePolicy: "manual_each",
      version: 1,
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    await ensureWorkspaceDirectories(root);
    await writeJsonAtomic(join(root, "workspace.json"), newWorkspace);
    workspace = newWorkspace;
  } else {
    workspace = workspaceSchema.parse(stored);
  }

  const ref = getReferenceDate();
  // "Today" is a local calendar day in the workspace's time zone — the same
  // rule the browser-local month/week views follow. The grid range is then
  // derived from that local day (plain dates, so the weekday math stays UTC).
  const today = todayInTimeZone(ref, workspace.defaultTimeZone);
  // 009.1: the matrix's window starts on the workspace's week-start day, so
  // it agrees with the month grid, the week agenda and the timeline. The
  // window's LENGTH (28 days) never changes — only its first day.
  const { rangeStart, rangeEnd } = matrixRange(today, workspace.weekStart ?? "monday");

  const { canonical: items } = await listItems(root, false);
  const projects = await listProjects(root);
  const stages = workspace.stages ?? [];

  // activeTimer is lifted top-level so clients get a stable null when no
  // session exists; dailyCapacityMinutes stays raw-optional on `workspace`
  // (unset must be distinguishable for the settings UI — clients apply the
  // 480 fallback, matching getDailyCapacityMinutes).
  return NextResponse.json({
    workspace,
    today,
    rangeStart,
    rangeEnd,
    projects,
    items,
    stages,
    activeTimer: workspace.activeTimer ?? null,
  });
}

export const GET = withScheduleHeaders(getState);

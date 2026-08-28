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

function getMonday(d: Date): Date {
  const date = new Date(d);
  date.setUTCHours(0, 0, 0, 0);
  const day = date.getUTCDay(); // 0 Sun, 1 Mon
  const diff = date.getUTCDate() - day + (day === 0 ? -6 : 1);
  date.setUTCDate(diff);
  return date;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export async function GET() {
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
  const monday = getMonday(new Date(`${today}T00:00:00Z`));
  const rangeStart = toISODate(monday);
  const rangeEnd = toISODate(addDays(monday, 27));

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

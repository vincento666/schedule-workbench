import { join } from "node:path";
import { NextResponse } from "next/server";
import {
  ensureWorkspaceDirectories,
  listItems,
  listProjects,
  readJsonIfExists,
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
  let workspace = await readJsonIfExists(join(root, "workspace.json"));
  if (!workspace) {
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
    workspace = workspaceSchema.parse(workspace);
  }

  const ref = getReferenceDate();
  const monday = getMonday(ref);
  const today = toISODate(ref);
  const rangeStart = toISODate(monday);
  const rangeEnd = toISODate(addDays(monday, 27));

  const { canonical: items } = await listItems(root, false);
  const projects = await listProjects(root);

  return NextResponse.json({ workspace, today, rangeStart, rangeEnd, projects, items });
}

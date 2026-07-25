import { rm } from "node:fs/promises";
import { join } from "node:path";
import { NextResponse } from "next/server";
import {
  ensureWorkspaceDirectories,
  putItem,
  putProject,
  workspaceSchema,
  writeJsonAtomic,
} from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { testEndpointDisabledResponse, testEndpointsEnabled } from "@/app/lib/test-endpoints";

const fixtureProjects = [
  { id: "alpha", title: "Alpha", colorToken: "blue" as const },
  { id: "beta", title: "Beta", colorToken: "green" as const },
  { id: "gamma", title: "Gamma", colorToken: "purple" as const },
];

const fixtureNodes = [
  {
    id: "n1",
    projectId: "alpha",
    title: "Design review",
    kind: "milestone" as const,
    status: "planned" as const,
    plainDate: "2026-07-22",
  },
  {
    id: "n2",
    projectId: "alpha",
    title: "Build matrix",
    kind: "task" as const,
    status: "in_progress" as const,
    plainDate: "2026-07-27",
  },
  {
    id: "n3",
    projectId: "beta",
    title: "User interviews",
    kind: "task" as const,
    status: "done" as const,
    plainDate: "2026-07-23",
  },
  {
    id: "n4",
    projectId: "beta",
    title: "Focus block",
    kind: "time_block" as const,
    status: "planned" as const,
    plainDate: "2026-07-30",
  },
  {
    id: "n5",
    projectId: "gamma",
    title: "Launch",
    kind: "milestone" as const,
    status: "planned" as const,
    plainDate: "2026-08-03",
  },
];

export async function POST() {
  if (!testEndpointsEnabled()) return testEndpointDisabledResponse();
  const root = getWorkspaceRoot();
  await rm(root, { recursive: true, force: true });
  await ensureWorkspaceDirectories(root);

  const timestamp = new Date().toISOString();
  await writeJsonAtomic(
    join(root, "workspace.json"),
    workspaceSchema.parse({
      schemaVersion: 1,
      id: "default",
      name: "Schedule Workbench",
      defaultTimeZone: "UTC",
      weekStart: "monday",
      aiWritePolicy: "manual_each",
      version: 1,
      createdAt: timestamp,
      updatedAt: timestamp,
    }),
  );

  for (const project of fixtureProjects) {
    await putProject(root, project);
  }
  for (const node of fixtureNodes) {
    await putItem(root, "human", node);
  }

  return NextResponse.json({ ok: true });
}

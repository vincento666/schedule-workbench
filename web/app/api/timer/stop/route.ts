import { join } from "node:path";
import { NextResponse } from "next/server";
import { getItem, readJson, stopTimer, workspaceSchema } from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { timerErrorResponse } from "@/app/lib/timer-errors";

export async function POST() {
  const root = getWorkspaceRoot();
  // Read the session first so the response can carry the credited item
  // (mirrors the items PUT `{ item }` convention) — stopTimer clears it.
  // Inside the try: a corrupt workspace.json surfaces as the controlled
  // JSON error shape, not an unhandled throw.
  let timer;
  try {
    const workspace = workspaceSchema.parse(
      await readJson(join(root, "workspace.json")),
    );
    timer = workspace.activeTimer;
    if (!timer) {
      return NextResponse.json({ error: "no active timer" }, { status: 409 });
    }
    await stopTimer(root, new Date());
  } catch (error) {
    return timerErrorResponse(error);
  }
  const item = await getItem(root, timer.itemId);
  return NextResponse.json({ activeTimer: null, item });
}

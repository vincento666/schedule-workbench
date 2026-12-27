import { NextResponse } from "next/server";
import {
  aiWritePolicySchema,
  enableTeamDimension,
  setAiWritePolicy,
  setDailyCapacityMinutes,
  setWeekStart,
  weekStartSchema,
  type Workspace,
} from "@schedule-workbench/core";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";
import { scheduleError, withScheduleHeaders } from "@/app/lib/schedule-http";
import { strings } from "@/app/lib/strings";

async function patchWorkspace(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    dailyCapacityMinutes?: unknown;
    weekStart?: unknown;
    enableTeam?: unknown;
    memberName?: unknown;
    aiWritePolicy?: unknown;
  } | null;

  const minutes = body?.dailyCapacityMinutes;
  const weekStart = body?.weekStart;
  const enableTeam = body?.enableTeam;
  const memberName = body?.memberName;
  const aiWritePolicy = body?.aiWritePolicy;

  // 010.1: the week start joins the daily capacity as a writable workspace
  // field. Both are optional, at least one is required, and every value is
  // validated BEFORE any write — a rejected PATCH leaves the workspace alone.
  // 012.1: the team dimension's ONE explicit action joins them as a third
  // writable field on the SAME route — no new write path.
  if (minutes === undefined && weekStart === undefined && enableTeam === undefined && aiWritePolicy === undefined) {
    return NextResponse.json(
      { error: "dailyCapacityMinutes, weekStart, enableTeam or aiWritePolicy is required" },
      { status: 400 },
    );
  }

  let capacity: number | undefined;
  if (minutes !== undefined) {
    if (typeof minutes !== "number" || !Number.isInteger(minutes) || minutes <= 0) {
      return NextResponse.json(
        { error: "dailyCapacityMinutes must be a positive integer" },
        { status: 400 },
      );
    }
    capacity = minutes;
  }

  // The type comes from the core schema — the truth source — so this file
  // does not write out the `"monday" | "sunday"` union a second time (the web
  // side has exactly one declaration, in `web/app/lib/week-start.ts`).
  let start: Workspace["weekStart"] | undefined;
  if (weekStart !== undefined) {
    const parsed = weekStartSchema.safeParse(weekStart);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "weekStart must be monday or sunday" },
        { status: 400 },
      );
    }
    start = parsed.data;
  }

  // 012.1: the turn-on writes the first member (the name the human typed) and
  // the four default stages in ONE pass. The name defaults to the surface's
  // own pre-filled value, so the copy lives in ONE place — the string table.
  let teamMemberName: string | undefined;
  if (enableTeam !== undefined) {
    if (enableTeam !== true) {
      return NextResponse.json({ error: "enableTeam must be true" }, { status: 400 });
    }
    const rawName = memberName === undefined ? strings.settings.teamMemberDefaultName : memberName;
    if (typeof rawName !== "string" || !rawName.trim()) {
      return NextResponse.json({ error: "memberName must be a non-empty string" }, { status: 400 });
    }
    teamMemberName = rawName.trim();
  }

  let policy: Workspace["aiWritePolicy"] | undefined;
  if (aiWritePolicy !== undefined) {
    const parsed = aiWritePolicySchema.safeParse(aiWritePolicy);
    if (!parsed.success) return scheduleError(400, "SCHEDULE_INVALID_ARGUMENT", "aiWritePolicy must be manual_each or auto_apply", { field: "aiWritePolicy" });
    policy = parsed.data;
  }

  try {
    const root = getWorkspaceRoot();
    // At least one field is required, so at least one write runs. The week
    // start is applied first; each write bumps the workspace version.
    let workspace: Workspace | undefined;
    if (start !== undefined) {
      workspace = await setWeekStart(root, start);
    }
    if (capacity !== undefined) {
      workspace = await setDailyCapacityMinutes(root, capacity);
    }
    if (teamMemberName !== undefined) {
      workspace = await enableTeamDimension(root, teamMemberName);
    }
    if (policy !== undefined) workspace = await setAiWritePolicy(root, policy);
    return NextResponse.json({ workspace });
  } catch (error) {
    // Same convention as the item routes: only ZodError messages are echoed.
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}

export const PATCH = withScheduleHeaders(patchWorkspace);

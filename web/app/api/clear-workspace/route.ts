import { rm } from "node:fs/promises";
import { NextResponse } from "next/server";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";

export async function POST() {
  await rm(getWorkspaceRoot(), { recursive: true, force: true });
  return NextResponse.json({ ok: true });
}

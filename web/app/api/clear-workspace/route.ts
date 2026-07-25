import { rm } from "node:fs/promises";
import { NextResponse } from "next/server";
import { testEndpointDisabledResponse, testEndpointsEnabled } from "@/app/lib/test-endpoints";
import { getWorkspaceRoot } from "@/app/lib/workspace-root";

export async function POST() {
  if (!testEndpointsEnabled()) return testEndpointDisabledResponse();
  await rm(getWorkspaceRoot(), { recursive: true, force: true });
  return NextResponse.json({ ok: true });
}

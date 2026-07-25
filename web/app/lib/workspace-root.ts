import { resolve } from "node:path";

export function getWorkspaceRoot(): string {
  return (
    process.env.SCHEDULE_WORKBENCH_ROOT ??
    resolve(process.cwd(), "..", ".local-data", "default-workspace")
  );
}

export function getReferenceDate(): Date {
  const fixed = process.env.SCHEDULE_WORKBENCH_TODAY;
  return fixed ? new Date(`${fixed}T00:00:00Z`) : new Date();
}

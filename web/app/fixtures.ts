export type FixtureNodeKind = "milestone" | "task" | "time_block";
export type FixtureNodeStatus = "planned" | "in_progress" | "done";

export interface FixtureProject {
  id: string;
  title: string;
  colorToken: string;
}

export interface FixtureNode {
  id: string;
  projectId: string;
  title: string;
  kind: FixtureNodeKind;
  status: FixtureNodeStatus;
  date: string; // plainDate YYYY-MM-DD
}

export const fixtureProjects: FixtureProject[] = [
  { id: "alpha", title: "Alpha", colorToken: "blue" },
  { id: "beta", title: "Beta", colorToken: "green" },
  { id: "gamma", title: "Gamma", colorToken: "purple" },
];

// Four-week range starting on a fixed Monday (deterministic; no Date.now()).
export const fixtureRangeStart = "2026-07-20";

export const fixtureDays: string[] = Array.from({ length: 28 }, (_, i) => {
  const day = new Date(`${fixtureRangeStart}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() + i);
  return day.toISOString().slice(0, 10);
});

export const fixtureNodes: FixtureNode[] = [
  { id: "n1", projectId: "alpha", title: "Design review", kind: "milestone", status: "planned", date: "2026-07-22" },
  { id: "n2", projectId: "alpha", title: "Build matrix", kind: "task", status: "in_progress", date: "2026-07-27" },
  { id: "n3", projectId: "beta", title: "User interviews", kind: "task", status: "done", date: "2026-07-23" },
  { id: "n4", projectId: "beta", title: "Focus block", kind: "time_block", status: "planned", date: "2026-07-30" },
  { id: "n5", projectId: "gamma", title: "Launch", kind: "milestone", status: "planned", date: "2026-08-03" },
];

export function nodesOn(projectId: string, date: string): FixtureNode[] {
  return fixtureNodes.filter((node) => node.projectId === projectId && node.date === date);
}

// Human-readable labels for accessible names (status must not rely on color alone).
export const kindLabel: Record<FixtureNodeKind, string> = {
  milestone: "milestone",
  task: "task",
  time_block: "time block",
};

export const statusLabel: Record<FixtureNodeStatus, string> = {
  planned: "planned",
  in_progress: "in progress",
  done: "done",
};

// Shape-based status glyph (non-color): empty / half / full.
export const statusGlyph: Record<FixtureNodeStatus, string> = {
  planned: "○",
  in_progress: "◐",
  done: "●",
};

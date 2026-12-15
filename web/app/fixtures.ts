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
  stageId?: string;
  startsAt?: string; // local wall-clock HH:mm, time_block only
  endsAt?: string;
  updatedAt?: string; // ISO datetime from the API payload
  actualMinutes?: string | number; // whole minutes credited by focus sessions (005.2; UI wires in 005.3+)
  estimatedMinutes?: number; // human-set estimate (006.3)
  endsDate?: string; // optional span end YYYY-MM-DD (007.1; task/milestone only)
  // 011.4: the timeline's user-controlled ROW RANK — the visible week's first
  // day and the row's position inside it ("2026-11-16#3"). Absent on an item
  // that was never ranked in its week: such an item joins its week by the
  // derived order.
  timelineRank?: string;
  // 013.2: the item's assignee, carried by the client state so the BOARD —
  // which renders the live client state like the other three views — lanes by
  // the member the item really has.
  assigneeId?: string;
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

// Shape-based status glyph (non-color): empty / half / full.
export const statusGlyph: Record<FixtureNodeStatus, string> = {
  planned: "○",
  in_progress: "◐",
  done: "●",
};

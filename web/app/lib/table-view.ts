import type { FixtureNode } from "../fixtures.js";

/**
 * 006.1 table view: pure sorting/filtering/search logic. The component keeps
 * only UI state (search text, active chips, current sort); every row decision
 * lives here so it stays unit-testable (tests/web/table-view.test.ts).
 *
 * This module is imported by the root vitest suite (NodeNext resolution) and
 * by the Next app (bundler resolution): like capacity.ts/timer-math.ts it
 * must stay free of runtime relative imports. Kind/status therefore sort by
 * enum order (which matches the zh-CN collation of their localized names:
 * 里程碑 < 任务 < 时间块, ○ 计划中 < ◐ 进行中 < ● 已完成).
 */

export type TableSortColumn =
  | "status"
  | "title"
  | "kind"
  | "stage"
  | "project"
  | "date"
  | "time"
  | "actual"
  | "estimate";
export type TableSortDirection = "asc" | "desc";

export interface TableSort {
  column: TableSortColumn;
  direction: TableSortDirection;
}

/** Multi-select chips: OR within a group, AND across groups. */
export interface TableFilters {
  statuses: string[];
  kinds: string[];
  stageIds: string[];
  projectIds: string[];
}

export const EMPTY_TABLE_FILTERS: TableFilters = {
  statuses: [],
  kinds: [],
  stageIds: [],
  projectIds: [],
};

/** Lookup data the sort keys resolve against (stage/project titles). */
export interface TableContext {
  stages: { id: string; title: string }[];
  projects: { id: string; title: string }[];
}

/** Header click: a new column starts ascending, the same column toggles. */
export function nextTableSort(current: TableSort | null, column: TableSortColumn): TableSort {
  if (!current || current.column !== column) return { column, direction: "asc" };
  return { column, direction: current.direction === "asc" ? "desc" : "asc" };
}

function compareZh(a: string, b: string): number {
  return a.localeCompare(b, "zh-CN");
}

const STATUS_ORDER: FixtureNode["status"][] = ["planned", "in_progress", "done"];
const KIND_ORDER: FixtureNode["kind"][] = ["milestone", "task", "time_block"];

/** Default order: date asc → startsAt asc; undated (inbox) rows sort last. */
function compareDefault(a: FixtureNode, b: FixtureNode): number {
  if (a.date && b.date) {
    if (a.date !== b.date) return a.date < b.date ? -1 : 1;
    const aStart = a.startsAt ?? "";
    const bStart = b.startsAt ?? "";
    if (aStart !== bStart) return aStart < bStart ? -1 : 1;
  } else if (a.date) {
    return -1;
  } else if (b.date) {
    return 1;
  }
  // Final tiebreak on id: the output never depends on input array order.
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/** Only positive credited minutes count as a value; 0/unset is empty. */
function actualValue(node: FixtureNode): number | null {
  const minutes = Number(node.actualMinutes ?? 0);
  return minutes > 0 ? minutes : null;
}

/** 006.3: an explicit estimate is a value even at 0; only unset is empty. */
function estimateValue(node: FixtureNode): number | null {
  return node.estimatedMinutes ?? null;
}

function sortKey(
  node: FixtureNode,
  column: TableSortColumn,
  context: TableContext,
): string | number | null {
  switch (column) {
    case "status":
      return STATUS_ORDER.indexOf(node.status);
    case "title":
      return node.title;
    case "kind":
      return KIND_ORDER.indexOf(node.kind);
    case "stage":
      return node.stageId
        ? (context.stages.find((s) => s.id === node.stageId)?.title ?? null)
        : null;
    case "project":
      return node.projectId
        ? (context.projects.find((p) => p.id === node.projectId)?.title ?? null)
        : null;
    case "date":
      return node.date || null;
    case "time":
      return node.startsAt ?? null;
    case "actual":
      return actualValue(node);
    case "estimate":
      return estimateValue(node);
  }
}

/** Column comparison: empty values pin last in BOTH directions (006 pin). */
function compareKeys(
  a: string | number | null,
  b: string | number | null,
  direction: TableSortDirection,
): number {
  if (a === null || b === null) {
    if (a === null && b === null) return 0;
    return a === null ? 1 : -1;
  }
  const diff = typeof a === "string" ? compareZh(a, b as string) : a - (b as number);
  return direction === "asc" ? diff : -diff;
}

export function sortTableRows(
  nodes: FixtureNode[],
  sort: TableSort | null,
  context: TableContext,
): FixtureNode[] {
  if (!sort) return [...nodes].sort(compareDefault);
  return [...nodes].sort((a, b) => {
    const diff = compareKeys(
      sortKey(a, sort.column, context),
      sortKey(b, sort.column, context),
      sort.direction,
    );
    // Ties fall back to the default order so every column sort is stable.
    return diff !== 0 ? diff : compareDefault(a, b);
  });
}

/**
 * Search + chips. Search is a case-insensitive substring on the TITLE only;
 * groups combine AND, values within a group OR. Input order is preserved —
 * sorting is a separate pass.
 */
export function filterTableRows(
  nodes: FixtureNode[],
  query: { search: string; filters: TableFilters },
): FixtureNode[] {
  const search = query.search.trim().toLowerCase();
  const { statuses, kinds, stageIds, projectIds } = query.filters;
  return nodes.filter((node) => {
    if (search && !node.title.toLowerCase().includes(search)) return false;
    if (statuses.length > 0 && !statuses.includes(node.status)) return false;
    if (kinds.length > 0 && !kinds.includes(node.kind)) return false;
    if (stageIds.length > 0 && (!node.stageId || !stageIds.includes(node.stageId))) return false;
    if (projectIds.length > 0 && !projectIds.includes(node.projectId)) return false;
    return true;
  });
}

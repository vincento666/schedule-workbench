/**
 * 013.1 board view: the PURE column/lane derivation.
 *
 * "The board never hides an item" is a property of THIS FUNCTION, not of the
 * call site: every item lands in exactly one cell of exactly one lane, and
 * every cell is reachable. An item with no `stageId` and an item whose
 * `stageId` names a stage that no longer exists BOTH land in the tail column
 * 未归类 — never nowhere.
 *
 * The columns are the workspace's EXISTING `stages` array in its existing
 * order: the board adds no stage list of its own and no ordering mechanism.
 *
 * The lanes are the workspace's `members`. A workspace with NO members
 * degrades to 任务类型 (`kind`) / 项目 (`projectId`) lanes — the PRD's
 * degradation. An item with no assignee (or one whose `assigneeId` names no
 * member) has an explicit lane of its own.
 *
 * The cards inside a column are ordered by a DERIVED stable order — `plainDate`
 * ascending with absent dates last, then `title`, then `id` — and no rank is
 * persisted for the board.
 *
 * This module is loaded by the Next app (bundler resolution) and stays free of
 * RUNTIME imports, so its input types are declared here structurally rather
 * than imported from core. They are deliberately NARROWER than the core model:
 * a board member carries an id and a name, never a role or an agent flag,
 * because the board consults neither (012.1's rule).
 */

/** The item kinds the board renders (the schema's own enum). */
export type BoardItemKind = "milestone" | "task" | "time_block";

/** A stage — the workspace's EXISTING stage row. */
export interface BoardStage {
  id: string;
  title: string;
  colorToken?: string;
  /** 013.2: the column's WIP limit; absent means "no limit". */
  wipLimit?: number;
}

/** A member — the workspace's member, WITHOUT the role and agent flags. */
export interface BoardMember {
  id: string;
  name: string;
}

/** A project — the degradation lane's project part. */
export interface BoardProject {
  id: string;
  title: string;
}

/** An item — the five facts the card shows, plus the keys they resolve by. */
export interface BoardItem {
  id: string;
  title: string;
  kind: BoardItemKind;
  projectId?: string | null;
  stageId?: string;
  assigneeId?: string;
  plainDate?: string;
  endsDate?: string;
  estimatedMinutes?: number;
  actualMinutes?: number;
}

/**
 * The catch-all column's id. It cannot be a stage id — the schema's record-id
 * pattern forbids a leading underscore — so it can never collide with one.
 */
export const UNCLASSIFIED_COLUMN_ID = "__unclassified__";

/** The unassigned lane's id. Same reasoning: no member id can be this. */
export const UNASSIGNED_LANE_ID = "__unassigned__";

export type BoardColumnKind = "stage" | "unclassified";

export interface BoardColumn {
  id: string;
  kind: BoardColumnKind;
  /** The stage's own title; empty for the catch-all column. */
  title: string;
  colorToken?: string;
  /** The number of items in this column, across every lane. */
  count: number;
  /** 013.2: the stage's WIP limit; absent means "no limit". */
  wipLimit?: number;
  /**
   * 013.2: true when the count EXCEEDS the limit — strictly greater, so a
   * column holding exactly its limit is not emphasised. A column without a
   * limit is never emphasised.
   */
  overLimit: boolean;
}

export type BoardLaneKind = "member" | "unassigned" | "degraded";

export interface BoardLane {
  id: string;
  kind: BoardLaneKind;
  /** A member lane's name. */
  memberName?: string;
  /** A degraded lane's task kind. */
  itemKind?: BoardItemKind;
  /** A degraded lane's project title (absent when the item has no project). */
  projectTitle?: string;
  cells: BoardCell[];
}

export interface BoardCard {
  item: BoardItem;
  /** The resolved stage title, or null when the item carries no stage at all. */
  stageTitle: string | null;
  /** True when the item names a stage that no longer exists. */
  stageUnknown: boolean;
  /** The resolved assignee name, or null when the item carries no assignee. */
  assigneeName: string | null;
  /** True when the item names an assignee that is not a member. */
  assigneeUnknown: boolean;
  /** The item's own plainDate, or null when it carries none. */
  dueStartDate: string | null;
  /** The span end — set only when the item really spans more than one day. */
  dueEndDate: string | null;
  estimatedMinutes: number | null;
  actualMinutes: number | null;
}

export interface BoardCell {
  columnId: string;
  /** The column's kind — the component renders the catch-all column's title. */
  columnKind: BoardColumnKind;
  cards: BoardCard[];
}

export interface Board {
  columns: BoardColumn[];
  lanes: BoardLane[];
  /** Every item is on the board — this is the number of items. */
  itemCount: number;
}

/** The workspace side of the derivation. */
export interface BoardWorkspace {
  /** The workspace's stages, in the workspace's own order. */
  stages: BoardStage[];
  /** The workspace's members; absent or empty means the team dimension is off. */
  members?: BoardMember[];
  /** The workspace's projects — the degradation lane's project part. */
  projects?: BoardProject[];
}

const KIND_ORDER: BoardItemKind[] = ["milestone", "task", "time_block"];

/** The degradation lane's key: the task type AND the project. */
function degradedLaneId(kind: BoardItemKind, projectId: string | null): string {
  return `degraded:${kind}:${projectId ?? ""}`;
}

/**
 * The card order inside a column: `plainDate` ascending with absent dates
 * last, then `title`, then `id`. A total order, so the derived order never
 * depends on the input array's order.
 */
function compareCards(a: BoardCard, b: BoardCard): number {
  const aDate = a.item.plainDate;
  const bDate = b.item.plainDate;
  if (aDate !== undefined && bDate !== undefined) {
    if (aDate !== bDate) return aDate < bDate ? -1 : 1;
  } else if (aDate !== undefined) {
    return -1;
  } else if (bDate !== undefined) {
    return 1;
  }
  if (a.item.title !== b.item.title) return a.item.title.localeCompare(b.item.title, "zh-CN");
  return a.item.id < b.item.id ? -1 : a.item.id > b.item.id ? 1 : 0;
}

/**
 * Derive the board's columns, lanes and cards from the workspace and its
 * items. Pure: it reads nothing, writes nothing and persists nothing.
 */
export function deriveBoard(workspace: BoardWorkspace, items: BoardItem[]): Board {
  const stages = workspace.stages ?? [];
  const members = workspace.members ?? [];
  const stageById = new Map(stages.map((stage) => [stage.id, stage]));
  const memberById = new Map(members.map((member) => [member.id, member]));
  const projectTitleById = new Map(
    (workspace.projects ?? []).map((project) => [project.id, project.title]),
  );

  // Columns: the workspace's stages IN ITS OWN ORDER, plus the catch-all tail
  // column that holds everything with no stage.
  const columns: BoardColumn[] = [
    ...stages.map((stage) => ({
      id: stage.id,
      kind: "stage" as const,
      title: stage.title,
      colorToken: stage.colorToken,
      count: 0,
      // 013.2: a stage WITHOUT the optional field has no limit at all, and the
      // header renders exactly as 013.1 rendered.
      ...(stage.wipLimit !== undefined ? { wipLimit: stage.wipLimit } : {}),
      overLimit: false,
    })),
    {
      id: UNCLASSIFIED_COLUMN_ID,
      kind: "unclassified" as const,
      title: "",
      count: 0,
      overLimit: false,
    },
  ];
  const columnIndexById = new Map(columns.map((column, index) => [column.id, index]));

  // Lanes: the workspace's members, plus an explicit lane of their own for the
  // items with no assignee — or, without members, the PRD's degradation.
  const lanes: BoardLane[] = [];
  const laneIndexById = new Map<string, number>();
  if (members.length > 0) {
    for (const member of members) {
      laneIndexById.set(member.id, lanes.length);
      lanes.push({ id: member.id, kind: "member", memberName: member.name, cells: [] });
    }
    laneIndexById.set(UNASSIGNED_LANE_ID, lanes.length);
    lanes.push({ id: UNASSIGNED_LANE_ID, kind: "unassigned", cells: [] });
  } else {
    const groups = new Map<string, { kind: BoardItemKind; projectId: string | null }>();
    for (const item of items) {
      const projectId = item.projectId ?? null;
      // The group's dedup key: `kind` and `projectId` joined by `::`. Neither
      // part can hold a colon — `kind` is the schema's own enum and
      // `projectId` matches the record-id pattern — so the key cannot collide.
      // (This is the GROUP's own key space; the lane's id is `degradedLaneId`'s.)
      groups.set(`${item.kind}::${projectId ?? ""}`, { kind: item.kind, projectId });
    }
    const ordered = [...groups.values()].sort((a, b) => {
      const kindDiff = KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind);
      if (kindDiff !== 0) return kindDiff;
      const aTitle = a.projectId === null ? "" : (projectTitleById.get(a.projectId) ?? "");
      const bTitle = b.projectId === null ? "" : (projectTitleById.get(b.projectId) ?? "");
      if (aTitle !== bTitle) return aTitle.localeCompare(bTitle, "zh-CN");
      return (a.projectId ?? "").localeCompare(b.projectId ?? "");
    });
    for (const group of ordered) {
      const id = degradedLaneId(group.kind, group.projectId);
      laneIndexById.set(id, lanes.length);
      lanes.push({
        id,
        kind: "degraded",
        itemKind: group.kind,
        projectTitle:
          group.projectId === null ? undefined : projectTitleById.get(group.projectId),
        cells: [],
      });
    }
  }

  const cellsByLane = lanes.map((lane) =>
    columns.map((column) => ({
      columnId: column.id,
      columnKind: column.kind,
      cards: [] as BoardCard[],
    })),
  );

  for (const item of items) {
    const stage = item.stageId === undefined ? undefined : stageById.get(item.stageId);
    // A stageId that names a stage which no longer exists falls into the
    // catch-all column — the item is never dropped.
    const columnId = stage ? stage.id : UNCLASSIFIED_COLUMN_ID;
    const columnIndex =
      columnIndexById.get(columnId) ?? columnIndexById.get(UNCLASSIFIED_COLUMN_ID)!;

    const member = item.assigneeId === undefined ? undefined : memberById.get(item.assigneeId);
    let laneIndex: number;
    if (members.length > 0) {
      const laneId = member ? member.id : UNASSIGNED_LANE_ID;
      laneIndex = laneIndexById.get(laneId) ?? laneIndexById.get(UNASSIGNED_LANE_ID)!;
    } else {
      laneIndex = laneIndexById.get(degradedLaneId(item.kind, item.projectId ?? null))!;
    }

    const card: BoardCard = {
      item,
      stageTitle: stage?.title ?? null,
      stageUnknown: item.stageId !== undefined && stage === undefined,
      assigneeName: member?.name ?? null,
      assigneeUnknown: item.assigneeId !== undefined && member === undefined,
      dueStartDate: item.plainDate ?? null,
      dueEndDate:
        item.plainDate !== undefined &&
        item.endsDate !== undefined &&
        item.endsDate > item.plainDate
          ? item.endsDate
          : null,
      estimatedMinutes: item.estimatedMinutes ?? null,
      actualMinutes: item.actualMinutes ?? null,
    };
    cellsByLane[laneIndex]![columnIndex]!.cards.push(card);
    columns[columnIndex]!.count += 1;
  }

  lanes.forEach((lane, index) => {
    const cells = cellsByLane[index]!;
    for (const cell of cells) cell.cards.sort(compareCards);
    lane.cells = cells;
  });

  // 013.2: the emphasis is DERIVED from the count and the limit — nothing is
  // enforced, filtered or hidden. Strictly greater: a column at its limit is
  // "full", not "over".
  for (const column of columns) {
    column.overLimit = column.wipLimit !== undefined && column.count > column.wipLimit;
  }

  return { columns, lanes, itemCount: items.length };
}

/* ---------------------------------------------------------------------------
 * 013.2 — the move's ONE landing resolution.
 *
 * The landing is resolved against the LIVE DOM, never from dnd-kit's `over`
 * (004.UAT R4 item 3, 011.3, 011.4): `onDragMove` fires with a one-render-stale
 * `over`, and a ghost that names the previous column while the release lands
 * elsewhere is exactly the defect those units recorded. The board does not use
 * dnd-kit at all, so no `over` exists to consult.
 *
 * ONE function serves BOTH gestures and BOTH moments:
 *   - the POINTER preview and the POINTER drop both call it with
 *     `{ kind: "pointer", x, y }` — the drop re-resolves instead of trusting
 *     the stored preview, so preview ≡ drop by construction;
 *   - the KEYBOARD's pick-up, step and drop call it with `{ kind: "step" }`,
 *     stepping along the SAME boxes the pointer hit-tests, in the DOM's own
 *     column order — the board's order of record is the rendered one.
 *
 * `boardColumnBoxes` turns the rendered column targets into one BAND per
 * column (the union of that column's head and cell rects), so the gaps between
 * a column's own cells are not dead space. It keeps the targets' DOM order,
 * which is the order the keyboard steps through.
 * ------------------------------------------------------------------------- */

/** A rectangle in viewport coordinates. */
export interface BoardColumnRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * A rendered column target — a head or a cell carrying the column id. Declared
 * structurally so this module needs no DOM types: the browser passes real
 * elements, a test can pass a stub.
 */
export interface BoardColumnTarget {
  getAttribute(name: string): string | null;
  getBoundingClientRect(): BoardColumnRect;
}

/** One column's band: the union of its targets' rectangles. */
export interface BoardColumnBox extends BoardColumnRect {
  id: string;
}

/** The rendered columns, as one band each, in the DOM's own order. */
export function boardColumnBoxes(targets: readonly BoardColumnTarget[]): BoardColumnBox[] {
  const boxes = new Map<string, BoardColumnBox>();
  for (const target of targets) {
    // The same literal the board renders in `board-view.tsx`; both files are
    // pinned by `tests/harness/board-move-write-paths.test.ts`, so a drift in
    // either spelling reds there before it can silently stop resolving.
    const id = target.getAttribute("data-board-column-target");
    if (!id) continue;
    const rect = target.getBoundingClientRect();
    const existing = boxes.get(id);
    if (!existing) {
      boxes.set(id, {
        id,
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
      });
      continue;
    }
    existing.left = Math.min(existing.left, rect.left);
    existing.right = Math.max(existing.right, rect.right);
    existing.top = Math.min(existing.top, rect.top);
    existing.bottom = Math.max(existing.bottom, rect.bottom);
  }
  return [...boxes.values()];
}

/** What a gesture is asking the board to land on. */
export type BoardLandingInput =
  | { kind: "pointer"; x: number; y: number }
  | { kind: "step"; from: string | null; direction: -1 | 1 };

/**
 * The column a gesture lands on, or null when it lands on no column at all.
 *
 * A pointer outside every band resolves to NULL — the drop then writes
 * nothing, rather than guessing a nearest column.
 */
export function resolveBoardLanding(
  input: BoardLandingInput,
  boxes: readonly BoardColumnBox[],
): string | null {
  if (input.kind === "step") {
    if (boxes.length === 0) return null;
    if (input.from === null) return boxes[0]!.id;
    const index = boxes.findIndex((box) => box.id === input.from);
    if (index === -1) return boxes[0]!.id;
    // Clamped, not wrapped: stepping past an edge stays on it.
    const next = Math.min(boxes.length - 1, Math.max(0, index + input.direction));
    return boxes[next]!.id;
  }
  for (const box of boxes) {
    if (
      input.x >= box.left &&
      input.x <= box.right &&
      input.y >= box.top &&
      input.y <= box.bottom
    ) {
      return box.id;
    }
  }
  return null;
}

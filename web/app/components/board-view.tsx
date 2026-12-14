import { useMemo } from "react";
import type { Member, ScheduleItem, Stage } from "@schedule-workbench/core";

import { deriveBoard, type BoardCard, type BoardColumn, type BoardLane } from "../lib/board-view";
import { formatDateRangeZh, strings } from "../lib/strings";

/**
 * 013.1 board view: a READ-ONLY board over the workspace's stages (columns)
 * and members (swimlanes). Every decision about where a card goes lives in
 * `deriveBoard` — a PURE function in `lib/board-view.ts` — so "the board never
 * hides an item" is a property of that function and not of this call site.
 *
 * This view opens NO write path: no card can be moved, no column can be
 * reordered from here, and nothing it renders is persisted.
 */
export function BoardView({
  stages,
  members,
  projects,
  items,
}: {
  stages: Stage[];
  members?: Member[];
  projects: { id: string; title: string }[];
  items: ScheduleItem[];
}) {
  const board = useMemo(
    () => deriveBoard({ stages, members, projects }, items),
    [stages, members, projects, items],
  );

  const columnTitle = (column: BoardColumn): string =>
    column.kind === "unclassified" ? strings.boardView.unclassifiedColumn : column.title;

  const laneTitle = (lane: BoardLane): string => {
    if (lane.kind === "unassigned") return strings.boardView.unassignedLane;
    if (lane.kind === "member") return lane.memberName ?? "";
    const kind = lane.itemKind ? strings.inspector.kindNames[lane.itemKind] : "";
    return `${kind} · ${lane.projectTitle ?? strings.boardView.noProject}`;
  };

  const hasStages = board.columns.some((column) => column.kind === "stage");

  // The rows' template: the lane column plus one track per column. The
  // widths come from the TEMPLATE, never from the cards' content — so the
  // header row and the lane rows line up, and a card cannot inflate its
  // column. The two widths live in the stylesheet as variables so a narrow
  // viewport can shrink them.
  const rowTemplate = `var(--board-lane-width, 120px) repeat(${board.columns.length}, minmax(var(--board-column-width, 180px), 1fr))`;

  return (
    <section role="region" aria-label={strings.boardView.regionLabel} className="board-view">
      {/* 013.1: a workspace with no stages still shows every item — in the
          catch-all column — and says so in Chinese. The empty state WRITES
          NOTHING. */}
      {!hasStages ? (
        <div className="board-empty">
          <h2>{strings.boardView.emptyTitle}</h2>
          <p>{strings.boardView.emptyHint}</p>
        </div>
      ) : null}
      <div role="grid" aria-label={strings.boardView.gridLabel} className="board-grid">
        {/* The scrollport is FOCUSABLE: it is the board's only scroll
            container, and an empty one holds no focusable content, which axe
            reports as the serious `scrollable-region-focusable` violation
            (the same fix the timeline's scrollport carries). */}
        <div role="rowgroup" className="board-body" tabIndex={0}>
          <div role="row" className="board-header-row" style={{ gridTemplateColumns: rowTemplate }}>
            <div role="columnheader" className="board-corner">
              {strings.boardView.laneHeader}
            </div>
            {board.columns.map((column) => (
              <div
                role="columnheader"
                key={column.id}
                className="board-column-head"
                data-testid="board-column-head"
                data-column-id={column.id}
                data-column-kind={column.kind}
              >
                <span
                  className={
                    column.kind === "unclassified"
                      ? "board-column-title board-column-title-unclassified"
                      : "board-column-title"
                  }
                >
                  {columnTitle(column)}
                </span>{" "}
                <span className="board-column-count" data-testid="board-column-count">
                  {strings.boardView.itemCount(column.count)}
                </span>
              </div>
            ))}
          </div>
          {board.lanes.map((lane) => (
            <div
              role="row"
              key={lane.id}
              className="board-lane"
              data-testid="board-lane"
              data-lane-id={lane.id}
              data-lane-kind={lane.kind}
              style={{ gridTemplateColumns: rowTemplate }}
            >
              <div
                role="rowheader"
                className={
                  lane.kind === "unassigned"
                    ? "board-lane-title board-lane-title-unassigned"
                    : "board-lane-title"
                }
              >
                {laneTitle(lane)}
              </div>
              {lane.cells.map((cell) => (
                <div
                  role="gridcell"
                  key={cell.columnId}
                  className="board-cell"
                  data-column-id={cell.columnId}
                  data-column-kind={cell.columnKind}
                >
                  {cell.cards.map((card) => (
                    <BoardCardView key={card.item.id} card={card} />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * One card: the five facts, each rendered from the canonical record. A
 * missing value is 「无」; a value that names something the workspace no longer
 * has is 「未知阶段」 / 「未知负责人」 — the card never claims an item has no
 * stage when it names one.
 */
function BoardCardView({ card }: { card: BoardCard }) {
  const stage =
    card.stageUnknown ? strings.boardView.unknownStage : (card.stageTitle ?? strings.boardView.none);
  const assignee = card.assigneeUnknown
    ? strings.boardView.unknownAssignee
    : (card.assigneeName ?? strings.boardView.none);
  const due = card.dueStartDate
    ? formatDateRangeZh(card.dueStartDate, card.dueEndDate ?? undefined)
    : strings.boardView.none;
  const estimate =
    card.estimatedMinutes === null
      ? strings.boardView.none
      : `${card.estimatedMinutes} ${strings.boardView.minutes}`;
  const actual =
    card.actualMinutes === null
      ? strings.boardView.none
      : `${card.actualMinutes} ${strings.boardView.minutes}`;

  return (
    <article className="board-card" data-testid="board-card" data-item-id={card.item.id}>
      <p className="board-card-title" data-testid="board-card-title">
        {card.item.title}
      </p>
      <dl className="board-card-facts">
        <div className="board-card-fact">
          <dt className="board-card-label">{strings.boardView.cardLabels.stage}</dt>
          <dd className="board-card-value" data-testid="board-fact-stage">
            {stage}
          </dd>
        </div>
        <div className="board-card-fact">
          <dt className="board-card-label">{strings.boardView.cardLabels.assignee}</dt>
          <dd className="board-card-value" data-testid="board-fact-assignee">
            {assignee}
          </dd>
        </div>
        <div className="board-card-fact">
          <dt className="board-card-label">{strings.boardView.cardLabels.due}</dt>
          <dd className="board-card-value" data-testid="board-fact-due">
            {due}
          </dd>
        </div>
        <div className="board-card-fact">
          <dt className="board-card-label">{strings.boardView.cardLabels.estimate}</dt>
          <dd className="board-card-value" data-testid="board-fact-estimate">
            {estimate} / {actual}
          </dd>
        </div>
      </dl>
    </article>
  );
}

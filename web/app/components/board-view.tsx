import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Member, Stage } from "@schedule-workbench/core";

import {
  boardColumnBoxes,
  deriveBoard,
  resolveBoardLanding,
  UNCLASSIFIED_COLUMN_ID,
  type BoardCard,
  type BoardColumn,
  type BoardItem,
  type BoardLane,
} from "../lib/board-view";
import { formatDateRangeZh, strings } from "../lib/strings";

/**
 * 013.2 board view: the board over the workspace's stages (columns) and
 * members (swimlanes), with the MOVE and the WIP limit.
 *
 * Every decision about where a card BELONGS lives in `deriveBoard` — a PURE
 * function in `lib/board-view.ts` — so "the board never hides an item" is a
 * property of that function and not of this call site. Every decision about
 * where a DROP LANDS lives in `resolveBoardLanding`, in the same module, and it
 * reads the LIVE DOM's rendered columns — never a drag library's `over`, which
 * is one render stale while the pointer is moving (004.UAT R4 item 3).
 *
 * The component opens no write path of its own: the move is reported through
 * `onMoveCard`, which writes through the EXISTING item route.
 */
export function BoardView({
  stages,
  members,
  projects,
  items,
  onMoveCard,
}: {
  stages: Stage[];
  members?: Member[];
  projects: { id: string; title: string }[];
  items: BoardItem[];
  /** 013.2: the move — `null` means the catch-all column (no stage). */
  onMoveCard: (itemId: string, stageId: string | null) => void;
}) {
  const board = deriveBoard({ stages, members, projects }, items);

  /** The gesture in flight: a pointer drag, or a keyboard pick-up. */
  const [landing, setLanding] = useState<{
    itemId: string;
    columnId: string | null;
    mode: "pointer" | "keyboard";
  } | null>(null);
  const pointerDrag = useRef<{
    itemId: string;
    startX: number;
    startY: number;
    active: boolean;
  } | null>(null);

  const columnTitle = (column: BoardColumn): string =>
    column.kind === "unclassified" ? strings.boardView.unclassifiedColumn : column.title;

  const laneTitle = (lane: BoardLane): string => {
    if (lane.kind === "unassigned") return strings.boardView.unassignedLane;
    if (lane.kind === "member") return lane.memberName ?? "";
    const kind = lane.itemKind ? strings.inspector.kindNames[lane.itemKind] : "";
    return `${kind} · ${lane.projectTitle ?? strings.boardView.noProject}`;
  };

  const hasStages = board.columns.some((column) => column.kind === "stage");

  /** The column a card is rendered in — the catch-all when it has no stage. */
  function columnOf(itemId: string): string | undefined {
    for (const lane of board.lanes) {
      for (const cell of lane.cells) {
        if (cell.cards.some((card) => card.item.id === itemId)) return cell.columnId;
      }
    }
    return undefined;
  }

  /** The live column bands, read from what the board has actually rendered. */
  function liveColumnBoxes() {
    return boardColumnBoxes(Array.from(document.querySelectorAll<HTMLElement>("[data-board-column-target]")));
  }

  /**
   * Commit one landing. The catch-all column clears the stage — an explicit
   * null on the existing route — and landing on the card's OWN column is a
   * NO-OP that writes nothing at all.
   */
  function commit(itemId: string, columnId: string | null) {
    if (!columnId) return;
    if (columnOf(itemId) === columnId) return;
    onMoveCard(itemId, columnId === UNCLASSIFIED_COLUMN_ID ? null : columnId);
  }

  function onPointerDown(event: PointerEvent<HTMLElement>, itemId: string) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerDrag.current = {
      itemId,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLElement>) {
    const drag = pointerDrag.current;
    if (!drag) return;
    if (!drag.active) {
      const moved = Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY);
      // The house's activation threshold: a movement of 8px or less is a
      // press, not a drag. The card has no click action, so nothing else
      // fires either way.
      if (moved <= 8) return;
      drag.active = true;
    }
    // The PREVIEW: the same resolution the drop will run, on the live DOM.
    const columnId = resolveBoardLanding(
      { kind: "pointer", x: event.clientX, y: event.clientY },
      liveColumnBoxes(),
    );
    setLanding({ itemId: drag.itemId, columnId, mode: "pointer" });
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    const drag = pointerDrag.current;
    pointerDrag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    if (!drag?.active) {
      setLanding(null);
      return;
    }
    // The DROP: re-resolved with the SAME function instead of read from the
    // preview state, so a stale render cannot move a card to the wrong column.
    const columnId = resolveBoardLanding(
      { kind: "pointer", x: event.clientX, y: event.clientY },
      liveColumnBoxes(),
    );
    setLanding(null);
    commit(drag.itemId, columnId);
  }

  function onPointerCancel() {
    pointerDrag.current = null;
    setLanding(null);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>, itemId: string, columnId: string) {
    const pickedUp = landing?.mode === "keyboard" && landing.itemId === itemId;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (pickedUp) {
        const target = landing.columnId;
        setLanding(null);
        commit(itemId, target);
        return;
      }
      if (!landing) setLanding({ itemId, columnId, mode: "keyboard" });
      return;
    }
    if (event.key === "Escape") {
      if (!pickedUp) return;
      event.preventDefault();
      setLanding(null);
      return;
    }
    if (!pickedUp) return;
    const direction = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (direction === 0) return;
    event.preventDefault();
    // The keyboard steps along the SAME boxes the pointer hit-tests — the
    // DOM's own column order is the board's order of record.
    const next = resolveBoardLanding(
      { kind: "step", from: landing.columnId, direction },
      liveColumnBoxes(),
    );
    if (next) setLanding({ itemId, columnId: next, mode: "keyboard" });
  }

  const dropTargetId = landing?.columnId ?? null;
  const movingColumn = dropTargetId
    ? board.columns.find((column) => column.id === dropTargetId)
    : undefined;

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
      {/* 013.2: the move's own announcement. It sits OUTSIDE the grid — a live
          region is not a grid child — and is empty while no gesture is in
          flight. */}
      <p role="status" className="board-move-status" data-testid="board-move-status">
        {movingColumn ? strings.boardView.moveStatus(columnTitle(movingColumn)) : ""}
      </p>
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
                className={
                  column.overLimit
                    ? "board-column-head board-column-head-over"
                    : "board-column-head"
                }
                data-testid="board-column-head"
                data-column-id={column.id}
                data-column-kind={column.kind}
                data-board-column-target={column.id}
                data-over-limit={column.overLimit ? "true" : "false"}
                data-board-drop-target={dropTargetId === column.id ? "true" : "false"}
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
                  {column.wipLimit !== undefined
                    ? ` · ${strings.boardView.wipLimit(column.wipLimit)}`
                    : ""}
                  {column.overLimit ? ` · ${strings.boardView.overWipLimit}` : ""}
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
                  data-board-column-target={cell.columnId}
                >
                  {cell.cards.map((card) => (
                    <BoardCardView
                      key={card.item.id}
                      card={card}
                      columnId={cell.columnId}
                      isMoving={landing?.itemId === card.item.id}
                      onPointerDown={onPointerDown}
                      onPointerMove={onPointerMove}
                      onPointerUp={onPointerUp}
                      onPointerCancel={onPointerCancel}
                      onKeyDown={onKeyDown}
                    />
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
 *
 * 013.2: the card is also the move's handle. It is focusable and carries the
 * pointer and keyboard gestures, and it has NO click action of its own — a
 * press that does not become a drag does nothing.
 */
function BoardCardView({
  card,
  columnId,
  isMoving,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
}: {
  card: BoardCard;
  columnId: string;
  isMoving: boolean;
  onPointerDown: (event: PointerEvent<HTMLElement>, itemId: string) => void;
  onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  onPointerCancel: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLElement>, itemId: string, columnId: string) => void;
}) {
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
    <article
      className="board-card"
      data-testid="board-card"
      data-item-id={card.item.id}
      data-moving={isMoving ? "true" : "false"}
      // Focusable so the keyboard gesture has somewhere to live. The card is
      // deliberately NOT a button: it has no click action.
      tabIndex={0}
      aria-label={`${card.item.title} ${strings.boardView.cardMoveHint}`}
      onPointerDown={(event) => onPointerDown(event, card.item.id)}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onKeyDown={(event) => onKeyDown(event, card.item.id, columnId)}
    >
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

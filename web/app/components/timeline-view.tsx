"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { statusGlyph, type FixtureNode } from "../fixtures";
import { strings } from "../lib/strings";
import {
  axisBar,
  axisDayIndex,
  barTimeRange,
  isSpanning,
  isTimedItem,
  localISODate,
  shiftIsoDay,
  timelineAxis,
  timelineRows,
  TIMELINE_DEFAULT_TIER,
  TIMELINE_TIERS,
  type AxisBar as AxisBarGeometry,
  type TimelineAxis,
  type TimelineTier,
} from "../lib/timeline-layout";
import { weekDates, type WeekStart } from "../lib/week-start";

export interface TimelineStageView {
  id: string;
  title: string;
  colorToken: string;
}

/** 007.2 edge-resize live preview: the tentative span while a handle drags. */
export interface TimelineResizePreview {
  nodeId: string;
  date: string;
  endsDate?: string | undefined;
  /** 011.2: a timed item's preview carries its time range too. */
  startsAt?: string | undefined;
  endsAt?: string | undefined;
}

/**
 * 011.3: the landing ghost — where a TIMED bar would land if the pointer were
 * released now. It is NOT a bar: it carries its own `data-testid` and is
 * hidden from the accessibility tree, so the rendered bar count (011's
 * acceptance item 13) does not change. The placement is the DROP's own
 * resolution (`timelineLanding`), never dnd-kit's one-render-stale `over`.
 */
export interface TimelineDragPreview {
  /** The dragged item's id — the ghost belongs to its row. */
  nodeId: string;
  /**
   * 011.4: the ROW the ghost sits in — the row the block would land in when
   * the drag's VERTICAL component is active. It is the dragged item's own row
   * while the vertical component is inactive (a horizontal drag, or a vertical
   * displacement within the threshold), so the ghost's own behavior is
   * unchanged.
   */
  rowId: string;
  /** The landing day. */
  date: string;
  /** The landing span end — a span shifts as a whole. */
  endsDate?: string | undefined;
  /** The landing start time — the span's OWN for a multi-day span. */
  startsAt: string;
  /** The landing end time — the span's OWN for a multi-day span. */
  endsAt: string;
}

/**
 * 011.3: the ghost's geometry comes from the SAME axis function the bars use
 * (`axisBar`), applied to the landing placement — so the ghost IS the bar the
 * drop would produce. Its label is the item's own two times in the app's
 * existing `HH:mm–HH:mm` form (`barTimeRange`): the axis draws no tick marks
 * and no tick labels (011.1), so this label is the only place the exact
 * landing minute can be read, and it introduces no new copy.
 */
function TimelineDragGhost({
  node,
  preview,
  axis,
}: {
  node: FixtureNode;
  preview: TimelineDragPreview;
  axis: TimelineAxis;
}) {
  const landing: FixtureNode = {
    ...node,
    date: preview.date,
    endsDate: preview.endsDate,
    startsAt: preview.startsAt,
    endsAt: preview.endsAt,
  };
  const geometry = axisBar(landing, axis);
  if (!geometry) return null;
  return (
    <div
      data-testid="timeline-drag-ghost"
      aria-hidden="true"
      className="timeline-drag-ghost"
      style={{
        // The same placement rule as a bar: against the AXIS, never against a
        // day cell, and clamped so it cannot overflow the track's right edge.
        left: `min(${geometry.leftPx}px, calc(100% - var(--timeline-bar-min)))`,
        width: `${geometry.widthPx}px`,
      }}
    >
      <span className="timeline-drag-ghost-label">{barTimeRange(landing)}</span>
    </div>
  );
}

/**
 * 011.4: the ROW-TITLE reorder gesture — dragging a row's title vertically
 * reorders that row and leaves the item's time untouched.
 *
 * The draggable spreads dnd-kit's `listeners` but NOT its `attributes`: the
 * attributes carry `role="button"` and a tab stop, and the timeline's rows
 * live in an ARIA grid whose row children must keep their own roles — the
 * axe scan of the populated timeline (006.4b) is a gate. The gesture is a
 * pointer gesture, exactly like the block drag, and the keyboard route to
 * reordering is not part of this unit.
 */
function TimelineRowLabel({ nodeId, title }: { nodeId: string; title: string }) {
  const { listeners, setNodeRef, isDragging } = useDraggable({ id: `trow:${nodeId}` });
  return (
    <div
      ref={setNodeRef}
      data-testid="timeline-row-label"
      className={`timeline-row-label${isDragging ? " timeline-row-label-dragging" : ""}`}
      {...listeners}
    >
      {title}
    </div>
  );
}

function TimelineResizeHandle({ nodeId, side }: { nodeId: string; side: "left" | "right" }) {
  const handle = useDraggable({ id: `tresize:${side}:${nodeId}` });
  return (
    <div
      ref={handle.setNodeRef}
      data-testid={`timeline-resize-${side}`}
      className={`timeline-resize-handle timeline-resize-${side}`}
      aria-hidden="true"
      {...handle.listeners}
      onPointerDown={(e) => {
        // 不让条体拖拽抢走这个手势(同 week-agenda 的 week-block-resize)。
        e.stopPropagation();
        handle.listeners?.onPointerDown?.(e);
      }}
    />
  );
}

/**
 * 011.2: every dated bar is resizable. A TIMED item — a `time_block`
 * included — resizes along the wall clock, snapped to the tier; a
 * date-level item keeps the day-granularity resize. (Before 011.2 a
 * `time_block` was excluded outright.)
 */
function canResize(node: FixtureNode): boolean {
  // A `time_block` without a time range has no edge to move: it may not
  // carry `endsDate`, and it occupies its whole day.
  if (node.kind === "time_block") return isTimedItem(node);
  return Boolean(node.date);
}

/**
 * 011.2: the LEFT edge is an edge of a timed item too — a same-day block's
 * start is an instant the user can move. A date-level single-day item keeps
 * 007.2's rule: its left edge is the item's own start, not a handle.
 */
function hasLeftHandle(node: FixtureNode): boolean {
  return isSpanning(node) || isTimedItem(node);
}

/**
 * 011.1: ONE bar component for every kind of item — a single-day timed block,
 * a date-level item and a multi-day span all take their extent from the
 * axis, so there is one placement rule and one geometry function
 * (`axisBar`). The bar keeps its title; its time range travels in the
 * accessible name and the tooltip.
 */
function TimelineBar({
  node,
  geometry,
  stage,
  selected,
  preview,
  onSelectNode,
}: {
  node: FixtureNode;
  geometry: AxisBarGeometry;
  stage: TimelineStageView | null;
  selected: boolean;
  preview: boolean;
  onSelectNode: (nodeId: string) => void;
}) {
  // Plain node id, like the month chips: the workspace drag handlers and the
  // drag overlay resolve the item directly.
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: node.id });
  const className = [
    "node",
    "timeline-bar",
    `node-${node.kind}`,
    `node-${node.status}`,
    stage ? "node-staged" : "",
    selected ? "timeline-bar-selected" : "",
    isDragging ? "node-dimmed" : "",
    preview ? "timeline-bar-preview" : "",
    // Q5: 延续端的边缘为方形(圆角只属于条的真实起点/终点)。
    geometry.continuesBefore ? "timeline-bar-cont-before" : "",
    geometry.continuesAfter ? "timeline-bar-cont-after" : "",
  ]
    .filter(Boolean)
    .join(" ");
  // 011.1: the tick grid is not drawn, so the bar's time range is read from
  // its accessible name and its tooltip.
  const range = barTimeRange(node);
  return (
    <div
      ref={setNodeRef}
      data-testid="timeline-bar"
      className={className}
      style={{
        // 011.1: the bar sits on the axis — its left is its start instant and
        // its width is its duration. The left is still clamped so a bar can
        // never overflow the track's right edge.
        left: `min(${geometry.leftPx}px, calc(100% - var(--timeline-bar-min)))`,
        width: `${geometry.widthPx}px`,
        ...(stage ? { background: `var(--stage-chip-${stage.colorToken})` } : {}),
      }}
      aria-label={`${range} ${node.title}, ${stage ? stage.title : strings.inspector.kindNames[node.kind]}, ${strings.inspector.statusNames[node.status]}`}
      title={`${range} ${node.title}`}
      onClick={() => onSelectNode(node.id)}
      {...listeners}
      {...attributes}
    >
      {/* 011.2: a SPAN has a left edge to resize, and so has a TIMED item —
          its start is an instant on the wall clock. */}
      {hasLeftHandle(node) ? <TimelineResizeHandle nodeId={node.id} side="left" /> : null}
      <span className="node-status" aria-hidden="true">
        {statusGlyph[node.status]}
      </span>
      {stage ? <span className="node-stage-label">{stage.title}</span> : null}
      <span className="node-title">{node.title}</span>
      {canResize(node) ? <TimelineResizeHandle nodeId={node.id} side="right" /> : null}
    </div>
  );
}

/**
 * 011.1: a day cell is now a SEGMENT of the one axis — an equal, adjacent
 * slice of the week (no gutter between two of them). It stays the droppable
 * background the drag resolves its target against, and it hosts the bar that
 * starts on its day (the cell is statically positioned, so the bar is still
 * placed against the AXIS, not against the cell).
 */
function TimelineDayCell({
  rowId,
  date,
  isToday,
  children,
}: {
  /** Owning row's item id — droppable ids must be unique across the grid. */
  rowId: string;
  date: string;
  isToday: boolean;
  children?: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `timeline:${rowId}:${date}` });
  return (
    <div
      ref={setNodeRef}
      role="gridcell"
      className={`timeline-day-col${isToday ? " week-day-today" : ""}${isOver ? " timeline-col-over" : ""}`}
      data-date={date}
    >
      {children}
    </div>
  );
}

function weekdayLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${strings.weekdays[(d.getUTCDay() + 6) % 7]} ${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
}

/** zh-CN M月D日 for an ISO day (week nav title). */
function dayTitleZh(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return strings.monthCalendar.dayPopoverTitle(d.getUTCMonth() + 1, d.getUTCDate());
}

/**
 * 006.2 timeline view: a week Gantt. Rows = the visible week's dated items
 * (all kinds, sorted date → startsAt; inbox items excluded); the horizontal
 * axis = the seven days of the visible week, starting on the workspace's week
 * start (008.2 — the month grid and the week agenda decide the same thing).
 *
 * 011.1: the axis is ONE continuous wall-clock line over the visible week —
 * the seven days are its equal, adjacent segments, every bar is placed
 * against the axis, and the vertical axis carries the item's TITLE instead of
 * a time. The tier (1h / 30min / 15min, default 30min) is the snapping grid
 * AND the zoom; the grid is deliberately NOT drawn (the human's decision:
 * "我不需要可视的刻度，只要可拖拽的刻度即可"), so the week dates are the axis's
 * only markers. Read + click-select + whole-bar drag to another day (the
 * drop itself is resolved by the workspace via pointer hit-testing of
 * `.timeline-day-col` — never dnd-kit's stale `over`, 004.UAT R4 item 3).
 * 007.2: a spanning item (endsDate > date) renders ONE continuous bar from its
 * start instant to its end instant, clipped to the visible week; left/right
 * edge handles resize the span. No create, no capacity tint.
 */
export function TimelineView({
  nodes,
  stages,
  weekStart,
  selectedNodeId,
  resizePreview,
  dragPreview,
  onSelectNode,
}: {
  nodes: FixtureNode[];
  stages: TimelineStageView[];
  /** 008.2: the workspace's week start — the timeline's columns must agree
   *  with the month grid and the week agenda about which day the week
   *  starts. */
  weekStart: WeekStart;
  selectedNodeId: string | null;
  resizePreview?: TimelineResizePreview | null;
  /** 011.3: the landing ghost — where the dragged timed bar would land if the
   *  pointer were released now. */
  dragPreview?: TimelineDragPreview | null;
  onSelectNode: (nodeId: string) => void;
}) {
  const [anchor, setAnchor] = useState(() => localISODate(new Date()));
  // 011.1: the tier is VIEW-LOCAL state — it is not in `workspace.json`, not
  // in the schema, not in localStorage, and it does not survive a reload.
  // (The calendar-mode sub-toggle IS persisted under `sw.calendarMode`; this
  // is a deliberate difference.)
  const [tier, setTier] = useState<TimelineTier>(TIMELINE_DEFAULT_TIER);
  const dates = useMemo(() => weekDates(anchor, weekStart), [anchor, weekStart]);
  const rows = timelineRows(nodes, dates);
  const today = localISODate(new Date());
  // 011.4: the dragged item of the current landing preview — the ghost is
  // drawn in the LANDING row but its geometry is the DRAGGED item's landing.
  const draggedNode = dragPreview
    ? (nodes.find((node) => node.id === dragPreview.nodeId) ?? null)
    : null;
  // 011.1: the axis — one continuous wall-clock line over the visible week,
  // scaled by the tier.
  const axis = timelineAxis(dates, tier);

  const stageOf = (node: FixtureNode): TimelineStageView | null =>
    node.stageId ? (stages.find((s) => s.id === node.stageId) ?? null) : null;

  const bodyRef = useRef<HTMLDivElement | null>(null);
  // VH.2.3 (repair round): the tier commits on an ACTIVATION.
  //
  // dnd-kit arms a document-level CAPTURE listener that swallows every
  // `click` for 50ms after a drag ends (`AbstractPointerSensor.detach` →
  // `setTimeout(this.documentListeners.removeAll, 50)`), so the FIRST click
  // on a tier button right after a drag did nothing and the second one
  // switched the tier. A React `onClick` therefore cannot be the ONLY commit
  // point — after a drag the event never reaches the button at all.
  //
  // The commit is observed at the WINDOW, in the CAPTURE phase. The capture
  // path visits the window before the document, so the click is seen even
  // while dnd-kit holds its document-level swallow. The click's TARGET then
  // carries the browser's own definition of an activation:
  //   - a right-click dispatches no `click` at all (only `auxclick`), so it
  //     is not an activation;
  //   - a press that is dragged away dispatches its click to the COMMON
  //     ANCESTOR of the press and the release, never to the button, so it is
  //     not an activation;
  //   - a keyboard activation (Enter, Space) and a synthetic activation (an
  //     assistive technology's dispatch) both dispatch a click to the button,
  //     so they are.
  useEffect(() => {
    const onWindowClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const button = target.closest("[data-tier-option]");
      if (!button) return;
      const option = button.getAttribute("data-tier-option");
      const tier = option === null ? undefined : TIMELINE_TIERS.find((t) => t === option);
      if (!tier) return;
      setTier(tier);
    };
    window.addEventListener("click", onWindowClick, true);
    return () => window.removeEventListener("click", onWindowClick, true);
  }, []);

  // 011.1: the view opens on the current day — a Gantt that opens on an empty
  // Monday 00:00 is worse than useless. When the visible week does not
  // contain today, the axis opens on the week's first day.
  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const index = dates.indexOf(today);
    body.scrollLeft = (index >= 0 ? index : 0) * axis.dayWidthPx;
  }, [dates, today, axis.dayWidthPx]);

  return (
    <div
      role="region"
      aria-label={strings.timelineView.regionLabel}
      className="timeline-view"
      // 011.2: the tier is VIEW-LOCAL state (it lives here, not in the
      // workspace), and the workspace needs it to snap a drop or a resize to
      // the tier's interval. The view publishes it; the workspace reads it
      // the same way it resolves a drop against the timeline's DOM.
      data-timeline-tier={tier}
      // 011.4: the visible week's FIRST day — the key of the rank the
      // workspace writes. The workspace needs it because the anchor is
      // view-local state (like the tier), and the rank must name the week it
      // was made in.
      data-timeline-week={dates[0]}
      style={
        {
          // 011.1: the tier's scale, handed to the CSS as two widths — the
          // whole axis and one day segment.
          "--timeline-axis-width": `${axis.widthPx}px`,
          "--timeline-day-width": `${axis.dayWidthPx}px`,
        } as CSSProperties
      }
    >
      <div className="week-nav">
        <button
          type="button"
          className="month-nav-button"
          onClick={() => setAnchor((prev) => shiftIsoDay(prev, -7))}
        >
          {strings.timelineView.prevWeek}
        </button>
        <span className="month-title">
          {dayTitleZh(dates[0]!)}
          {" – "}
          {dayTitleZh(dates[6]!)}
        </span>
        <button
          type="button"
          className="month-nav-button"
          onClick={() => setAnchor((prev) => shiftIsoDay(prev, 7))}
        >
          {strings.timelineView.nextWeek}
        </button>
        <button
          type="button"
          className="month-nav-button"
          onClick={() => setAnchor(localISODate(new Date()))}
        >
          {strings.timelineView.today}
        </button>
        {/* 011.1: the tier control — the grid AND the zoom. */}
        <div
          className="timeline-tier-control"
          role="group"
          aria-label={strings.timelineView.tierLabel}
        >
          {TIMELINE_TIERS.map((option) => (
            <button
              key={option}
              type="button"
              className="timeline-tier-button"
              aria-pressed={option === tier}
              // VH.2.3 (repair round): WHICH tier this button commits — read
              // back by the window listener above, which is the only path
              // that survives dnd-kit's post-drag click suppression. (The
              // region itself carries `data-timeline-tier` — the CURRENT
              // tier — so the button's own attribute is named apart from it.)
              data-tier-option={option}
              // VH.2.3: the fallback for an activation dispatched straight at
              // the button — the same commit, kept because it is the path a
              // synthetic activation takes when no drag is in flight.
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  // The default action of this key press IS the click, so it is
                  // prevented — the tier is committed here instead, and the
                  // click never runs.
                  e.preventDefault();
                  setTier(option);
                }
              }}
              onClick={() => setTier(option)}
            >
              {strings.timelineView.tierNames[option]}
            </button>
          ))}
        </div>
      </div>
      {/* 006.4b a11y: role=grid wrapper gives the day columnheaders their
          required row/grid ancestors (same pattern as the week agenda).
          011.2 (the F-1 repair): the scrollport is a ROWGROUP, so the
          columnheaders' ancestry is columnheader → row → rowgroup → grid.
          The empty state lives OUTSIDE the rowgroup: a rowgroup holding no
          rows trips `aria-required-children`.
          VH.2.2: the scrollport is FOCUSABLE. It is the timeline's only
          scroll container, and an EMPTY one holds no focusable content, which
          axe reports as the serious `scrollable-region-focusable` violation
          (a scrollable region must be reachable by keyboard). The populated
          timeline's bars are focusable, so only the empty timeline tripped it. */}
      <div role="grid" aria-label={strings.timelineView.regionLabel} className="timeline-grid">
        {/* 011.1: the header lives INSIDE the scrollport, so the week dates
            scroll in lockstep with the rows; the body is the one scroll
            container for both axes. */}
        <div role="rowgroup" className="timeline-body" ref={bodyRef} tabIndex={0}>
          <div role="row" className="timeline-header-row">
            <div className="week-corner" />
            {dates.map((date) => (
              <div
                role="columnheader"
                key={date}
                className={`week-day-header${date === today ? " week-day-today" : ""}`}
              >
                {weekdayLabel(date)}
              </div>
            ))}
          </div>
          {rows.map((node) => {
            // 007.2 边缘拖拽的实时预览:几何先按预览值渲染,松手后才提交。
            // 011.2: the preview carries the item's COMPLETE new placement —
            // its date, its span end and its time range.
            const shown =
              resizePreview?.nodeId === node.id
                ? {
                    ...node,
                    date: resizePreview.date,
                    endsDate: resizePreview.endsDate,
                    startsAt: resizePreview.startsAt,
                    endsAt: resizePreview.endsAt,
                  }
                : node;
            // 011.1: every bar takes its extent from the axis.
            const geometry = axisBar(shown, axis);
            const previewing = resizePreview?.nodeId === node.id;
            if (!geometry) return null;
            // The bar lives in its START day's cell (clamped to the week's
            // first cell when it starts before the week) — one placement
            // rule for every bar. The cell is the row's own date, not the
            // previewed one, so the bar's host does not move mid-drag.
            const hostIndex = Math.min(6, Math.max(0, axisDayIndex(node.date, axis)));
            return (
              <div
                key={node.id}
                role="row"
                data-testid="timeline-row"
                // 011.4: the row's own identity — the workspace resolves a
                // drag's LANDING ROW by hit-testing the pointer against the
                // rendered rows (never from dnd-kit's stale `over`).
                data-row-id={node.id}
                className="timeline-row"
              >
                {/* 011.1: the vertical axis carries the item's TITLE — no
                    date and no time (the 006.UAT R4 row-label patch is
                    retired with its reason).
                    011.4: the title is also the row's REORDER surface. */}
                <TimelineRowLabel nodeId={node.id} title={shown.title} />
                <div className="timeline-track">
                  {dates.map((date, index) => (
                    <TimelineDayCell
                      key={date}
                      rowId={node.id}
                      date={date}
                      isToday={date === today}
                    >
                      {index === hostIndex ? (
                        <TimelineBar
                          node={shown}
                          geometry={geometry}
                          stage={stageOf(node)}
                          selected={node.id === selectedNodeId}
                          preview={previewing}
                          onSelectNode={onSelectNode}
                        />
                      ) : null}
                    </TimelineDayCell>
                  ))}
                  {/* 011.3: the landing ghost — the dragged timed bar's own
                      row, at the place the drop would put it. It is NOT a bar
                      (its own testid, `aria-hidden`), so the bar count does
                      not change.
                      011.4: when the drag's VERTICAL component is active the
                      ghost sits in the LANDING ROW — the row the block would
                      take — and it keeps showing the landing time. */}
                  {dragPreview && dragPreview.rowId === node.id && draggedNode ? (
                    <TimelineDragGhost node={draggedNode} preview={dragPreview} axis={axis} />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
        {/* 011.2 (the F-1 repair): the empty state is OUT of the rowgroup —
            a rowgroup holding no rows trips `aria-required-children`. */}
        {rows.length === 0 ? (
          <div className="timeline-empty">
            <p>{strings.timelineView.empty}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

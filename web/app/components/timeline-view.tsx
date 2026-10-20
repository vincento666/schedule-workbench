"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { useState } from "react";
import { statusGlyph, type FixtureNode } from "../fixtures";
import { strings } from "../lib/strings";
import {
  barFraction,
  localISODate,
  rowLabel,
  shiftIsoDay,
  spanGeometry,
  timelineRows,
  trackOffsetCss,
  trackWidthCss,
  type SpanGeometry,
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
  endsDate?: string;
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

/** 007.2: task/milestone 可调整跨度;time_block 在时间线上不提供手柄。 */
function canResize(node: FixtureNode): boolean {
  return node.kind !== "time_block";
}

function TimelineBar({
  node,
  stage,
  selected,
  preview,
  onSelectNode,
}: {
  node: FixtureNode;
  stage: TimelineStageView | null;
  selected: boolean;
  preview: boolean;
  onSelectNode: (nodeId: string) => void;
}) {
  // Plain node id, like the month chips: the workspace drag handlers and the
  // drag overlay resolve the item directly.
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: node.id });
  const fraction = barFraction(node);
  const className = [
    "node",
    "timeline-bar",
    `node-${node.kind}`,
    `node-${node.status}`,
    stage ? "node-staged" : "",
    selected ? "timeline-bar-selected" : "",
    isDragging ? "node-dimmed" : "",
    preview ? "timeline-bar-preview" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div
      ref={setNodeRef}
      data-testid="timeline-bar"
      className={className}
      style={{
        // 006.UAT R4: left 保持比例语义,仅被溢出保护钳制——加上 CSS
        // min-width(--timeline-bar-min)后,靠右的短条也不会溢出日格。
        left: `min(${fraction.leftPct}%, calc(100% - var(--timeline-bar-min)))`,
        width: `${fraction.widthPct}%`,
        ...(stage ? { background: `var(--stage-chip-${stage.colorToken})` } : {}),
      }}
      aria-label={`${node.startsAt ? `${node.startsAt} ` : ""}${node.title}, ${stage ? stage.title : strings.inspector.kindNames[node.kind]}, ${strings.inspector.statusNames[node.status]}`}
      title={node.title}
      onClick={() => onSelectNode(node.id)}
      {...listeners}
      {...attributes}
    >
      <span className="node-status" aria-hidden="true">
        {statusGlyph[node.status]}
      </span>
      {stage ? <span className="node-stage-label">{stage.title}</span> : null}
      <span className="node-title">{node.title}</span>
      {canResize(node) ? <TimelineResizeHandle nodeId={node.id} side="right" /> : null}
    </div>
  );
}

/** 007.2: 跨天条——覆盖整行轨道的一条连续 bar(日格只做放置背景)。 */
function TimelineSpanBar({
  node,
  geometry,
  stage,
  selected,
  preview,
  onSelectNode,
}: {
  node: FixtureNode;
  geometry: SpanGeometry;
  stage: TimelineStageView | null;
  selected: boolean;
  preview: boolean;
  onSelectNode: (nodeId: string) => void;
}) {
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
  return (
    <div
      ref={setNodeRef}
      data-testid="timeline-bar"
      className={className}
      style={{
        // R4 可读下限作用于可见部分(min-width);left 同样钳制在轨道右缘内。
        left: `min(${trackOffsetCss(geometry.startDay)}, calc(100% - var(--timeline-bar-min)))`,
        width: trackWidthCss(geometry.startDay, geometry.endDay),
        ...(stage ? { background: `var(--stage-chip-${stage.colorToken})` } : {}),
      }}
      aria-label={`${node.startsAt ? `${node.startsAt} ` : ""}${node.title}, ${stage ? stage.title : strings.inspector.kindNames[node.kind]}, ${strings.inspector.statusNames[node.status]}`}
      title={node.title}
      onClick={() => onSelectNode(node.id)}
      {...listeners}
      {...attributes}
    >
      {canResize(node) ? <TimelineResizeHandle nodeId={node.id} side="left" /> : null}
      <span className="node-status" aria-hidden="true">
        {statusGlyph[node.status]}
      </span>
      {stage ? <span className="node-stage-label">{stage.title}</span> : null}
      <span className="node-title">{node.title}</span>
      {canResize(node) ? <TimelineResizeHandle nodeId={node.id} side="right" /> : null}
    </div>
  );
}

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
  children: React.ReactNode;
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
 * (all kinds, sorted date → startsAt; inbox items excluded); columns = the
 * seven days of the visible week, starting on the workspace's week start
 * (008.2 — the month grid and the week agenda decide the same thing). Read + click-select + whole-bar drag to another day (the
 * drop itself is resolved by the workspace via pointer hit-testing of
 * `.timeline-day-col` — never dnd-kit's stale `over`, 004.UAT R4 item 3).
 * 007.2: a spanning item (endsDate > date) renders ONE continuous bar across
 * its covered columns inside the row track (day cells stay droppable
 * background); left/right edge handles resize the span. No create, no
 * capacity tint.
 */
export function TimelineView({
  nodes,
  stages,
  weekStart,
  selectedNodeId,
  resizePreview,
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
  onSelectNode: (nodeId: string) => void;
}) {
  const [anchor, setAnchor] = useState(() => localISODate(new Date()));
  const dates = weekDates(anchor, weekStart);
  const rows = timelineRows(nodes, dates);
  const today = localISODate(new Date());

  const stageOf = (node: FixtureNode): TimelineStageView | null =>
    node.stageId ? (stages.find((s) => s.id === node.stageId) ?? null) : null;

  return (
    <div
      role="region"
      aria-label={strings.timelineView.regionLabel}
      className="timeline-view"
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
      </div>
      {/* 006.4b a11y: role=grid wrapper gives the day columnheaders their
          required row/grid ancestors (same pattern as the week agenda). */}
      <div role="grid" aria-label={strings.timelineView.regionLabel} className="timeline-grid">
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
      <div className="timeline-body">
        {rows.length === 0 ? (
          <div className="timeline-empty">
            <p>{strings.timelineView.empty}</p>
          </div>
        ) : (
          rows.map((node) => {
            // 007.2 边缘拖拽的实时预览:几何先按预览值渲染,松手后才提交。
            const shown =
              resizePreview?.nodeId === node.id
                ? { ...node, date: resizePreview.date, endsDate: resizePreview.endsDate }
                : node;
            const span = spanGeometry(shown, dates);
            const previewing = resizePreview?.nodeId === node.id;
            return (
              <div key={node.id} role="row" data-testid="timeline-row" className="timeline-row">
                <div className="timeline-row-label">{rowLabel(shown)}</div>
                <div className="timeline-track">
                  {dates.map((date) => (
                    <TimelineDayCell
                      key={date}
                      rowId={node.id}
                      date={date}
                      isToday={date === today}
                    >
                      {!span && shown.date === date ? (
                        <TimelineBar
                          node={shown}
                          stage={stageOf(node)}
                          selected={node.id === selectedNodeId}
                          preview={previewing}
                          onSelectNode={onSelectNode}
                        />
                      ) : null}
                    </TimelineDayCell>
                  ))}
                  {span ? (
                    <TimelineSpanBar
                      node={shown}
                      geometry={span}
                      stage={stageOf(node)}
                      selected={node.id === selectedNodeId}
                      preview={previewing}
                      onSelectNode={onSelectNode}
                    />
                  ) : null}
                </div>
              </div>
            );
          })
        )}
      </div>
      </div>
    </div>
  );
}

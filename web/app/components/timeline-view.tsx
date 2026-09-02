"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { useState } from "react";
import { statusGlyph, type FixtureNode } from "../fixtures";
import { strings } from "../lib/strings";
import {
  barFraction,
  localISODate,
  shiftIsoDay,
  timelineRows,
  weekDates,
} from "../lib/timeline-layout";

export interface TimelineStageView {
  id: string;
  title: string;
  colorToken: string;
}

function TimelineBar({
  node,
  stage,
  selected,
  onSelectNode,
}: {
  node: FixtureNode;
  stage: TimelineStageView | null;
  selected: boolean;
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
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div
      ref={setNodeRef}
      data-testid="timeline-bar"
      className={className}
      style={{
        left: `${fraction.leftPct}%`,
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

/** zh-CN M月D日 for an ISO day (week nav title, row labels reuse M/D). */
function dayTitleZh(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return strings.monthCalendar.dayPopoverTitle(d.getUTCMonth() + 1, d.getUTCDate());
}

/** Row label: the item's date as M/D (rows are sorted by date → startsAt). */
function rowDateLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${d.getUTCMonth() + 1}/${d.getUTCDate()}`;
}

/**
 * 006.2 timeline view: a week Gantt. Rows = the visible week's dated items
 * (all kinds, sorted date → startsAt; inbox items excluded); columns =
 * Monday–Sunday. Read + click-select + whole-bar drag to another day (the
 * drop itself is resolved by the workspace via pointer hit-testing of
 * `.timeline-day-col` — never dnd-kit's stale `over`, 004.UAT R4 item 3).
 * No create, no edge resize, no capacity tint.
 */
export function TimelineView({
  nodes,
  stages,
  selectedNodeId,
  onSelectNode,
}: {
  nodes: FixtureNode[];
  stages: TimelineStageView[];
  selectedNodeId: string | null;
  onSelectNode: (nodeId: string) => void;
}) {
  const [anchor, setAnchor] = useState(() => localISODate(new Date()));
  const dates = weekDates(anchor);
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
          rows.map((node) => (
            <div key={node.id} role="row" data-testid="timeline-row" className="timeline-row">
              <div className="timeline-row-label">{rowDateLabel(node.date)}</div>
              {dates.map((date) => (
                <TimelineDayCell
                  key={date}
                  rowId={node.id}
                  date={date}
                  isToday={date === today}
                >
                  {node.date === date ? (
                    <TimelineBar
                      node={node}
                      stage={stageOf(node)}
                      selected={node.id === selectedNodeId}
                      onSelectNode={onSelectNode}
                    />
                  ) : null}
                </TimelineDayCell>
              ))}
            </div>
          ))
        )}
      </div>
      </div>
    </div>
  );
}

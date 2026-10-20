"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { useState } from "react";
import { statusGlyph, type FixtureNode } from "../fixtures";
import { groupMonthCellRows, groupMonthSlots, sortMonthNodes } from "../lib/month-slots";
import { strings } from "../lib/strings";
import { coversDate } from "../lib/timeline-layout";
import type { WeekStart } from "../lib/week-start";
import { Popover, type AnchorRect } from "./popover";

const VISIBLE_CHIPS_PER_CELL = 3;

export interface MonthStageView {
  id: string;
  title: string;
  colorToken: string;
}

/** Local calendar day of a Date, YYYY-MM-DD (never toISOString — that is UTC). */
function localISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

interface MonthCell {
  date: string;
  dayNum: number;
  inMonth: boolean;
}

function buildCells(
  year: number,
  month: number,
  weekStart: WeekStart,
): MonthCell[] {
  const lead =
    (new Date(year, month, 1).getDay() - (weekStart === "monday" ? 1 : 0) + 7) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const weeks = Math.ceil((lead + daysInMonth) / 7);
  const cells: MonthCell[] = [];
  for (let i = 0; i < weeks * 7; i++) {
    const d = new Date(year, month, 1 - lead + i);
    cells.push({
      date: localISODate(d),
      dayNum: d.getDate(),
      inMonth: d.getMonth() === month,
    });
  }
  return cells;
}

function MonthChip({
  node,
  stage,
  popover,
  cellDate,
  onSelectNode,
}: {
  node: FixtureNode;
  stage: MonthStageView | null;
  /** Popover variant: timed chips show start (top) and end (bottom) times. */
  popover?: boolean;
  /**
   * 007.3: the cell this chip renders in. A spanning item repeats in every
   * covered day; only the start day's chip is draggable (id stays the node id
   * so existing drag paths are untouched), continuation chips render with a
   * unique disabled drag registration — moving a span stays on the start-day
   * chip, timeline bar, and inspector.
   */
  cellDate?: string;
  onSelectNode: (nodeId: string) => void;
}) {
  const isContinuation = cellDate !== undefined && node.date !== cellDate;
  const { attributes, listeners, setNodeRef } = useDraggable({
    id: isContinuation ? `${node.id}@${cellDate}` : node.id,
    disabled: isContinuation,
  });
  const className = [
    "node",
    "month-node",
    `node-${node.kind}`,
    `node-${node.status}`,
    stage ? "node-staged" : "",
    popover ? "month-popover-node" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div
      ref={setNodeRef}
      data-testid="schedule-node"
      className={className}
      style={stage ? { background: `var(--stage-chip-${stage.colorToken})` } : undefined}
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
      {node.startsAt ? (
        popover ? (
          <span className="month-popover-times">
            <span className="node-time">{node.startsAt}</span>
            <span className="node-time">{node.endsAt}</span>
          </span>
        ) : (
          <span className="node-time">{node.startsAt}</span>
        )
      ) : null}
      <span className="node-title">{node.title}</span>
    </div>
  );
}

function MonthDayCell({
  cell,
  isToday,
  monthNumber,
  nodes,
  stages,
  capacityWarning,
  onCreateAt,
  onMore,
  onSelectNode,
}: {
  cell: MonthCell;
  isToday: boolean;
  monthNumber: number;
  nodes: FixtureNode[];
  stages: MonthStageView[];
  /** 005.6: scheduled minutes when this day is strictly over capacity. */
  capacityWarning: { scheduled: number; capacity: number } | null;
  onCreateAt: (date: string, anchor: AnchorRect) => void;
  onMore: (title: string, anchor: AnchorRect) => void;
  onSelectNode: (nodeId: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `month:${cell.date}` });
  const visible = nodes.slice(0, VISIBLE_CHIPS_PER_CELL);
  const hidden = nodes.length - visible.length;
  const stageOf = (node: FixtureNode): MonthStageView | null =>
    node.stageId ? (stages.find((s) => s.id === node.stageId) ?? null) : null;

  return (
    <div
      ref={setNodeRef}
      role="gridcell"
      data-date={cell.date}
      className={[
        "month-cell",
        cell.inMonth ? "" : "month-cell-out",
        isToday ? "month-cell-today" : "",
        isOver ? "month-cell-over" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      onClick={(e) => {
        // Only clicks on the cell's own surface create; clicks on
        // chips/buttons bubble up with a different target.
        if (e.target !== e.currentTarget) return;
        const rect = e.currentTarget.getBoundingClientRect();
        onCreateAt(cell.date, {
          top: rect.top,
          left: rect.left,
          right: rect.right,
          bottom: rect.bottom,
        });
      }}
    >
      <button
        type="button"
        className={`month-day-number${capacityWarning ? " month-day-over-capacity" : ""}`}
        title={
          capacityWarning
            ? strings.capacityWarning.tooltip(capacityWarning.scheduled, capacityWarning.capacity)
            : undefined
        }
        aria-label={`${strings.monthCalendar.dayPopoverTitle(monthNumber, cell.dayNum)} ${strings.monthCalendar.newNode}`}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          onCreateAt(cell.date, {
            top: rect.top,
            left: rect.left,
            right: rect.right,
            bottom: rect.bottom,
          });
        }}
      >
        {cell.dayNum}
      </button>
      {/* 006.4b: same-slot timed chips share one side-by-side row (mirrors
          the popover's groupMonthSlots); single-node rows render bare, so
          date-level items keep their pre-006.4b stacked layout and DOM. */}
      {groupMonthCellRows(visible).map((row) =>
        row.length === 1 ? (
          <MonthChip
            key={row[0]!.id}
            node={row[0]!}
            stage={stageOf(row[0]!)}
            cellDate={cell.date}
            onSelectNode={onSelectNode}
          />
        ) : (
          <div key={row[0]!.id} className="month-slot-row" data-testid="month-cell-slot-row">
            {row.map((node) => (
              <MonthChip
                key={node.id}
                node={node}
                stage={stageOf(node)}
                cellDate={cell.date}
                onSelectNode={onSelectNode}
              />
            ))}
          </div>
        ),
      )}
      {hidden > 0 ? (
        <button
          type="button"
          className="month-more"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            onMore(strings.monthCalendar.dayPopoverTitle(monthNumber, cell.dayNum), {
              top: rect.top,
              left: rect.left,
              right: rect.right,
              bottom: rect.bottom,
            });
          }}
        >
          +{hidden} {strings.monthCalendar.moreSuffix}
        </button>
      ) : null}
      {/* Hover "+" create affordance — matrix parity (004.UAT R3). */}
      <span className="cell-plus month-cell-plus" aria-hidden="true">
        +
      </span>
    </div>
  );
}

export function MonthCalendar({
  nodes,
  stages,
  weekStart,
  capacityMinutes,
  overCapacity,
  onCreateAt,
  onSelectNode,
}: {
  nodes: FixtureNode[];
  stages: MonthStageView[];
  weekStart: WeekStart;
  /** Effective daily capacity in minutes (fallback already applied). */
  capacityMinutes: number;
  /** 005.6: date → scheduled minutes, only for days strictly over capacity. */
  overCapacity: Map<string, number>;
  onCreateAt: (date: string, anchor: AnchorRect) => void;
  onSelectNode: (nodeId: string) => void;
}) {
  const [cursor, setCursor] = useState(() => {
    const d = new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [dayPopover, setDayPopover] = useState<{
    date: string;
    title: string;
    anchor: AnchorRect;
  } | null>(null);

  function shiftMonth(delta: number) {
    setCursor((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  }

  function goToday() {
    const d = new Date();
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
  }

  const today = localISODate(new Date());
  const cells = buildCells(cursor.year, cursor.month, weekStart);
  const weekdayLabels =
    weekStart === "monday"
      ? strings.weekdays
      : [strings.weekdays[6]!, ...strings.weekdays.slice(0, 6)];

  const weeks: MonthCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return (
    <div
      role="region"
      aria-label={strings.monthCalendar.regionLabel}
      className="month-calendar"
    >
      <div className="month-nav">
        <button type="button" className="month-nav-button" onClick={() => shiftMonth(-1)}>
          {strings.monthCalendar.prevMonth}
        </button>
        <span className="month-title">
          {strings.monthCalendar.monthTitle(cursor.year, cursor.month + 1)}
        </span>
        <button type="button" className="month-nav-button" onClick={() => shiftMonth(1)}>
          {strings.monthCalendar.nextMonth}
        </button>
        <button type="button" className="month-nav-button" onClick={goToday}>
          {strings.monthCalendar.today}
        </button>
      </div>
      <div role="grid" className="month-grid" aria-label={strings.monthCalendar.regionLabel}>
        <div role="row" className="month-weekdays">
          {weekdayLabels.map((label) => (
            <div role="columnheader" key={label} className="month-weekday">
              {label}
            </div>
          ))}
        </div>
        {weeks.map((week, weekIndex) => (
          <div role="row" key={weekIndex} className="month-week">
            {week.map((cell) => (
              <MonthDayCell
                key={cell.date}
                cell={cell}
                isToday={cell.date === today}
                monthNumber={cursor.month + 1}
                // 007.3: 跨天项在每个覆盖日的格子里重复渲染(分组/+N 规则不变)。
                nodes={sortMonthNodes(nodes.filter((n) => coversDate(n, cell.date)))}
                stages={stages}
                capacityWarning={
                  overCapacity.has(cell.date)
                    ? { scheduled: overCapacity.get(cell.date)!, capacity: capacityMinutes }
                    : null
                }
                onCreateAt={onCreateAt}
                onMore={(title, anchor) =>
                  setDayPopover({ date: cell.date, title, anchor })
                }
                onSelectNode={onSelectNode}
              />
            ))}
          </div>
        ))}
      </div>
      {dayPopover ? (
        <Popover
          anchor={dayPopover.anchor}
          label={dayPopover.title}
          onClose={() => setDayPopover(null)}
        >
          <div className="month-day-popover">
            {groupMonthSlots(
              sortMonthNodes(nodes.filter((n) => coversDate(n, dayPopover.date))),
            ).map((group) => (
              <div key={group[0]!.id} className="month-slot-row">
                {group.map((node) => (
                  <MonthChip
                    key={node.id}
                    node={node}
                    stage={
                      node.stageId
                        ? (stages.find((s) => s.id === node.stageId) ?? null)
                        : null
                    }
                    popover
                    // 007.4: 弹窗打开时起始日格的 chip 仍在挂载——跨天段的弹窗
                    // chip 必须与格内 chip 一样注册 {id}@{date} 且禁用,否则
                    // dnd-kit 出现重复 id。
                    cellDate={dayPopover.date}
                    onSelectNode={onSelectNode}
                  />
                ))}
              </div>
            ))}
          </div>
        </Popover>
      ) : null}
    </div>
  );
}

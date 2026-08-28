"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { useState } from "react";
import { statusGlyph, type FixtureNode } from "../fixtures";
import { strings } from "../lib/strings";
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
  weekStart: "monday" | "sunday",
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
  onSelectNode,
}: {
  node: FixtureNode;
  stage: MonthStageView | null;
  /** Popover variant: timed chips show start (top) and end (bottom) times. */
  popover?: boolean;
  onSelectNode: (nodeId: string) => void;
}) {
  const { attributes, listeners, setNodeRef } = useDraggable({ id: node.id });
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

/** Timed blocks first (sorted by startsAt), then date-level nodes in arrival order. */
export function sortMonthNodes(nodes: FixtureNode[]): FixtureNode[] {
  return [...nodes].sort((a, b) => {
    if (a.startsAt && b.startsAt) return a.startsAt.localeCompare(b.startsAt);
    if (a.startsAt) return -1;
    if (b.startsAt) return 1;
    return 0;
  });
}

/**
 * Group sorted day nodes by identical time slot (same startsAt AND endsAt);
 * date-level nodes form their own trailing group. Consecutive grouping only
 * merges adjacent equal slots — two equal slots separated by a different
 * endsAt render as two same-time rows (cosmetic edge case, data-safe).
 */
export function groupMonthSlots(sorted: FixtureNode[]): FixtureNode[][] {
  const slotKey = (n: FixtureNode) =>
    n.startsAt && n.endsAt ? `${n.startsAt}–${n.endsAt}` : null;
  const groups: FixtureNode[][] = [];
  for (const node of sorted) {
    const key = slotKey(node);
    const last = groups[groups.length - 1];
    if (key !== null && last && slotKey(last[0]!) === key) {
      last.push(node);
    } else if (key === null && last && slotKey(last[0]!) === null) {
      last.push(node);
    } else {
      groups.push([node]);
    }
  }
  return groups;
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
      {visible.map((node) => (
        <MonthChip
          key={node.id}
          node={node}
          stage={stageOf(node)}
          onSelectNode={onSelectNode}
        />
      ))}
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
  weekStart: "monday" | "sunday";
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
                nodes={sortMonthNodes(nodes.filter((n) => n.date === cell.date))}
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
              sortMonthNodes(nodes.filter((n) => n.date === dayPopover.date)),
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

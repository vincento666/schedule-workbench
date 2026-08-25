"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { useEffect, useRef, useState } from "react";
import { statusGlyph, type FixtureNode } from "../fixtures";
import { strings } from "../lib/strings";
import type { AnchorRect } from "./popover";

export const AXIS_START_MIN = 6 * 60; // 06:00
export const AXIS_END_MIN = 24 * 60; // 24:00
export const PX_PER_MIN = 1;

export function snapTo(minutes: number, step: number): number {
  return Math.round(minutes / step) * step;
}

export interface WeekStageView {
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

function mondayOfWeek(d: Date, weekStart: "monday" | "sunday"): Date {
  const day = d.getDay();
  const startOffset = weekStart === "monday" ? 1 : 0;
  const diff = day - startOffset + (day < startOffset ? 7 : 0);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - diff);
}

function weekdayLabel(d: Date): string {
  return `${strings.weekdays[(d.getDay() + 6) % 7]} ${d.getMonth() + 1}/${d.getDate()}`;
}

/** Date-level nodes (no startsAt) live in the all-day strip; timed blocks on the axis. */
export function isDateLevel(node: FixtureNode): boolean {
  return !(node.kind === "time_block" && node.startsAt && node.endsAt);
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h! * 60 + m!;
}

export function minutesToTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export interface BlockLayout {
  leftPct: number;
  widthPct: number;
}

/**
 * Overlap layout: sort by startsAt, group chain-overlapping blocks into
 * clusters, assign each block a greedy column inside its cluster, and share
 * the cluster width equally (no capacity blocking — overlaps are allowed).
 */
export function layoutBlocks(blocks: FixtureNode[]): Map<string, BlockLayout> {
  const sorted = [...blocks].sort(
    (a, b) => timeToMinutes(a.startsAt!) - timeToMinutes(b.startsAt!),
  );
  const layout = new Map<string, BlockLayout>();
  let cluster: FixtureNode[] = [];
  let clusterMaxEnd = -1;

  function flush() {
    if (cluster.length === 0) return;
    const colEnds: number[] = [];
    const assignment = new Map<string, number>();
    for (const block of cluster) {
      const start = timeToMinutes(block.startsAt!);
      const end = timeToMinutes(block.endsAt!);
      let col = colEnds.findIndex((colEnd) => colEnd <= start);
      if (col === -1) {
        col = colEnds.length;
        colEnds.push(end);
      } else {
        colEnds[col] = end;
      }
      assignment.set(block.id, col);
    }
    const cols = colEnds.length;
    for (const block of cluster) {
      layout.set(block.id, {
        leftPct: (assignment.get(block.id)! / cols) * 100,
        widthPct: 100 / cols,
      });
    }
    cluster = [];
    clusterMaxEnd = -1;
  }

  for (const block of sorted) {
    const start = timeToMinutes(block.startsAt!);
    const end = timeToMinutes(block.endsAt!);
    if (cluster.length > 0 && start >= clusterMaxEnd) flush();
    cluster.push(block);
    clusterMaxEnd = Math.max(clusterMaxEnd, end);
  }
  flush();
  return layout;
}

function WeekBlock({
  node,
  stage,
  layout,
  onSelectNode,
}: {
  node: FixtureNode;
  stage: WeekStageView | null;
  layout: BlockLayout;
  onSelectNode: (nodeId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `block:${node.id}`,
  });
  const resize = useDraggable({ id: `resize:${node.id}` });
  const start = timeToMinutes(node.startsAt!);
  const end = timeToMinutes(node.endsAt!);
  return (
    <div
      ref={setNodeRef}
      data-testid="week-block"
      className={`week-block${stage ? " node-staged" : ""}${isDragging ? " week-block-dragging" : ""}`}
      style={{
        top: (start - AXIS_START_MIN) * PX_PER_MIN,
        height: (end - start) * PX_PER_MIN,
        left: `${layout.leftPct}%`,
        width: `${layout.widthPct}%`,
        background: stage ? `var(--stage-chip-${stage.colorToken})` : "var(--node-time-block)",
        transform: transform
          ? `translate(${transform.x}px, ${transform.y}px)`
          : undefined,
        zIndex: isDragging ? 10 : undefined,
      }}
      aria-label={`${node.startsAt}–${node.endsAt} ${node.title}, ${stage ? stage.title : strings.inspector.kindNames[node.kind]}, ${strings.inspector.statusNames[node.status]}`}
      title={node.title}
      onClick={() => onSelectNode(node.id)}
      {...listeners}
      {...attributes}
    >
      <span className="week-block-time">
        {node.startsAt}–{node.endsAt}
      </span>
      <span className="node-title">{node.title}</span>
      {stage ? <span className="node-stage-label">{stage.title}</span> : null}
      <div
        ref={resize.setNodeRef}
        data-testid="week-block-resize"
        className="week-block-resize"
        aria-hidden="true"
        {...resize.attributes}
        {...resize.listeners}
        onPointerDown={(e) => {
          // Keep the block's move-activator from claiming this gesture.
          e.stopPropagation();
          resize.listeners?.onPointerDown?.(e);
        }}
      />
    </div>
  );
}

function AllDayCell({
  date,
  children,
}: {
  date: string;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `week-allday:${date}` });
  return (
    <div
      ref={setNodeRef}
      className={`week-allday-cell${isOver ? " week-col-over" : ""}`}
      data-date={date}
    >
      {children}
    </div>
  );
}

function WeekDayColumn({
  date,
  draft,
  onBackgroundPointerDown,
  children,
}: {
  date: string;
  draft: { startMin: number; currentMin: number } | null;
  onBackgroundPointerDown: (
    date: string,
    event: React.PointerEvent<HTMLDivElement>,
  ) => void;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `week:${date}` });
  return (
    <div
      ref={setNodeRef}
      className={`week-day-col${isOver ? " week-col-over" : ""}`}
      data-date={date}
      onPointerDown={(e) => onBackgroundPointerDown(date, e)}
    >
      {Array.from({ length: AXIS_END_MIN / 60 - AXIS_START_MIN / 60 }, (_, h) => (
        <div
          key={h}
          aria-hidden="true"
          className="week-hour-line"
          style={{ top: h * 60 * PX_PER_MIN }}
        />
      ))}
      {draft ? (
        <div
          data-testid="week-draft"
          aria-hidden="true"
          className="week-draft"
          style={{
            top: (Math.min(draft.startMin, draft.currentMin) - AXIS_START_MIN) * PX_PER_MIN,
            height: Math.abs(draft.currentMin - draft.startMin) * PX_PER_MIN,
          }}
        />
      ) : null}
      {children}
    </div>
  );
}

export function WeekAgenda({
  nodes,
  stages,
  weekStart,
  onCreateBlock,
  onSelectNode,
}: {
  nodes: FixtureNode[];
  stages: WeekStageView[];
  weekStart: "monday" | "sunday";
  onCreateBlock: (request: {
    date: string;
    startsAt: string;
    endsAt: string;
    anchor: AnchorRect;
  }) => void;
  onSelectNode: (nodeId: string) => void;
}) {
  const [weekAnchor, setWeekAnchor] = useState(() => mondayOfWeek(new Date(), weekStart));
  const [draft, setDraft] = useState<{
    date: string;
    startMin: number;
    currentMin: number;
  } | null>(null);

  // Alt held during a drag switches the snap step from 30 to 15 minutes.
  const altRef = useRef(false);
  useEffect(() => {
    const down = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Alt") altRef.current = true;
    };
    const up = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Alt") altRef.current = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  /** Empty-grid press-and-drag creates a time_block range (snap on release). */
  function handleBackgroundPointerDown(
    date: string,
    event: React.PointerEvent<HTMLDivElement>,
  ) {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest(".week-block")) return;
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    const toMin = (clientY: number) =>
      Math.max(
        AXIS_START_MIN,
        Math.min(AXIS_END_MIN, AXIS_START_MIN + (clientY - rect.top) / PX_PER_MIN),
      );
    const startMin = toMin(event.clientY);
    setDraft({ date, startMin, currentMin: startMin });

    function onMove(ev: PointerEvent) {
      setDraft({ date, startMin, currentMin: toMin(ev.clientY) });
    }
    function onUp(ev: PointerEvent) {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      setDraft(null);
      const endMin = toMin(ev.clientY);
      const lo = Math.min(startMin, endMin);
      const hi = Math.max(startMin, endMin);
      const step = altRef.current ? 15 : 30;
      // endsAt may be exactly 24:00 (004.10b: the day boundary is a valid
      // end), so the end may land on the axis boundary itself.
      const maxEnd = AXIS_END_MIN;
      if (hi - lo < 4) {
        // Plain click: default 60-minute block from the snapped start, pulled
        // back when the default would not fit before the day boundary.
        const start = Math.min(Math.max(AXIS_START_MIN, snapTo(lo, step)), maxEnd - step);
        const end = Math.min(maxEnd, start + 60);
        onCreateBlock({
          date,
          startsAt: minutesToTime(start),
          endsAt: minutesToTime(end),
          anchor: {
            top: rect.top + (start - AXIS_START_MIN) * PX_PER_MIN,
            left: rect.left,
            right: rect.right,
            bottom: rect.top + (end - AXIS_START_MIN) * PX_PER_MIN,
          },
        });
        return;
      }
      const start = Math.min(Math.max(AXIS_START_MIN, snapTo(lo, step)), maxEnd - step);
      let end = Math.min(maxEnd, snapTo(hi, step));
      if (end - start < step) end = Math.min(maxEnd, start + step);
      onCreateBlock({
        date,
        startsAt: minutesToTime(start),
        endsAt: minutesToTime(end),
        anchor: {
          top: rect.top + (start - AXIS_START_MIN) * PX_PER_MIN,
          left: rect.left,
          right: rect.right,
          bottom: rect.top + (end - AXIS_START_MIN) * PX_PER_MIN,
        },
      });
    }
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  }

  const today = localISODate(new Date());
  const days: Date[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekAnchor.getFullYear(), weekAnchor.getMonth(), weekAnchor.getDate() + i);
    return d;
  });
  const dayDates = days.map(localISODate);

  function shiftWeek(delta: number) {
    setWeekAnchor((prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + delta * 7));
  }

  function goToday() {
    setWeekAnchor(mondayOfWeek(new Date(), weekStart));
  }

  const stageOf = (node: FixtureNode): WeekStageView | null =>
    node.stageId ? (stages.find((s) => s.id === node.stageId) ?? null) : null;

  return (
    <div role="region" aria-label={strings.weekAgenda.regionLabel} className="week-agenda">
      <div className="week-nav">
        <button type="button" className="month-nav-button" onClick={() => shiftWeek(-1)}>
          {strings.weekAgenda.prevWeek}
        </button>
        <span className="month-title">
          {strings.monthCalendar.dayPopoverTitle(days[0]!.getMonth() + 1, days[0]!.getDate())}
          {" – "}
          {strings.monthCalendar.dayPopoverTitle(days[6]!.getMonth() + 1, days[6]!.getDate())}
        </span>
        <button type="button" className="month-nav-button" onClick={() => shiftWeek(1)}>
          {strings.weekAgenda.nextWeek}
        </button>
        <button type="button" className="month-nav-button" onClick={goToday}>
          {strings.weekAgenda.today}
        </button>
      </div>
      <div className="week-header-row">
        <div className="week-corner" />
        {days.map((d, i) => (
          <div
            role="columnheader"
            key={dayDates[i]}
            className={`week-day-header${dayDates[i] === today ? " week-day-today" : ""}`}
          >
            {weekdayLabel(d)}
          </div>
        ))}
      </div>
      <div className="week-allday-row" data-testid="week-allday">
        <div className="week-corner week-allday-label">{strings.weekAgenda.allDay}</div>
        {days.map((d, i) => (
          <AllDayCell key={dayDates[i]} date={dayDates[i]!}>
            {nodes
              .filter((n) => n.date === dayDates[i] && isDateLevel(n))
              .map((node) => {
                const stage = stageOf(node);
                return (
                  <div
                    key={node.id}
                    data-testid="schedule-node"
                    className={[
                      "node",
                      "month-node",
                      `node-${node.kind}`,
                      `node-${node.status}`,
                      stage ? "node-staged" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    style={
                      stage
                        ? { background: `var(--stage-chip-${stage.colorToken})` }
                        : undefined
                    }
                    aria-label={`${node.title}, ${stage ? stage.title : strings.inspector.kindNames[node.kind]}, ${strings.inspector.statusNames[node.status]}`}
                    title={node.title}
                    onClick={() => onSelectNode(node.id)}
                  >
                    <span className="node-status" aria-hidden="true">
                      {statusGlyph[node.status]}
                    </span>
                    {stage ? <span className="node-stage-label">{stage.title}</span> : null}
                    <span className="node-title">{node.title}</span>
                  </div>
                );
              })}
          </AllDayCell>
        ))}
      </div>
      <div className="week-body">
        <div className="week-gutter">
          {Array.from({ length: AXIS_END_MIN / 60 - AXIS_START_MIN / 60 }, (_, i) => (
            <div key={i} className="week-gutter-label" style={{ top: i * 60 * PX_PER_MIN }}>
              {String(AXIS_START_MIN / 60 + i).padStart(2, "0")}:00
            </div>
          ))}
        </div>
        {days.map((d, i) => {
            const timed = nodes.filter((n) => n.date === dayDates[i] && !isDateLevel(n));
            const layouts = layoutBlocks(timed);
            return (
              <WeekDayColumn
                key={dayDates[i]}
                date={dayDates[i]!}
                draft={draft && draft.date === dayDates[i] ? draft : null}
                onBackgroundPointerDown={handleBackgroundPointerDown}
              >
                {timed.map((block) => (
                  <WeekBlock
                    key={block.id}
                    node={block}
                    stage={stageOf(block)}
                    layout={layouts.get(block.id)!}
                    onSelectNode={onSelectNode}
                  />
                ))}
              </WeekDayColumn>
            );
          })}
      </div>
    </div>
  );
}

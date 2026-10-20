"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { useEffect, useRef, useState } from "react";
import type { ActiveTimer } from "@schedule-workbench/core";
import { statusGlyph, type FixtureNode } from "../fixtures";
import { strings } from "../lib/strings";
import { coversDate } from "../lib/timeline-layout";
import type { WeekStart } from "../lib/week-start";
import { liveLineText } from "../lib/timer-math";
import type { AnchorRect } from "./popover";
import { layoutBlocks, timeToMinutes, type BlockLayout } from "./week-agenda-layout";

// Re-exported so existing importers (e.g. the workspace) keep working.
export { layoutBlocks, timeToMinutes };
export type { BlockLayout };

export const AXIS_START_MIN = 6 * 60; // 06:00
export const AXIS_END_MIN = 24 * 60; // 24:00
export const PX_PER_MIN = 1;

export function snapTo(minutes: number, step: number): number {
  return Math.round(minutes / step) * step;
}

/** Ghost landing preview during a block/chip drag over a week day column. */
export interface WeekDropPreview {
  date: string;
  startMin: number;
  durationMin: number;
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

function mondayOfWeek(d: Date, weekStart: WeekStart): Date {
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

export function minutesToTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

function WeekBlock({
  node,
  stage,
  layout,
  altRef,
  activeTimer,
  now,
  onSelectNode,
}: {
  node: FixtureNode;
  stage: WeekStageView | null;
  layout: BlockLayout;
  /** Alt held during a resize switches the live-stretch snap step from 30 to 15 minutes. */
  altRef: React.RefObject<boolean>;
  /** Active focus session; only the block whose item owns it shows a live line. */
  activeTimer: ActiveTimer | null;
  /** Wall-clock ms shared with the timer bar (ticks once per second). */
  now: number;
  onSelectNode: (nodeId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `block:${node.id}`,
  });
  const resize = useDraggable({ id: `resize:${node.id}` });
  // 006.4b hover/focus expand: a narrow overlap lane grows over its neighbors
  // (full column width + z-index + shadow) so its content is inspectable.
  // Pure overlay: the lane layout map is untouched, so nothing else reflows.
  const [hovered, setHovered] = useState(false);
  const start = timeToMinutes(node.startsAt!);
  const end = timeToMinutes(node.endsAt!);
  // Live end while the bottom edge drags: same snap/clamp the drop applies.
  let liveEnd: number | null = null;
  if (resize.isDragging && resize.transform) {
    const step = altRef.current ? 15 : 30;
    liveEnd = Math.max(
      start + step,
      Math.min(AXIS_END_MIN, snapTo(end + resize.transform.y / PX_PER_MIN, step)),
    );
  }
  // Never expand mid-gesture: a drag/resize owns the block's geometry.
  const expanded = hovered && !isDragging && liveEnd === null;
  return (
    <div
      ref={setNodeRef}
      data-testid="week-block"
      className={`week-block${stage ? " node-staged" : ""}${isDragging ? " week-block-dragging" : ""}${liveEnd !== null ? " week-block-resizing" : ""}${expanded ? " week-block-expanded" : ""}`}
      style={{
        top: (start - AXIS_START_MIN) * PX_PER_MIN,
        height: ((liveEnd ?? end) - start) * PX_PER_MIN,
        left: expanded ? 0 : `${layout.leftPct}%`,
        width: expanded ? "100%" : `${layout.widthPct}%`,
        background: stage ? `var(--stage-chip-${stage.colorToken})` : "var(--node-time-block)",
        transform: transform
          ? `translate(${transform.x}px, ${transform.y}px)`
          : undefined,
        // 006.UAT R2: lanes no longer overlap (equal split), so this lane-ascending
        // z-index is inert at rest; kept as a harmless tiebreak. Dragging (10)
        // and hover/focus expand (5) keep their priorities.
        zIndex: isDragging ? 10 : expanded ? 5 : layout.lane > 0 ? layout.lane : undefined,
      }}
      aria-label={`${node.startsAt}–${node.endsAt} ${node.title}, ${stage ? stage.title : strings.inspector.kindNames[node.kind]}, ${strings.inspector.statusNames[node.status]}`}
      title={node.title}
      onClick={() => onSelectNode(node.id)}
      {...listeners}
      {...attributes}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
    >
      <span className="week-block-time">
        {node.startsAt}–{node.endsAt}
      </span>
      <span className="node-title">{node.title}</span>
      {stage ? <span className="node-stage-label">{stage.title}</span> : null}
      {activeTimer?.itemId === node.id ? (
        <span className="week-block-live" data-testid="week-block-live">
          {liveLineText(activeTimer, node, now, strings.timer)}
        </span>
      ) : null}
      <div
        ref={resize.setNodeRef}
        data-testid="week-block-resize"
        className="week-block-resize"
        aria-hidden="true"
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

/** All-day strip chip: draggable into the outer DndContext (004.UAT R3) —
    another day's strip moves the date; the time grid follows the 004.6 rules. */
function AllDayChip({
  node,
  stage,
  cellDate,
  onSelectNode,
}: {
  node: FixtureNode;
  stage: WeekStageView | null;
  /**
   * 007.3: 跨天项在每个覆盖日的全天条重复渲染;只有起点日的片可拖(id 保持
   * 节点 id,拖拽语义不变),续日片用唯一的禁用注册 —— 移动跨度走起点日片、
   * 时间线条或检查器。
   */
  cellDate: string;
  onSelectNode: (nodeId: string) => void;
}) {
  const isContinuation = node.date !== cellDate;
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: isContinuation ? `${node.id}@${cellDate}` : node.id,
    disabled: isContinuation,
  });
  return (
    <div
      ref={setNodeRef}
      data-testid="schedule-node"
      className={[
        "node",
        "month-node",
        `node-${node.kind}`,
        `node-${node.status}`,
        stage ? "node-staged" : "",
        isDragging ? "node-dimmed" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      style={
        stage ? { background: `var(--stage-chip-${stage.colorToken})` } : undefined
      }
      aria-label={`${node.title}, ${stage ? stage.title : strings.inspector.kindNames[node.kind]}, ${strings.inspector.statusNames[node.status]}`}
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

function AllDayCell({
  date,
  isToday,
  onCreateDateItem,
  children,
}: {
  date: string;
  isToday: boolean;
  onCreateDateItem: (request: { date: string; anchor: AnchorRect }) => void;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `week-allday:${date}` });
  return (
    <div
      ref={setNodeRef}
      role="gridcell"
      className={`week-allday-cell${isToday ? " week-day-today" : ""}${isOver ? " week-col-over" : ""}`}
      data-date={date}
      onClick={(e) => {
        // Only clicks on the cell's own surface create; clicks on chips
        // bubble up with a different target (same rule as month cells).
        if (e.target !== e.currentTarget) return;
        const rect = e.currentTarget.getBoundingClientRect();
        onCreateDateItem({
          date,
          anchor: {
            top: rect.top,
            left: rect.left,
            right: rect.right,
            bottom: rect.bottom,
          },
        });
      }}
    >
      {children}
    </div>
  );
}

function WeekDayColumn({
  date,
  draft,
  preview,
  showPlus,
  isToday,
  onBackgroundPointerDown,
  onColumnPointerMove,
  children,
}: {
  date: string;
  draft: { startMin: number; currentMin: number } | null;
  /** Ghost landing slot for an in-flight block/chip drag (004.UAT R3). */
  preview: { startMin: number; durationMin: number } | null;
  /** Hover "+" corner affordance (004.UAT R4: fixed top-right, no tracking). */
  showPlus: boolean;
  isToday: boolean;
  onBackgroundPointerDown: (
    date: string,
    event: React.PointerEvent<HTMLDivElement>,
  ) => void;
  onColumnPointerMove: (
    date: string,
    event: React.PointerEvent<HTMLDivElement> | null,
  ) => void;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `week:${date}` });
  return (
    <div
      ref={setNodeRef}
      role="gridcell"
      className={`week-day-col${isToday ? " week-day-today" : ""}${isOver ? " week-col-over" : ""}`}
      data-date={date}
      onPointerDown={(e) => onBackgroundPointerDown(date, e)}
      onPointerMove={(e) => onColumnPointerMove(date, e)}
      onPointerLeave={() => onColumnPointerMove(date, null)}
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
      {preview ? (
        <div
          data-testid="week-drop-preview"
          aria-hidden="true"
          className="week-drop-preview"
          style={{
            top: (preview.startMin - AXIS_START_MIN) * PX_PER_MIN,
            height: preview.durationMin * PX_PER_MIN,
          }}
        />
      ) : null}
      {showPlus ? (
        <div
          data-testid="week-plus"
          aria-hidden="true"
          className="week-plus"
        >
          +
        </div>
      ) : null}
      {children}
    </div>
  );
}

export function WeekAgenda({
  nodes,
  stages,
  weekStart,
  dropPreview,
  activeTimer,
  now,
  capacityMinutes,
  overCapacity,
  onCreateBlock,
  onCreateDateItem,
  onSelectNode,
}: {
  nodes: FixtureNode[];
  stages: WeekStageView[];
  weekStart: WeekStart;
  /** Ghost landing slot for an in-flight block/chip drag (004.UAT R3). */
  dropPreview: WeekDropPreview | null;
  /** Active focus session (005.4): its block shows a live remaining/elapsed line. */
  activeTimer: ActiveTimer | null;
  /** Wall-clock ms shared with the timer bar (ticks once per second). */
  now: number;
  /** Effective daily capacity in minutes (fallback already applied). */
  capacityMinutes: number;
  /** 005.6: date → scheduled minutes, only for days strictly over capacity. */
  overCapacity: Map<string, number>;
  onCreateBlock: (request: {
    date: string;
    startsAt: string;
    endsAt: string;
    anchor: AnchorRect;
  }) => void;
  /** All-day strip click: create a date-level item (no time range) on that date. */
  onCreateDateItem: (request: { date: string; anchor: AnchorRect }) => void;
  onSelectNode: (nodeId: string) => void;
}) {
  const [weekAnchor, setWeekAnchor] = useState(() => mondayOfWeek(new Date(), weekStart));
  const [draft, setDraft] = useState<{
    date: string;
    startMin: number;
    currentMin: number;
  } | null>(null);
  // Hover "+" affordance (004.UAT R4): fixed at the hovered column's top-right
  // corner — it no longer tracks the pointer or previews the snapped tick.
  const [hoverPlusDate, setHoverPlusDate] = useState<string | null>(null);

  // Sticky overlap lanes (004.UAT R4): each render's per-day layout feeds the
  // next render as `prev`, so a drag that changes a block's sort position does
  // not visibly swap lanes. Collected during render, committed in an effect.
  const prevLayoutsRef = useRef(new Map<string, Map<string, BlockLayout>>());
  const computedLayouts = new Map<string, Map<string, BlockLayout>>();
  useEffect(() => {
    prevLayoutsRef.current = computedLayouts;
  });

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

  /** Hover "+" tracking: remembers only WHICH column is hovered. */
  function handleColumnPointerMove(
    date: string,
    event: React.PointerEvent<HTMLDivElement> | null,
  ) {
    if (
      event === null ||
      draft !== null ||
      (event.target as HTMLElement).closest(".week-block")
    ) {
      setHoverPlusDate(null);
      return;
    }
    setHoverPlusDate(date);
  }

  /** Empty-grid press-and-drag creates a time_block range (snap on release). */
  function handleBackgroundPointerDown(
    date: string,
    event: React.PointerEvent<HTMLDivElement>,
  ) {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest(".week-block")) return;
    event.preventDefault();
    setHoverPlusDate(null);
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
      {/* 006.4b a11y: role=grid wrapper gives the day columnheaders their
          required row/grid ancestors; layout classes keep the flex column
          identical to the pre-wrapper structure. */}
      <div role="grid" aria-label={strings.weekAgenda.regionLabel} className="week-grid">
      <div role="row" className="week-header-row">
        <div className="week-corner" />
        {days.map((d, i) => {
          const scheduled = overCapacity.get(dayDates[i]!);
          return (
            <div
              role="columnheader"
              key={dayDates[i]}
              className={`week-day-header${dayDates[i] === today ? " week-day-today" : ""}${scheduled !== undefined ? " week-day-over-capacity" : ""}`}
              title={
                scheduled !== undefined
                  ? strings.capacityWarning.tooltip(scheduled, capacityMinutes)
                  : undefined
              }
            >
              {weekdayLabel(d)}
            </div>
          );
        })}
      </div>
      <div role="row" className="week-allday-row" data-testid="week-allday">
        <div className="week-corner week-allday-label">{strings.weekAgenda.allDay}</div>
        {days.map((d, i) => (
          <AllDayCell
            key={dayDates[i]}
            date={dayDates[i]!}
            isToday={dayDates[i] === today}
            onCreateDateItem={onCreateDateItem}
          >
            {nodes
              // 007.3: 跨天项(task/milestone,无论是否带时刻)在每个覆盖日
              // 的全天条重复渲染;时间网格仍是 time_block 专属。
              .filter((n) => coversDate(n, dayDates[i]!) && isDateLevel(n))
              // Arrival order (004.UAT R4): sort by updatedAt ascending — a
              // chip dragged into this cell has the newest timestamp and lands
              // last, while chips already here stay ahead. Known side effect:
              // ANY edit (e.g. a title rename) also bumps updatedAt and moves
              // the chip to the end of the strip.
              .sort((a, b) => (a.updatedAt ?? "").localeCompare(b.updatedAt ?? ""))
              .map((node) => (
                <AllDayChip
                  key={node.id}
                  node={node}
                  stage={stageOf(node)}
                  cellDate={dayDates[i]!}
                  onSelectNode={onSelectNode}
                />
              ))}
          </AllDayCell>
        ))}
      </div>
      <div role="row" className="week-body">
        <div className="week-gutter">
          {Array.from({ length: AXIS_END_MIN / 60 - AXIS_START_MIN / 60 }, (_, i) => (
            <div key={i} className="week-gutter-label" style={{ top: i * 60 * PX_PER_MIN }}>
              {String(AXIS_START_MIN / 60 + i).padStart(2, "0")}:00
            </div>
          ))}
        </div>
        {days.map((d, i) => {
            const timed = nodes.filter((n) => n.date === dayDates[i] && !isDateLevel(n));
            const layouts = layoutBlocks(timed, prevLayoutsRef.current.get(dayDates[i]!));
            computedLayouts.set(dayDates[i]!, layouts);
            return (
              <WeekDayColumn
                key={dayDates[i]}
                date={dayDates[i]!}
                draft={draft && draft.date === dayDates[i] ? draft : null}
                preview={
                  dropPreview && dropPreview.date === dayDates[i]
                    ? {
                        startMin: dropPreview.startMin,
                        durationMin: dropPreview.durationMin,
                      }
                    : null
                }
                showPlus={hoverPlusDate === dayDates[i]}
                isToday={dayDates[i] === today}
                onBackgroundPointerDown={handleBackgroundPointerDown}
                onColumnPointerMove={handleColumnPointerMove}
              >
                {timed.map((block) => (
                  <WeekBlock
                    key={block.id}
                    node={block}
                    stage={stageOf(block)}
                    layout={layouts.get(block.id)!}
                    altRef={altRef}
                    activeTimer={activeTimer}
                    now={now}
                    onSelectNode={onSelectNode}
                  />
                ))}
              </WeekDayColumn>
            );
          })}
      </div>
      </div>
    </div>
  );
}

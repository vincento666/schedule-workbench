"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { motion, useReducedMotion } from "motion/react";
import { Fragment, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { statusGlyph, type FixtureNode } from "../fixtures";
import type { AnchorRect } from "./popover";
import { formatDayZh, strings } from "../lib/strings";

export interface ProjectView {
  id: string;
  title: string;
  colorToken: string;
}

export interface StageView {
  id: string;
  title: string;
  colorToken: string;
}

export interface CreateCellRequest {
  /** Fixed for matrix cells; omitted when creating from calendar views. */
  projectId?: string;
  date: string;
  anchor: AnchorRect;
  /** Week-agenda create: prefilled time range, kind locked to time_block. */
  startsAt?: string;
  endsAt?: string;
  lockKind?: "time_block";
  /** Inbox quick-add: create without a date (lives in the inbox rail). */
  undated?: boolean;
}

export interface DropTarget {
  projectId: string;
  date: string;
  index: number;
}

function isWeekend(iso: string): boolean {
  const weekday = new Date(`${iso}T00:00:00Z`).getUTCDay();
  return weekday === 0 || weekday === 6;
}

function nodesFor(nodes: FixtureNode[], projectId: string, date: string): FixtureNode[] {
  return nodes.filter((n) => n.projectId === projectId && n.date === date);
}

export interface KeyboardGrab {
  nodeId: string;
  targetProjectId: string;
  targetDate: string;
}

function nodeAccessibleName(node: FixtureNode, stage?: StageView | null): string {
  return `${node.title}, ${stage ? stage.title : strings.inspector.kindNames[node.kind]}, ${strings.inspector.statusNames[node.status]}`;
}

function NodeBody({ node, stage }: { node: FixtureNode; stage?: StageView | null }) {
  return (
    <>
      <span className="node-status" aria-hidden="true">
        {statusGlyph[node.status]}
      </span>
      {stage ? <span className="node-stage-label">{stage.title}</span> : null}
      <span className="node-title">{node.title}</span>
    </>
  );
}

interface CellContext {
  projectId: string;
  date: string;
  nodes: FixtureNode[];
}

const arrowDelta: Record<string, [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

export function ScheduleMatrix({
  projects,
  days,
  today,
  nodes,
  stages,
  activeId,
  grab,
  onNodeKeyDown,
  onCellCreate,
  onDeleteNode,
  onSelectNode,
  onEditTitle,
  onRenameProject,
  onDeleteProject,
  onCancelGrab,
  selectedNodeId,
  dropTarget,
}: {
  projects: ProjectView[];
  days: string[];
  today: string;
  nodes: FixtureNode[];
  stages: StageView[];
  activeId: string | null;
  grab: KeyboardGrab | null;
  onNodeKeyDown: (node: FixtureNode, event: KeyboardEvent<HTMLDivElement>) => void;
  onCellCreate: (request: CreateCellRequest) => void;
  onDeleteNode: (nodeId: string) => void;
  onSelectNode: (nodeId: string) => void;
  onEditTitle: (nodeId: string, title: string) => void;
  onRenameProject: (projectId: string, title: string) => void;
  onDeleteProject: (projectId: string) => void;
  onCancelGrab: () => void;
  selectedNodeId: string | null;
  dropTarget: DropTarget | null;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Roving tabindex: exactly one gridcell is the grid's tab stop. It starts on
  // the first cell that contains a node. When the stored focus points at a
  // project/day that no longer exists (e.g. first project just created), fall
  // back to the first cell so the grid always keeps a tab stop.
  const [focusedCell, setFocusedCell] = useState(() => ({
    projectId: nodes[0]?.projectId ?? projects[0]?.id ?? "",
    date: nodes[0]?.date ?? days[0] ?? "",
  }));
  const focusIsValid =
    projects.some((p) => p.id === focusedCell.projectId) &&
    days.includes(focusedCell.date);
  const effectiveFocus = focusIsValid
    ? focusedCell
    : { projectId: projects[0]?.id ?? "", date: days[0] ?? "" };

  function focusCell(projectId: string, date: string) {
    setFocusedCell({ projectId, date });
    containerRef.current
      ?.querySelector<HTMLElement>(
        `[data-project-id="${projectId}"] [role="gridcell"][data-date="${date}"]`,
      )
      ?.focus();
  }

  function handleCellKeyDown(cell: CellContext, event: KeyboardEvent<HTMLDivElement>) {
    // Grab mode: arrows/Space/Escape act on the grabbed node, not on focus.
    if (grab) {
      const node = nodes.find((n) => n.id === grab.nodeId);
      if (!node) return;
      if (event.key === " ") focusCell(grab.targetProjectId, grab.targetDate);
      onNodeKeyDown(node, event);
      return;
    }
    if (event.key === " ") {
      event.preventDefault();
      const node = cell.nodes[0];
      if (node) onNodeKeyDown(node, event); // Space grabs the node in the focused cell
      return;
    }
    const delta = arrowDelta[event.key];
    if (!delta) return;
    event.preventDefault();
    const project =
      projects[projects.findIndex((p) => p.id === cell.projectId) + delta[0]];
    const date = days[days.indexOf(cell.date) + delta[1]];
    if (!project || !date) return; // clamp at grid edges
    focusCell(project.id, date);
  }

  return (
    <div role="grid" aria-label={strings.matrix.regionLabel} className="matrix" ref={containerRef}>
      <div role="row" className="matrix-row matrix-header-row">
        <div role="columnheader" aria-label={strings.matrix.projectColumn} className="matrix-corner" />
        {days.map((day) => (
          <div
            role="columnheader"
            key={day}
            data-date={day}
            className={[
              "matrix-day",
              day === today ? "matrix-day-today" : "",
              isWeekend(day) ? "matrix-day-weekend" : "",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            <time dateTime={day}>{formatDayZh(day)}</time>
          </div>
        ))}
      </div>
      {projects.map((project) => {
        const rowHasNodes = nodes.some((n) => n.projectId === project.id);
        return (
        <div role="row" key={project.id} className="matrix-row" data-project-id={project.id}>
          <ProjectRowHeader
            project={project}
            onRename={(title) => onRenameProject(project.id, title)}
            onDelete={() => onDeleteProject(project.id)}
          />
          {days.map((day, dayIndex) => (
            <Cell
              key={day}
              projectId={project.id}
              date={day}
              isToday={day === today}
              isWeekend={isWeekend(day)}
              showCreateHint={!rowHasNodes && dayIndex === 0}
              nodes={nodesFor(nodes, project.id, day)}
              stages={stages}
              activeId={activeId}
              grab={grab}
              focused={
                effectiveFocus.projectId === project.id && effectiveFocus.date === day
              }
              onFocusCell={() => setFocusedCell({ projectId: project.id, date: day })}
              onCellKeyDown={handleCellKeyDown}
              onNodeKeyDown={onNodeKeyDown}
              onCellCreate={onCellCreate}
              onDeleteNode={onDeleteNode}
              onSelectNode={onSelectNode}
              onEditTitle={onEditTitle}
              onCancelGrab={onCancelGrab}
              selectedNodeId={selectedNodeId}
              dropIndex={
                dropTarget?.projectId === project.id && dropTarget?.date === day
                  ? dropTarget.index
                  : null
              }
            />
          ))}
        </div>
        );
      })}
    </div>
  );
}

/** Project row header: hover reveals inline rename and delete entries (004.8). */
function ProjectRowHeader({
  project,
  onRename,
  onDelete,
}: {
  project: ProjectView;
  onRename: (title: string) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);

  function commit(value: string) {
    const trimmed = value.trim();
    if (trimmed && trimmed !== project.title) onRename(trimmed);
    setEditing(false);
  }

  // Inline-confirm lifecycle (same pattern as the node chip delete): Escape
  // or a pointer down outside the confirm button cancels the pending delete.
  useEffect(() => {
    if (!confirming) return;
    function onDocPointerDown(event: PointerEvent) {
      if (
        deleteButtonRef.current &&
        !deleteButtonRef.current.contains(event.target as Node)
      ) {
        setConfirming(false);
      }
    }
    function onDocKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        setConfirming(false);
      }
    }
    document.addEventListener("pointerdown", onDocPointerDown, true);
    document.addEventListener("keydown", onDocKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onDocPointerDown, true);
      document.removeEventListener("keydown", onDocKeyDown, true);
    };
  }, [confirming]);

  return (
    <div
      role="rowheader"
      className="matrix-project"
      style={{ borderLeftColor: `var(--project-${project.colorToken})` }}
    >
      {editing ? (
        <input
          className="project-rename-input"
          defaultValue={project.title}
          autoFocus
          aria-label={strings.project.titleField}
          onFocus={(e) => e.target.select()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") commit(e.currentTarget.value);
            if (e.key === "Escape") setEditing(false);
          }}
          onBlur={(e) => commit(e.currentTarget.value)}
        />
      ) : (
        <>
          <span className="project-title">{project.title}</span>
          <button
            type="button"
            className="project-action project-rename"
            aria-label={`${strings.project.renameLabel} ${project.title}`}
            tabIndex={-1}
            onClick={() => setEditing(true)}
          />
          {confirming ? (
            <button
              ref={deleteButtonRef}
              type="button"
              className="project-action project-delete-confirm"
              aria-label={`${strings.project.confirmDeleteLabel} ${project.title}`}
              tabIndex={-1}
              onClick={onDelete}
            />
          ) : (
            <button
              type="button"
              className="project-action project-delete"
              aria-label={`${strings.project.deleteLabel} ${project.title}`}
              tabIndex={-1}
              onClick={() => setConfirming(true)}
            />
          )}
        </>
      )}
    </div>
  );
}

function Cell({
  projectId,
  date,
  isToday,
  isWeekend: weekend,
  showCreateHint,
  nodes,
  stages,
  activeId,
  grab,
  focused,
  onFocusCell,
  onCellKeyDown,
  onNodeKeyDown,
  onCellCreate,
  onDeleteNode,
  onSelectNode,
  onEditTitle,
  onCancelGrab,
  selectedNodeId,
  dropIndex,
}: {
  projectId: string;
  date: string;
  isToday: boolean;
  isWeekend: boolean;
  showCreateHint: boolean;
  nodes: FixtureNode[];
  stages: StageView[];
  activeId: string | null;
  grab: KeyboardGrab | null;
  focused: boolean;
  onFocusCell: () => void;
  onCellKeyDown: (cell: CellContext, event: KeyboardEvent<HTMLDivElement>) => void;
  onNodeKeyDown: (node: FixtureNode, event: KeyboardEvent<HTMLDivElement>) => void;
  onCellCreate: (request: CreateCellRequest) => void;
  onDeleteNode: (nodeId: string) => void;
  onSelectNode: (nodeId: string) => void;
  onEditTitle: (nodeId: string, title: string) => void;
  onCancelGrab: () => void;
  selectedNodeId: string | null;
  dropIndex: number | null;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `${projectId}:${date}` });
  const elementRef = useRef<HTMLDivElement | null>(null);
  const isKeyboardTarget =
    grab?.targetProjectId === projectId && grab?.targetDate === date;
  const className = [
    "matrix-cell",
    isToday ? "cell-today" : "",
    weekend ? "cell-weekend" : "",
    isOver ? "cell-over" : "",
    isKeyboardTarget ? "cell-keyboard-target" : "",
  ]
    .filter(Boolean)
    .join(" ");

  function fireCreate() {
    const el = elementRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    onCellCreate({
      projectId,
      date,
      anchor: { top: rect.top, left: rect.left, right: rect.right, bottom: rect.bottom },
    });
  }

  return (
    <div
      ref={(el) => {
        elementRef.current = el;
        setNodeRef(el);
      }}
      role="gridcell"
      data-date={date}
      className={className}
      tabIndex={focused ? 0 : -1}
      onFocus={() => {
        onFocusCell();
        // Inspector follows focus: a cell with a node selects its first node.
        const first = nodes[0];
        if (first) onSelectNode(first.id);
      }}
      onClick={(e) => {
        // A pointer click takes over from keyboard grab mode.
        if (grab) onCancelGrab();
        // Only clicks on the cell's own surface (padding, hint, "+") create;
        // clicks on a chip select it instead.
        if (e.target === e.currentTarget) fireCreate();
      }}
      onDoubleClick={(e) => {
        if (grab) onCancelGrab();
        if (e.target === e.currentTarget) fireCreate();
      }}
      onKeyDown={(e) => {
        if (!grab && e.key === "Enter") {
          e.preventDefault();
          fireCreate();
          return;
        }
        onCellKeyDown({ projectId, date, nodes }, e);
      }}
    >
      {nodes.length === 0 && showCreateHint ? (
        <span className="cell-create-hint">{strings.matrix.createHint}</span>
      ) : null}
      {nodes.map((node, index) => (
        <Fragment key={node.id}>
          {dropIndex === index ? (
            <div data-testid="drop-placeholder" className="drop-placeholder" />
          ) : null}
          <MatrixNode
            node={node}
            stage={node.stageId ? (stages.find((s) => s.id === node.stageId) ?? null) : null}
            active={node.id === activeId}
            grabbed={grab?.nodeId === node.id}
            selected={node.id === selectedNodeId}
            onNodeKeyDown={onNodeKeyDown}
            onDeleteNode={onDeleteNode}
            onSelectNode={onSelectNode}
            onEditTitle={onEditTitle}
          />
        </Fragment>
      ))}
      {dropIndex !== null && dropIndex >= nodes.length ? (
        <div data-testid="drop-placeholder" className="drop-placeholder" />
      ) : null}
      {nodes.length === 0 && showCreateHint ? null : (
        <span className="cell-plus" aria-hidden="true">
          +
        </span>
      )}
    </div>
  );
}

function MatrixNode({
  node,
  stage,
  active,
  grabbed,
  selected,
  onNodeKeyDown,
  onDeleteNode,
  onSelectNode,
  onEditTitle,
}: {
  node: FixtureNode;
  stage: StageView | null;
  active: boolean;
  grabbed: boolean;
  selected: boolean;
  onNodeKeyDown: (node: FixtureNode, event: KeyboardEvent<HTMLDivElement>) => void;
  onDeleteNode: (nodeId: string) => void;
  onSelectNode: (nodeId: string) => void;
  onEditTitle: (nodeId: string, title: string) => void;
}) {
  const reduce = useReducedMotion();
  const { attributes, listeners, setNodeRef } = useDraggable({ id: node.id });
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState(false);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);

  function commitTitle(value: string) {
    const trimmed = value.trim();
    if (trimmed && trimmed !== node.title) onEditTitle(node.id, trimmed);
    setEditing(false);
  }

  // Inline-confirm lifecycle: Escape or a pointer down outside the confirm
  // button cancels the pending delete.
  useEffect(() => {
    if (!confirming) return;
    function onDocPointerDown(event: PointerEvent) {
      if (
        deleteButtonRef.current &&
        !deleteButtonRef.current.contains(event.target as Node)
      ) {
        setConfirming(false);
      }
    }
    function onDocKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.stopPropagation();
        setConfirming(false);
      }
    }
    document.addEventListener("pointerdown", onDocPointerDown, true);
    document.addEventListener("keydown", onDocKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onDocPointerDown, true);
      document.removeEventListener("keydown", onDocKeyDown, true);
    };
  }, [confirming]);

  const className = [
    "node",
    `node-${node.kind}`,
    `node-${node.status}`,
    stage ? "node-staged" : "",
    active ? "node-dimmed" : "",
    grabbed ? "node-keyboard-grab" : "",
    selected ? "node-selected" : "",
    confirming ? "node-confirming" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const stageStyle = stage
    ? { background: `var(--stage-chip-${stage.colorToken})` }
    : undefined;

  if (editing) {
    return (
      <div data-testid="schedule-node" className={className}>
        <input
          className="node-edit-input"
          defaultValue={node.title}
          autoFocus
          aria-label={strings.matrix.editTitleLabel(node.title)}
          onFocus={(e) => e.target.select()}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === "Enter") commitTitle(e.currentTarget.value);
            if (e.key === "Escape") setEditing(false);
          }}
          onBlur={(e) => commitTitle(e.currentTarget.value)}
        />
      </div>
    );
  }

  return (
    <motion.div
      ref={setNodeRef}
      layoutId={node.id}
      data-testid="schedule-node"
      className={className}
      transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.4 }}
      onKeyDown={(e) => onNodeKeyDown(node, e)}
      onClick={() => onSelectNode(node.id)}
      onDoubleClick={() => setEditing(true)}
      {...listeners}
      {...attributes}
      style={stageStyle}
      // The gridcell owns the roving tab stop; the node is operated via its cell.
      tabIndex={-1}
      aria-label={nodeAccessibleName(node, stage)}
      title={node.title}
    >
      {confirming ? (
        <button
          ref={deleteButtonRef}
          type="button"
          className="node-delete node-delete-confirm"
          aria-label={strings.matrix.confirmDeleteLabel(node.title)}
          tabIndex={-1}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => onDeleteNode(node.id)}
        >
          ✓
        </button>
      ) : (
        <button
          type="button"
          className="node-delete"
          aria-label={strings.matrix.deleteLabel(node.title)}
          tabIndex={-1}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setConfirming(true)}
        >
          ×
        </button>
      )}
      <NodeBody node={node} stage={stage} />
    </motion.div>
  );
}

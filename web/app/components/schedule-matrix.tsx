"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { motion, useReducedMotion } from "motion/react";
import { type KeyboardEvent } from "react";
import {
  fixtureDays,
  fixtureProjects,
  kindLabel,
  statusGlyph,
  statusLabel,
  type FixtureNode,
} from "../fixtures";

function formatDay(iso: string): string {
  const day = new Date(`${iso}T00:00:00Z`);
  return `${day.getUTCMonth() + 1}/${day.getUTCDate()}`;
}

function nodesFor(nodes: FixtureNode[], projectId: string, date: string): FixtureNode[] {
  return nodes.filter((n) => n.projectId === projectId && n.date === date);
}

export interface KeyboardGrab {
  nodeId: string;
  targetProjectId: string;
  targetDate: string;
}

function nodeAccessibleName(node: FixtureNode): string {
  return `${node.title}, ${kindLabel[node.kind]}, ${statusLabel[node.status]}`;
}

function NodeBody({ node }: { node: FixtureNode }) {
  return (
    <>
      <span className="node-status" aria-hidden="true">
        {statusGlyph[node.status]}
      </span>
      <span className="node-title">{node.title}</span>
    </>
  );
}

export function ScheduleMatrix({
  nodes,
  activeId,
  grab,
  onNodeKeyDown,
}: {
  nodes: FixtureNode[];
  activeId: string | null;
  grab: KeyboardGrab | null;
  onNodeKeyDown: (node: FixtureNode, event: KeyboardEvent<HTMLDivElement>) => void;
}) {
  return (
    <div role="grid" aria-label="Schedule matrix" className="matrix">
      <div role="row" className="matrix-row matrix-header-row">
        <div role="columnheader" aria-label="Project" className="matrix-corner" />
        {fixtureDays.map((day) => (
          <div role="columnheader" key={day} data-date={day} className="matrix-day">
            <time dateTime={day}>{formatDay(day)}</time>
          </div>
        ))}
      </div>
      {fixtureProjects.map((project) => (
        <div role="row" key={project.id} className="matrix-row" data-project-id={project.id}>
          <div role="rowheader" className="matrix-project">
            {project.title}
          </div>
          {fixtureDays.map((day) => (
            <Cell
              key={day}
              projectId={project.id}
              date={day}
              nodes={nodesFor(nodes, project.id, day)}
              activeId={activeId}
              grab={grab}
              onNodeKeyDown={onNodeKeyDown}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function Cell({
  projectId,
  date,
  nodes,
  activeId,
  grab,
  onNodeKeyDown,
}: {
  projectId: string;
  date: string;
  nodes: FixtureNode[];
  activeId: string | null;
  grab: KeyboardGrab | null;
  onNodeKeyDown: (node: FixtureNode, event: KeyboardEvent<HTMLDivElement>) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: `${projectId}:${date}` });
  const isKeyboardTarget =
    grab?.targetProjectId === projectId && grab?.targetDate === date;
  const className = [
    "matrix-cell",
    isOver ? "cell-over" : "",
    isKeyboardTarget ? "cell-keyboard-target" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <div ref={setNodeRef} role="gridcell" data-date={date} className={className}>
      {nodes.map((node) => (
        <MatrixNode
          key={node.id}
          node={node}
          active={node.id === activeId}
          grabbed={grab?.nodeId === node.id}
          onNodeKeyDown={onNodeKeyDown}
        />
      ))}
    </div>
  );
}

function MatrixNode({
  node,
  active,
  grabbed,
  onNodeKeyDown,
}: {
  node: FixtureNode;
  active: boolean;
  grabbed: boolean;
  onNodeKeyDown: (node: FixtureNode, event: KeyboardEvent<HTMLDivElement>) => void;
}) {
  const reduce = useReducedMotion();
  const { attributes, listeners, setNodeRef } = useDraggable({ id: node.id });
  const className = [
    "node",
    `node-${node.kind}`,
    `node-${node.status}`,
    active ? "node-dimmed" : "",
    grabbed ? "node-keyboard-grab" : "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <motion.div
      ref={setNodeRef}
      layoutId={node.id}
      data-testid="schedule-node"
      className={className}
      transition={reduce ? { duration: 0 } : { type: "spring", bounce: 0, duration: 0.4 }}
      onKeyDown={(e) => onNodeKeyDown(node, e)}
      {...listeners}
      {...attributes}
      aria-label={nodeAccessibleName(node)}
      title={node.title}
    >
      <NodeBody node={node} />
    </motion.div>
  );
}

"use client";

import {
  DndContext,
  DragOverlay,
  PointerSensor,
  rectIntersection,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragCancelEvent,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Inspector } from "../components/inspector";
import { ScheduleMatrix, type KeyboardGrab } from "../components/schedule-matrix";
import { ThemeToggle } from "../components/theme-toggle";
import type { MoveItemInput, ScheduleAdapter } from "../actions";
import {
  fixtureDays,
  fixtureNodes,
  fixtureProjects,
  kindLabel,
  statusGlyph,
  statusLabel,
  type FixtureNode,
} from "../fixtures";

export function PrototypeWorkspace() {
  const [nodes, setNodes] = useState<FixtureNode[]>(fixtureNodes);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [movedNodeId, setMovedNodeId] = useState<string | null>(null);
  const [grab, setGrab] = useState<KeyboardGrab | null>(null);

  const nodesRef = useRef(nodes);
  nodesRef.current = nodes;

  const adapter: ScheduleAdapter = useMemo(
    () => ({
      moveItem({ itemId, targetProjectId, targetDate }: MoveItemInput) {
        const exists = nodesRef.current.some((n) => n.id === itemId);
        if (!exists) return { ok: false, reason: "not_found" };
        setNodes((prev) =>
          prev.map((n) =>
            n.id === itemId ? { ...n, projectId: targetProjectId, date: targetDate } : n,
          ),
        );
        return { ok: true };
      },
    }),
    [],
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const collisionDetection: CollisionDetection = (args) => {
    const candidates = rectIntersection(args);
    const view = document
      .querySelector('[role="grid"][aria-label="Schedule matrix"]')
      ?.getBoundingClientRect();
    if (!view) return candidates;
    return candidates.filter(({ id }) => {
      const rect = args.droppableRects.get(id);
      if (!rect) return false;
      return (
        rect.left < view.right &&
        rect.right > view.left &&
        rect.top < view.bottom &&
        rect.bottom > view.top
      );
    });
  };

  const activeNode = activeId ? (nodes.find((n) => n.id === activeId) ?? null) : null;
  const movedNode = movedNodeId ? (nodes.find((n) => n.id === movedNodeId) ?? null) : null;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;
    const [targetProjectId, targetDate] = String(over.id).split(":");
    if (!targetProjectId || !targetDate) return;
    const result = adapter.moveItem({
      itemId: String(active.id),
      targetProjectId,
      targetDate,
    });
    if (result.ok) setMovedNodeId(String(active.id));
  }

  function handleDragCancel(_: DragCancelEvent) {
    setActiveId(null);
  }

  function handleNodeKeyDown(node: FixtureNode, event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === " ") {
      event.preventDefault();
      if (grab && grab.nodeId === node.id) {
        const result = adapter.moveItem({
          itemId: grab.nodeId,
          targetProjectId: grab.targetProjectId,
          targetDate: grab.targetDate,
        });
        if (result.ok) setMovedNodeId(grab.nodeId);
        setGrab(null);
      } else if (!grab) {
        setGrab({ nodeId: node.id, targetProjectId: node.projectId, targetDate: node.date });
      }
      return;
    }
    if (!grab || grab.nodeId !== node.id) return;
    const projIdx = fixtureProjects.findIndex((p) => p.id === grab.targetProjectId);
    const dayIdx = fixtureDays.indexOf(grab.targetDate);
    switch (event.key) {
      case "ArrowUp": {
        event.preventDefault();
        const next = fixtureProjects[projIdx - 1];
        if (next) setGrab({ ...grab, targetProjectId: next.id });
        break;
      }
      case "ArrowDown": {
        event.preventDefault();
        const next = fixtureProjects[projIdx + 1];
        if (next) setGrab({ ...grab, targetProjectId: next.id });
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        const next = fixtureDays[dayIdx - 1];
        if (next) setGrab({ ...grab, targetDate: next });
        break;
      }
      case "ArrowRight": {
        event.preventDefault();
        const next = fixtureDays[dayIdx + 1];
        if (next) setGrab({ ...grab, targetDate: next });
        break;
      }
      case "Escape": {
        event.preventDefault();
        setGrab(null);
        break;
      }
    }
  }

  return (
    <DndContext
      id="prototype-dnd"
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <main className="prototype">
        <header className="toolbar">
          <ThemeToggle />
        </header>
        <ScheduleMatrix
          nodes={nodes}
          activeId={activeId}
          grab={grab}
          onNodeKeyDown={handleNodeKeyDown}
        />
        <Inspector node={movedNode} />
      </main>
      <DragOverlay dropAnimation={null}>
        {activeNode ? <DragOverlayNode node={activeNode} /> : null}
      </DragOverlay>
    </DndContext>
  );
}

function DragOverlayNode({ node }: { node: FixtureNode }) {
  return (
    <div
      data-testid="schedule-node"
      className={`node node-${node.kind} node-${node.status} node-dragging`}
      aria-label={`${node.title}, ${kindLabel[node.kind]}, ${statusLabel[node.status]}`}
    >
      <span className="node-status" aria-hidden="true">
        {statusGlyph[node.status]}
      </span>
      <span className="node-title">{node.title}</span>
    </div>
  );
}

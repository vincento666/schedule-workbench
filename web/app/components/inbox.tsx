"use client";

import { useDraggable, useDroppable } from "@dnd-kit/core";
import { statusGlyph, type FixtureNode } from "../fixtures";
import { strings } from "../lib/strings";
import type { AnchorRect } from "./popover";

function InboxChip({
  node,
  stage,
  onSelectNode,
}: {
  node: FixtureNode;
  stage: InboxStageView | null;
  onSelectNode: (nodeId: string) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: node.id,
  });
  return (
    <div
      ref={setNodeRef}
      data-testid="schedule-node"
      data-node-id={node.id}
      className={[
        "node",
        "inbox-node",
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

export interface InboxProjectView {
  id: string;
  title: string;
  colorToken: string;
}

export interface InboxStageView {
  id: string;
  title: string;
  colorToken: string;
}

export function InboxRail({
  nodes,
  projects,
  stages,
  collapsed,
  onToggleCollapsed,
  onQuickAdd,
  onSelectNode,
}: {
  nodes: FixtureNode[];
  projects: InboxProjectView[];
  stages: InboxStageView[];
  collapsed: boolean;
  onToggleCollapsed: () => void;
  onQuickAdd: (anchor: AnchorRect) => void;
  onSelectNode: (nodeId: string) => void;
}) {
  const undated = nodes.filter((n) => !n.date);
  const { setNodeRef, isOver } = useDroppable({ id: "inbox" });

  if (collapsed) {
    return (
      <aside
        aria-label={strings.inbox.title}
        className="inbox-rail inbox-rail-collapsed"
        data-testid="inbox"
      >
        <button
          type="button"
          className="inspector-toggle"
          aria-label={strings.inbox.expand}
          aria-expanded="false"
          onClick={onToggleCollapsed}
        >
          »
        </button>
      </aside>
    );
  }

  return (
    <aside
      ref={setNodeRef}
      aria-label={strings.inbox.title}
      className={`inbox-rail${isOver ? " inbox-rail-over" : ""}`}
      data-testid="inbox"
    >
      <div className="inbox-header">
        <h2 className="inbox-title">
          {strings.inbox.title} ({undated.length})
        </h2>
        <button
          type="button"
          className="inspector-toggle"
          aria-label={strings.inbox.collapse}
          aria-expanded="true"
          onClick={onToggleCollapsed}
        >
          «
        </button>
      </div>
      <div className="inbox-groups">
        {projects.map((project) => {
          const group = undated.filter((n) => n.projectId === project.id);
          if (group.length === 0) return null;
          return (
            <section
              key={project.id}
              data-testid={`inbox-group-${project.id}`}
              className="inbox-group"
            >
              <h3 className="inbox-group-title">
                <span
                  className="stage-dot"
                  style={{ background: `var(--project-${project.colorToken})` }}
                  aria-hidden="true"
                />
                {project.title}
              </h3>
              {group.map((node) => (
                <InboxChip
                  key={node.id}
                  node={node}
                  stage={
                    node.stageId
                      ? (stages.find((s) => s.id === node.stageId) ?? null)
                      : null
                  }
                  onSelectNode={onSelectNode}
                />
              ))}
            </section>
          );
        })}
      </div>
      <button
        type="button"
        className="inbox-quick-add"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          onQuickAdd({
            top: rect.top,
            left: rect.left,
            right: rect.right,
            bottom: rect.bottom,
          });
        }}
      >
        + {strings.inbox.quickAdd}
      </button>
    </aside>
  );
}

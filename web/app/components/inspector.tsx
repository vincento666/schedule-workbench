import type { FixtureNode } from "../fixtures";

export function Inspector({
  node,
  projects,
  notice,
  collapsed,
  onToggleCollapsed,
}: {
  node: FixtureNode | null;
  projects: { id: string; title: string }[];
  notice: string | null;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}) {
  const project = node ? projects.find((p) => p.id === node.projectId) : undefined;

  if (collapsed) {
    return (
      <aside aria-label="Inspector" className="inspector inspector-rail" data-testid="inspector">
        <button
          type="button"
          className="inspector-toggle"
          aria-label="Expand inspector"
          aria-expanded="false"
          onClick={onToggleCollapsed}
        >
          «
        </button>
      </aside>
    );
  }

  return (
    <aside aria-label="Inspector" className="inspector" data-testid="inspector">
      <div className="inspector-header">
        <h2 className="inspector-title">Inspector</h2>
        <button
          type="button"
          className="inspector-toggle"
          aria-label="Collapse inspector"
          aria-expanded="true"
          onClick={onToggleCollapsed}
        >
          »
        </button>
      </div>
      {notice ? (
        <p role="status" className="inspector-notice">
          {notice}
        </p>
      ) : null}
      {node ? (
        <dl className="inspector-detail">
          <dt>Title</dt>
          <dd>{node.title}</dd>
          <dt>Project</dt>
          <dd>{project?.title ?? node.projectId}</dd>
          <dt>Date</dt>
          <dd>{node.date}</dd>
          <dt>Status</dt>
          <dd>{node.status}</dd>
        </dl>
      ) : (
        <p className="inspector-empty">Drag a node to move it; its new location shows here.</p>
      )}
    </aside>
  );
}

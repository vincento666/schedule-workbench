import type { FixtureNode } from "../fixtures";

export function Inspector({
  node,
  projects,
  notice,
}: {
  node: FixtureNode | null;
  projects: { id: string; title: string }[];
  notice: string | null;
}) {
  const project = node ? projects.find((p) => p.id === node.projectId) : undefined;
  return (
    <aside aria-label="Inspector" className="inspector" data-testid="inspector">
      <h2 className="inspector-title">Inspector</h2>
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

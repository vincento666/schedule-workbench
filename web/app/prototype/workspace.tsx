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
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { Project, ScheduleItem } from "@schedule-workbench/core";
import { createHttpScheduleAdapter } from "../adapters/http-adapter";
import { Inspector } from "../components/inspector";
import { NewNodePopover, type NodeKind } from "../components/new-node-popover";
import { NewProjectPopover } from "../components/new-project-popover";
import { Popover, type AnchorRect } from "../components/popover";
import {
  ScheduleMatrix,
  type CreateCellRequest,
  type KeyboardGrab,
  type ProjectView,
} from "../components/schedule-matrix";
import { ThemeToggle } from "../components/theme-toggle";
import type { MoveItemResult, WorkspaceState } from "../actions";
import { kindLabel, statusGlyph, statusLabel, type FixtureNode } from "../fixtures";

function generateDays(start: string, end: string): string[] {
  const days: string[] = [];
  const current = new Date(`${start}T00:00:00Z`);
  const last = new Date(`${end}T00:00:00Z`);
  while (current.getTime() <= last.getTime()) {
    days.push(current.toISOString().slice(0, 10));
    current.setUTCDate(current.getUTCDate() + 1);
  }
  return days;
}

function itemToNode(item: ScheduleItem): FixtureNode {
  return {
    id: item.id,
    projectId: item.projectId ?? "",
    title: item.title,
    kind: item.kind,
    status: item.status,
    date: item.plainDate ?? "",
  };
}

type UndoEntry =
  | { type: "move"; itemId: string; from: { projectId: string; date: string } }
  | { type: "create"; itemId: string }
  | { type: "delete"; node: FixtureNode };

const UNDO_LIMIT = 10;

export function PrototypeWorkspace() {
  const [state, setState] = useState<WorkspaceState | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Nodes are kept in client state so pointer/keyboard moves update the UI
  // immediately; every mutation also persists through the mutation API.
  const [nodes, setNodes] = useState<FixtureNode[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [grab, setGrab] = useState<KeyboardGrab | null>(null);
  const [newProjectAnchor, setNewProjectAnchor] = useState<AnchorRect | null>(null);
  const [createRequest, setCreateRequest] = useState<CreateCellRequest | null>(null);
  const [undoStack, setUndoStack] = useState<UndoEntry[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [importAnchor, setImportAnchor] = useState<AnchorRect | null>(null);
  const [importPayload, setImportPayload] = useState<unknown | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const adapter = useMemo(() => createHttpScheduleAdapter(), []);

  const undoRef = useRef(undoStack);
  undoRef.current = undoStack;

  function pushUndo(entry: UndoEntry) {
    setUndoStack((prev) => [...prev.slice(-(UNDO_LIMIT - 1)), entry]);
  }

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(null), 2500);
  }

  async function loadState() {
    const snapshot = await adapter.loadState();
    setState(snapshot);
    setProjects(snapshot.projects);
    setNodes(snapshot.items.map(itemToNode));
  }

  useEffect(() => {
    let cancelled = false;
    loadState()
      .then(() => {
        if (!cancelled) setLoading(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "failed to load workspace");
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const nodesRef = useRef(nodes);
  nodesRef.current = nodes;

  function applyMove(
    itemId: string,
    targetProjectId: string,
    targetDate: string,
    recordUndo: boolean,
  ): MoveItemResult {
    const node = nodesRef.current.find((n) => n.id === itemId);
    if (!node) return { ok: false, reason: "not_found" };
    // Optimistic local update; the node moves to the end of the array so cells
    // render nodes in arrival order. The adapter persists; failure reverts.
    const before = nodesRef.current;
    setNodes((prev) => [
      ...prev.filter((n) => n.id !== itemId),
      { ...node, projectId: targetProjectId, date: targetDate },
    ]);
    void adapter
      .moveItem({ itemId, targetProjectId, targetDate })
      .then((result) => {
        if (!result.ok) {
          setNodes(before);
        }
      });
    if (recordUndo) {
      pushUndo({ type: "move", itemId, from: { projectId: node.projectId, date: node.date } });
    }
    return { ok: true };
  }

  async function undo() {
    const entry = undoRef.current[undoRef.current.length - 1];
    if (!entry) return;
    setUndoStack((prev) => prev.slice(0, -1));
    if (entry.type === "move") {
      const node = nodesRef.current.find((n) => n.id === entry.itemId);
      if (node) applyMove(entry.itemId, entry.from.projectId, entry.from.date, false);
      showNotice("Undid move");
      return;
    }
    if (entry.type === "create") {
      setNodes((prev) => prev.filter((n) => n.id !== entry.itemId));
      setSelectedNodeId((prev) => (prev === entry.itemId ? null : prev));
      void adapter.deleteNode(entry.itemId);
      showNotice("Undid create");
      return;
    }
    // entry.type === "delete": restore the original record (same id).
    const restored = entry.node;
    setNodes((prev) => [...prev, restored]);
    setSelectedNodeId(restored.id);
    void adapter.createNode({
      id: restored.id,
      projectId: restored.projectId,
      plainDate: restored.date,
      title: restored.title,
      kind: restored.kind,
    });
    showNotice("Undid delete");
  }

  // Global Ctrl/Cmd+Z (ignored while typing in form fields).
  useEffect(() => {
    function onKeyDown(event: globalThis.KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === "z") {
        const target = event.target as HTMLElement | null;
        if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
        event.preventDefault();
        void undo();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const collisionDetection: CollisionDetection = (args) => {
    // A drop only counts when the pointer is inside the matrix's visible
    // viewport. Clipped overflow cells can extend under adjacent panels and
    // must never receive a drop.
    const view = document
      .querySelector('[role="grid"][aria-label="Schedule matrix"]')
      ?.getBoundingClientRect();
    const pointer = args.pointerCoordinates;
    if (!view || !pointer) return rectIntersection(args);
    const inside =
      pointer.x >= view.left &&
      pointer.x <= view.right &&
      pointer.y >= view.top &&
      pointer.y <= view.bottom;
    return inside ? rectIntersection(args) : [];
  };

  const activeNode = activeId ? (nodes.find((n) => n.id === activeId) ?? null) : null;
  const selectedNode = selectedNodeId ? (nodes.find((n) => n.id === selectedNodeId) ?? null) : null;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;
    const [targetProjectId, targetDate] = String(over.id).split(":");
    if (!targetProjectId || !targetDate) return;
    const result = applyMove(String(active.id), targetProjectId, targetDate, true);
    if (result.ok) setSelectedNodeId(String(active.id));
  }

  function handleDragCancel(_: DragCancelEvent) {
    setActiveId(null);
  }

  function handleNodeKeyDown(node: FixtureNode, event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === " ") {
      event.preventDefault();
      if (grab && grab.nodeId === node.id) {
        const result = applyMove(grab.nodeId, grab.targetProjectId, grab.targetDate, true);
        if (result.ok) setSelectedNodeId(grab.nodeId);
        setGrab(null);
      } else if (!grab) {
        setGrab({ nodeId: node.id, targetProjectId: node.projectId, targetDate: node.date });
      }
      return;
    }
    if (!grab || grab.nodeId !== node.id) return;
    if (!state) return;
    const days = generateDays(state.rangeStart, state.rangeEnd);
    const projIdx = projects.findIndex((p) => p.id === grab.targetProjectId);
    const dayIdx = days.indexOf(grab.targetDate);
    switch (event.key) {
      case "ArrowUp": {
        event.preventDefault();
        const next = projects[projIdx - 1];
        if (next) setGrab({ ...grab, targetProjectId: next.id });
        break;
      }
      case "ArrowDown": {
        event.preventDefault();
        const next = projects[projIdx + 1];
        if (next) setGrab({ ...grab, targetProjectId: next.id });
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        const next = days[dayIdx - 1];
        if (next) setGrab({ ...grab, targetDate: next });
        break;
      }
      case "ArrowRight": {
        event.preventDefault();
        const next = days[dayIdx + 1];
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

  if (loading) {
    return (
      <main className="prototype">
        <div className="loading">Loading workspace…</div>
      </main>
    );
  }

  if (error || !state) {
    return (
      <main className="prototype">
        <div className="error">{error ?? "Unable to load workspace"}</div>
      </main>
    );
  }

  const days = generateDays(state.rangeStart, state.rangeEnd);
  const projectViews: ProjectView[] = projects.map((p) => ({
    id: p.id,
    title: p.title,
    colorToken: p.colorToken,
  }));
  const isEmpty = projectViews.length === 0;

  async function createProject(title: string): Promise<string | null> {
    const result = await adapter.createProject({ title });
    if (!result.ok) return result.error;
    setProjects((prev) => [...prev, result.project]);
    return null;
  }

  async function createNode(title: string, kind: NodeKind): Promise<string | null> {
    if (!createRequest) return "No target cell";
    const result = await adapter.createNode({
      projectId: createRequest.projectId,
      plainDate: createRequest.date,
      title,
      kind,
    });
    if (!result.ok) return result.error;
    setNodes((prev) => [...prev, itemToNode(result.item)]);
    setSelectedNodeId(result.item.id);
    pushUndo({ type: "create", itemId: result.item.id });
    return null;
  }

  function deleteNode(nodeId: string): void {
    // Optimistic removal; restore on failure. Full node kept for undo-delete.
    const node = nodesRef.current.find((n) => n.id === nodeId);
    if (!node) return;
    const before = nodesRef.current;
    setNodes((prev) => prev.filter((n) => n.id !== nodeId));
    setSelectedNodeId((prev) => (prev === nodeId ? null : prev));
    pushUndo({ type: "delete", node });
    void adapter.deleteNode(nodeId).then((ok) => {
      if (!ok) setNodes(before);
    });
  }

  async function handleImportFile(file: File) {
    setImportError(null);
    try {
      const text = await file.text();
      setImportPayload(JSON.parse(text));
    } catch {
      setImportPayload(null);
      setImportError("Invalid workspace file: not valid JSON");
    }
  }

  async function confirmImport() {
    const result = await adapter.importWorkspace(importPayload);
    if (!result.ok) {
      setImportError(result.error);
      return;
    }
    setImportAnchor(null);
    setImportPayload(null);
    setImportError(null);
    setUndoStack([]);
    await loadState();
    showNotice("Workspace imported");
  }

  async function downloadExport() {
    const data = await adapter.exportWorkspace();
    const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `schedule-workbench-${new Date().toISOString().slice(0, 10)}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <DndContext
      id="prototype-dnd"
      sensors={sensors}
      collisionDetection={collisionDetection}
      // Auto-scroll shifts cells under a stationary pointer and makes drops
      // land on the wrong date; disabled until drag-scroll UX is designed.
      autoScroll={false}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <main className="prototype">
        <header className="toolbar">
          <button
            type="button"
            className="toolbar-action"
            aria-label="Undo"
            disabled={undoStack.length === 0}
            onClick={() => void undo()}
          >
            ↩
          </button>
          <button
            type="button"
            className="toolbar-action"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setImportError(null);
              setImportAnchor({
                top: rect.top,
                left: rect.left,
                right: rect.right,
                bottom: rect.bottom,
              });
              fileInputRef.current?.click();
            }}
          >
            Import
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void handleImportFile(file);
            }}
          />
          <button
            type="button"
            className="toolbar-action"
            onClick={() => void downloadExport()}
          >
            Export
          </button>
          <button
            type="button"
            className="toolbar-action"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              setNewProjectAnchor({
                top: rect.top,
                left: rect.left,
                right: rect.right,
                bottom: rect.bottom,
              });
            }}
          >
            New project
          </button>
          <ThemeToggle />
        </header>
        {isEmpty ? (
          <div className="empty-matrix">
            <ScheduleMatrix
              projects={projectViews}
              days={days}
              today={state.today}
              nodes={nodes}
              activeId={activeId}
              grab={grab}
              onNodeKeyDown={handleNodeKeyDown}
              onCellCreate={setCreateRequest}
              onDeleteNode={deleteNode}
              onSelectNode={setSelectedNodeId}
              onCancelGrab={() => setGrab(null)}
              selectedNodeId={selectedNodeId}
            />
            <div className="empty-state-overlay">
              <h2>No projects yet</h2>
              <p>Click “New project” in the toolbar to start scheduling.</p>
            </div>
          </div>
        ) : (
          <ScheduleMatrix
            projects={projectViews}
            days={days}
            today={state.today}
            nodes={nodes}
            activeId={activeId}
            grab={grab}
            onNodeKeyDown={handleNodeKeyDown}
            onCellCreate={setCreateRequest}
            onDeleteNode={deleteNode}
            onSelectNode={setSelectedNodeId}
            onCancelGrab={() => setGrab(null)}
            selectedNodeId={selectedNodeId}
          />
        )}
        <Inspector node={selectedNode} projects={projectViews} notice={notice} />
        {newProjectAnchor ? (
          <NewProjectPopover
            anchor={newProjectAnchor}
            existingTitles={projects.map((p) => p.title)}
            onSubmit={createProject}
            onClose={() => setNewProjectAnchor(null)}
          />
        ) : null}
        {createRequest
          ? (() => {
              const project = projects.find((p) => p.id === createRequest.projectId);
              if (!project) return null;
              return (
                <NewNodePopover
                  anchor={createRequest.anchor}
                  projectTitle={project.title}
                  projectColorToken={project.colorToken}
                  date={createRequest.date}
                  onSubmit={createNode}
                  onClose={() => setCreateRequest(null)}
                />
              );
            })()
          : null}
        {importAnchor && (importPayload !== null || importError) ? (
          <Popover
            anchor={importAnchor}
            label="Import workspace"
            onClose={() => {
              setImportAnchor(null);
              setImportPayload(null);
              setImportError(null);
            }}
          >
            <div className="popover-form">
              <p className="popover-context">
                Import will replace the current workspace. A timestamped backup is created
                automatically before anything is written.
              </p>
              {importError ? (
                <p role="alert" className="popover-error">
                  {importError}
                </p>
              ) : null}
              <div className="popover-actions">
                <button
                  type="button"
                  className="popover-primary"
                  disabled={importPayload === null}
                  onClick={() => void confirmImport()}
                >
                  Import
                </button>
              </div>
            </div>
          </Popover>
        ) : null}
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

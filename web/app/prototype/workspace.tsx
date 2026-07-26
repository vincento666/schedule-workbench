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
  type DragMoveEvent,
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
  type DropTarget,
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
  | { type: "delete"; node: FixtureNode }
  | { type: "edit"; itemId: string; oldTitle: string };

const UNDO_LIMIT = 10;

export function PrototypeWorkspace() {
  const [state, setState] = useState<WorkspaceState | null>(null);
  const [inspectorCollapsed, setInspectorCollapsed] = useState<boolean>(
    () =>
      typeof window !== "undefined" &&
      window.localStorage.getItem("inspector-collapsed") === "1",
  );
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Nodes are kept in client state so pointer/keyboard moves update the UI
  // immediately; every mutation also persists through the mutation API.
  const [nodes, setNodes] = useState<FixtureNode[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [grab, setGrab] = useState<KeyboardGrab | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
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
    insertIndex?: number,
  ): MoveItemResult {
    const node = nodesRef.current.find((n) => n.id === itemId);
    if (!node) return { ok: false, reason: "not_found" };
    // Optimistic local update. Without an index the node appends (arrival
    // order); with an index it splices at that position within the target
    // cell. The adapter persists; failure reverts.
    const before = nodesRef.current;
    const moved = { ...node, projectId: targetProjectId, date: targetDate };
    setNodes((prev) => {
      const without = prev.filter((n) => n.id !== itemId);
      if (insertIndex === undefined) return [...without, moved];
      let seen = 0;
      let position = without.length;
      for (let i = 0; i < without.length; i++) {
        const candidate = without[i]!;
        if (candidate.projectId === targetProjectId && candidate.date === targetDate) {
          if (seen === insertIndex) {
            position = i;
            break;
          }
          seen++;
        }
      }
      const next = [...without];
      next.splice(position, 0, moved);
      return next;
    });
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
    if (entry.type === "edit") {
      setNodes((prev) =>
        prev.map((n) => (n.id === entry.itemId ? { ...n, title: entry.oldTitle } : n)),
      );
      void adapter.updateNode(entry.itemId, { title: entry.oldTitle });
      showNotice("Undid edit");
      return;
    }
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
    // The drop target is the cell that geometrically contains the pointer —
    // not the max-area intersection, which picks the wrong row near borders
    // when cells have different heights. Outside the matrix viewport: no drop.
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
    if (!inside) return [];
    const match = args.droppableContainers.find((container) => {
      const rect = container.rect.current;
      return (
        rect !== null &&
        pointer.x >= rect.left &&
        pointer.x <= rect.right &&
        pointer.y >= rect.top &&
        pointer.y <= rect.bottom
      );
    });
    return match ? [{ id: match.id, data: { droppableContainer: match, value: 1 } }] : [];
  };

  const activeNode = activeId ? (nodes.find((n) => n.id === activeId) ?? null) : null;
  const selectedNode = selectedNodeId ? (nodes.find((n) => n.id === selectedNodeId) ?? null) : null;

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
  }

  function handleDragMove(event: DragMoveEvent) {
    if (!event.over) {
      setDropTarget(null);
      return;
    }
    const [projectId, date] = String(event.over.id).split(":");
    if (!projectId || !date) {
      setDropTarget(null);
      return;
    }
    // Insertion index from pointer Y relative to the cell's chips.
    const activator = event.activatorEvent as Partial<PointerEvent>;
    const pointerY =
      typeof activator.clientY === "number" ? activator.clientY + event.delta.y : null;
    const cellEl = document.querySelector(
      `[data-project-id="${projectId}"] [role="gridcell"][data-date="${date}"]`,
    );
    if (pointerY === null || !cellEl) {
      setDropTarget(null);
      return;
    }
    let index = 0;
    cellEl.querySelectorAll('[data-testid="schedule-node"]').forEach((chip) => {
      const rect = chip.getBoundingClientRect();
      if (pointerY > rect.top + rect.height / 2) index++;
    });
    setDropTarget((prev) =>
      prev?.projectId === projectId && prev?.date === date && prev?.index === index
        ? prev
        : { projectId, date, index },
    );
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    const insert = dropTarget;
    setDropTarget(null);
    if (!over) return;
    const [targetProjectId, targetDate] = String(over.id).split(":");
    if (!targetProjectId || !targetDate) return;
    const index =
      insert?.projectId === targetProjectId && insert?.date === targetDate
        ? insert.index
        : undefined;
    const result = applyMove(String(active.id), targetProjectId, targetDate, true, index);
    if (result.ok) setSelectedNodeId(String(active.id));
  }

  function handleDragCancel(_: DragCancelEvent) {
    setActiveId(null);
    setDropTarget(null);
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

  function editNodeTitle(nodeId: string, title: string): void {
    const node = nodesRef.current.find((n) => n.id === nodeId);
    if (!node || node.title === title) return;
    const before = nodesRef.current;
    setNodes((prev) => prev.map((n) => (n.id === nodeId ? { ...n, title } : n)));
    pushUndo({ type: "edit", itemId: nodeId, oldTitle: node.title });
    void adapter.updateNode(nodeId, { title }).then((ok) => {
      if (!ok) setNodes(before);
    });
  }

  // Selecting a node also surfaces the inspector (auto-expand if collapsed).
  function selectNode(nodeId: string): void {
    setSelectedNodeId(nodeId);
    setInspectorCollapsed((prev) => {
      if (prev) window.localStorage.setItem("inspector-collapsed", "0");
      return false;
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
      onDragMove={handleDragMove}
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
              onSelectNode={selectNode}
            onEditTitle={editNodeTitle}
              onCancelGrab={() => setGrab(null)}
              dropTarget={dropTarget}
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
            onSelectNode={selectNode}
              onEditTitle={editNodeTitle}
            onCancelGrab={() => setGrab(null)}
            dropTarget={dropTarget}
            selectedNodeId={selectedNodeId}
          />
        )}
        <Inspector
          node={selectedNode}
          projects={projectViews}
          notice={notice}
          collapsed={inspectorCollapsed}
          onToggleCollapsed={() =>
            setInspectorCollapsed((prev) => {
              window.localStorage.setItem("inspector-collapsed", prev ? "0" : "1");
              return !prev;
            })
          }
        />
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

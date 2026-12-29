import { randomUUID } from "node:crypto";
import type { ScheduleItem } from "../domain/item.js";
import type { Project } from "../domain/project.js";
import type { Proposal } from "../domain/proposal.js";
import type { Stage } from "../domain/stage.js";
import type { ActiveTimer, Workspace } from "../domain/workspace.js";

export type ScheduleEventActor = "human" | "ai";
export type ScheduleEventEntity = "item" | "project" | "stage" | "workspace" | "timer" | "proposal";
export type ScheduleEventAction = "created" | "updated" | "deleted";
export type ScheduleEventReason = "human_direct" | "ai_auto_apply" | "ai_proposal_created" | "ai_proposal_applied" | "ai_proposal_rejected" | "timer_credit" | "import" | "cascade_cleanup";

export interface ScheduleChangeInput {
  actor: ScheduleEventActor; entity: ScheduleEventEntity; action: ScheduleEventAction;
  id: string; version: number | null; reason: ScheduleEventReason;
  proposalId?: string | null; operationId?: string | null; requiresResync?: boolean;
  item?: ScheduleItem | null; project?: Project | null; stage?: Stage | null;
  workspace?: Workspace | null; activeTimer?: ActiveTimer | null; proposal?: Proposal | null;
}
export interface ScheduleChangedEvent {
  type: "schedule/changed"; epoch: string; revision: number; at: string;
  actor: ScheduleEventActor; entity: ScheduleEventEntity; action: ScheduleEventAction;
  id: string; version: number | null; reason: ScheduleEventReason;
  proposalId: string | null; operationId: string | null; requiresResync: boolean;
  item?: ScheduleItem | null; project?: Project | null; stage?: Stage | null;
  workspace?: Workspace | null; activeTimer?: ActiveTimer | null; proposal?: Proposal | null;
}

export const SCHEDULE_EVENT_BUFFER_SIZE = 256;
export type ScheduleReplayResult = { status: "ok"; events: ScheduleChangedEvent[] } | { status: "resync"; reason: "epoch_mismatch" | "buffer_overflow" };

type SnapshotField = "item" | "project" | "stage" | "workspace" | "activeTimer" | "proposal";
const ENTITY_SNAPSHOT: Record<ScheduleEventEntity, SnapshotField> = {
  item: "item", project: "project", stage: "stage",
  workspace: "workspace", timer: "activeTimer", proposal: "proposal",
};

export class ScheduleEventBus {
  private _epoch: string;
  private _revision = 0;
  private readonly buffer: ScheduleChangedEvent[] = [];
  private readonly listeners = new Set<(event: ScheduleChangedEvent) => void>();
  constructor(epoch: string = randomUUID()) { this._epoch = epoch; }
  get epoch(): string { return this._epoch; }
  get revision(): number { return this._revision; }
  current(): { epoch: string; revision: number } {
    return { epoch: this._epoch, revision: this._revision };
  }
  reset(epoch: string = randomUUID()): void {
    this._epoch = epoch; this._revision = 0; this.buffer.length = 0; this.listeners.clear();
  }
  subscribe(listener: (event: ScheduleChangedEvent) => void): () => void {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  }
  publish(input: ScheduleChangeInput): ScheduleChangedEvent {
    const snapshotField = ENTITY_SNAPSHOT[input.entity];
    const event = {
      type: "schedule/changed", epoch: this._epoch, revision: (this._revision += 1),
      at: new Date().toISOString(), actor: input.actor, entity: input.entity,
      action: input.action, id: input.id, version: input.version, reason: input.reason,
      proposalId: input.proposalId ?? null, operationId: input.operationId ?? null,
      requiresResync: input.requiresResync ?? false, [snapshotField]: input[snapshotField] ?? null,
    } as ScheduleChangedEvent;
    this.buffer.push(event);
    if (this.buffer.length > SCHEDULE_EVENT_BUFFER_SIZE) this.buffer.shift();
    for (const listener of [...this.listeners]) {
      try { listener(event); } catch { /* a broken subscriber must not fail the write */ }
    }
    return event;
  }
  replaySince(lastEventId: string | null): ScheduleReplayResult {
    if (!lastEventId) return { status: "ok", events: [] };
    const match = /^(.*):(\d+)$/.exec(lastEventId);
    if (!match) return { status: "resync", reason: "epoch_mismatch" };
    const lastRevision = Number(match[2]);
    if (match[1] !== this._epoch || lastRevision > this._revision) return { status: "resync", reason: "epoch_mismatch" };
    const oldest = this.buffer[0]?.revision ?? this._revision + 1;
    if (lastRevision < oldest - 1) return { status: "resync", reason: "buffer_overflow" };
    return { status: "ok", events: this.buffer.filter((event) => event.revision > lastRevision) };
  }
}

const GLOBAL_KEY = Symbol.for("schedule-workbench.core.schedule-events");
export function getScheduleEventBus(): ScheduleEventBus {
  const store = globalThis as unknown as Record<symbol, ScheduleEventBus | undefined>;
  let bus = store[GLOBAL_KEY];
  if (!bus) { bus = new ScheduleEventBus(); store[GLOBAL_KEY] = bus; }
  return bus;
}

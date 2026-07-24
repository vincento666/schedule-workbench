// Typed move_item action seam. The UI dispatches this; a fixture adapter implements it against
// in-memory state. Replaceable by a real application adapter later (Slice 1) without changing the
// UI. This module must not import src/storage/json-files.ts.

export interface MoveItemInput {
  itemId: string;
  targetProjectId: string;
  targetDate: string;
}

export interface MoveItemResult {
  ok: boolean;
  reason?: "not_found" | "invalid_target";
}

export interface ScheduleAdapter {
  moveItem(input: MoveItemInput): MoveItemResult;
}

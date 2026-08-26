import type { FixtureNode } from "../fixtures.js";

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h! * 60 + m!;
}

export interface BlockLayout {
  leftPct: number;
  widthPct: number;
}

/**
 * Overlap layout: sort by startsAt, group chain-overlapping blocks into
 * clusters, assign each block a greedy column inside its cluster, and share
 * the cluster width equally (no capacity blocking — overlaps are allowed).
 * Equal startsAt ties break by endsAt (earlier end first), then by node id,
 * so column assignment never depends on input array order.
 *
 * Sticky lanes (004.UAT R4): when `prev` (the previous layout) is given, a
 * block first tries to keep the column it occupied — the column is derived
 * from the stored BlockLayout as leftPct/widthPct. It keeps that column when
 * free at the block's start (colEnds[prevCol] <= start), otherwise falls back
 * to greedy. New blocks (absent from prev) go greedy directly. Empty lanes a
 * sticky keep may leave behind are compacted before computing percentages;
 * compaction removes only empty columns, so occupied lanes never swap order.
 */
export function layoutBlocks(
  blocks: FixtureNode[],
  prev?: Map<string, BlockLayout>,
): Map<string, BlockLayout> {
  const sorted = [...blocks].sort((a, b) => {
    const startDiff = timeToMinutes(a.startsAt!) - timeToMinutes(b.startsAt!);
    if (startDiff !== 0) return startDiff;
    const endDiff = timeToMinutes(a.endsAt!) - timeToMinutes(b.endsAt!);
    if (endDiff !== 0) return endDiff;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
  const layout = new Map<string, BlockLayout>();
  let cluster: FixtureNode[] = [];
  let clusterMaxEnd = -1;

  /** Column the block occupied in the previous layout, or null if new. */
  function prevColumnOf(id: string): number | null {
    const entry = prev?.get(id);
    if (!entry || entry.widthPct <= 0) return null;
    return Math.round(entry.leftPct / entry.widthPct);
  }

  function flush() {
    if (cluster.length === 0) return;
    const colEnds: number[] = [];
    const assignment = new Map<string, number>();
    for (const block of cluster) {
      const start = timeToMinutes(block.startsAt!);
      const end = timeToMinutes(block.endsAt!);
      const prevCol = prevColumnOf(block.id);
      if (prevCol !== null) {
        // Pad columns not needed yet so a sticky keep can address prevCol;
        // holes stay -Infinity and behave as free columns for greedy fills.
        while (colEnds.length <= prevCol) colEnds.push(-Infinity);
      }
      let col: number;
      if (prevCol !== null && colEnds[prevCol]! <= start) {
        col = prevCol;
      } else {
        col = colEnds.findIndex((colEnd) => colEnd <= start);
        if (col === -1) col = colEnds.length;
      }
      if (col === colEnds.length) colEnds.push(end);
      else colEnds[col] = end;
      assignment.set(block.id, col);
    }
    // Compact away empty columns (sticky keeps can leave holes); removing an
    // empty column preserves the relative order of the occupied lanes.
    const used = [...new Set(assignment.values())].sort((a, b) => a - b);
    const compacted = new Map(used.map((col, index) => [col, index]));
    const cols = used.length;
    for (const block of cluster) {
      layout.set(block.id, {
        leftPct: (compacted.get(assignment.get(block.id)!)! / cols) * 100,
        widthPct: 100 / cols,
      });
    }
    cluster = [];
    clusterMaxEnd = -1;
  }

  for (const block of sorted) {
    const start = timeToMinutes(block.startsAt!);
    const end = timeToMinutes(block.endsAt!);
    if (cluster.length > 0 && start >= clusterMaxEnd) flush();
    cluster.push(block);
    clusterMaxEnd = Math.max(clusterMaxEnd, end);
  }
  flush();
  return layout;
}

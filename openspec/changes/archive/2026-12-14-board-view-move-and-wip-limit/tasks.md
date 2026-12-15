## 1. The ONE optional stage field

- [x] 1.1 `stageSchema` gains `wipLimit?: number` — a positive integer, `schemaVersion` still 1, no
      migration, and an absent field parsing unchanged
- [x] 1.2 `addStage` carries the field forward when it REPLACES an existing stage and accepts it
      explicitly for a re-created one
- [x] 1.3 `setStageWipLimit` sets it, and an explicit null REMOVES the field
- [x] 1.4 The EXISTING stage routes gain one body shape each — no new route
- [x] 1.5 The EXISTING 阶段 surface sets and clears it
- [x] 1.6 `deriveBoard` derives `overLimit` from the count and the limit, strictly greater
- [x] 1.7 An over-limit column is emphasised; a column without a limit renders exactly as 013.1
      rendered

## 2. The move

- [x] 2.1 The board renders the LIVE node state, like the other three views
- [x] 2.2 A pointer gesture: press, drag past the 8px activation threshold, drop
- [x] 2.3 A keyboard equivalent: pick up, step the rendered columns, drop or cancel
- [x] 2.4 ONE shared landing resolution over the live DOM's column boxes, driving the preview and
      the drop — never a drag library's `over`
- [x] 2.5 The move writes ONLY `stageId` through the EXISTING item route; the catch-all column
      clears it; the card's own column writes nothing
- [x] 2.6 The move joins the existing undo stack as the same snapshot the inspector pushes

## 3. The proof

- [x] 3.1 Core pins: the schema, the five stage paths, the set/clear service, and the two
      counter-proofs of existing funnel behaviour
- [x] 3.2 Harness pins: one item-write funnel, no second write path, no drag library in the board,
      one shared resolution
- [x] 3.3 E2E pins: the write's shape on disk and on the wire, the pointer and keyboard landings, the
      reorder, the limit's rendering, emphasis, refusal and clearing
- [x] 3.4 Truth layer: this change is the ONE archived proposal for the unit

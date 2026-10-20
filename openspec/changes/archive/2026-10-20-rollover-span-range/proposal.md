## Why

The rollover panel's rows showed only the item's start date, while the overdue rule that puts them
there is span-aware: `isOverdueBefore` judges by `endsDate ?? date`. A span that started on 07-18
and ended on 07-20 was therefore listed as "7月18日" — which reads as if the item ended before it
began. The table view already renders the same item as "7/18–7/20" (007.3), so the two surfaces
disagreed about the same record.

## What Changes

- A rollover row carries the item's end date and renders the range with the existing
  `formatDateRangeZh` helper — the same helper the table view uses, so the two surfaces cannot
  drift.
- A single-day item still shows one date, and the four dispositions and the dismissal behaviour
  are unchanged.
- **No** new chrome, **no** new string, **no** change to the overdue rule itself.

## Capabilities

### New Capabilities

None. This change introduces no new capability.

### Modified Capabilities

- `rollover`: the "each row shows the item's context" requirement changes — the date shown is the
  item's range when it has one, not its start date alone.

## Impact

- Code: `web/app/components/rollover-dialog.tsx` (the row type gains `endsDate`, the label uses
  `formatDateRangeZh`), `web/app/prototype/use-rollover.ts` (the row carries the end date).
- Tests: `web/e2e/rollover-span-range.spec.ts` (new — a spanning overdue item shows its range; a
  single-day item still shows one date).
- Unchanged: the 005.x rollover pins (the four dispositions, the dismissal, the overdue capture)
  and the table view's own date column.

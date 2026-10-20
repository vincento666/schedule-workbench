## 1. The row carries the range

- [x] 1.1 Give the rollover row the item's end date
- [x] 1.2 Render the row's date with `formatDateRangeZh` (the table view's helper)

## 2. The pins

- [x] 2.1 A spanning overdue item shows its range; a single-day item still shows one date — both when
      it has no end date and when its end date equals its start date
- [x] 2.2 The existing rollover pins stay green (15 in `rollover.spec.ts`: 12 × 005.x, 3 × 007.4)
- [x] 2.3 Mutation proof: a row that renders the start date alone turns the span pin red while the
      single-day pin stays green
- [x] 2.4 Mutation proof for the same-day case: flipping the shared helper's `endsDate <= date` to
      `endsDate < date` turns only the same-day pin red (it would read "7/21–7/21"), while the span
      pin and the single-day control stay green

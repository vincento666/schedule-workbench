## 1. The week rule

- [x] 1.1 Add `web/app/lib/week-start.ts` with the `WeekStart` type, the week rule and the matrix window
- [x] 1.2 Move the week functions out of `timeline-layout.ts` (which deletes its union copy) and point the other three union copies at the one type
- [x] 1.3 Pin the rule with unit tests, including a consistency pin against the shared day math

## 2. The window follows the workspace

- [x] 2.1 Compute the API's `rangeStart` / `rangeEnd` from the shared rule and the workspace's `weekStart`
- [x] 2.2 Pin the column ORDER under both week starts with e2e tests
- [x] 2.3 Pin that the weekend styling does not move with the window

## 3. Proof

- [x] 3.1 Mutation proof: a window that ignores `weekStart` turns the pins red while the Monday control stays green
- [x] 3.2 The existing 006/007 matrix pins stay green; a representative date-sensitive
      subset of them was additionally verified under a sunday workspace (the suite as a whole
      runs under the default monday workspace)

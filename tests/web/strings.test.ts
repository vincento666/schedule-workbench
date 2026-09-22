import { expect, test } from "vitest";

import { formatDateRangeZh } from "../../web/app/lib/strings.js";

// 007.3 table view 日期 column: a spanning item renders M/D–M/D; single-day
// rendering is the pre-existing formatDayZh form (7月22日).
test("formatDateRangeZh: spanning items render M/D–M/D", () => {
  expect(formatDateRangeZh("2026-07-22", "2026-07-24")).toBe("7/22–7/24");
  // Cross-month span.
  expect(formatDateRangeZh("2026-07-30", "2026-08-02")).toBe("7/30–8/2");
  // Cross-year span keeps M/D on both ends (the column stays narrow).
  expect(formatDateRangeZh("2026-12-31", "2027-01-02")).toBe("12/31–1/2");
});

test("formatDateRangeZh: single-day items keep the long zh-CN form", () => {
  expect(formatDateRangeZh("2026-07-22")).toBe("7月22日");
  // endsDate == date is a legal single-day value, not a span.
  expect(formatDateRangeZh("2026-07-22", "2026-07-22")).toBe("7月22日");
});

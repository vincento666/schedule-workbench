import { expect, test } from "vitest";

import { timeToMinutes as agendaTimeToMinutes } from "../../web/app/components/week-agenda-layout.js";
import { timeToMinutes as capacityTimeToMinutes } from "../../web/app/lib/capacity.js";
import { timeToMinutes as timelineTimeToMinutes } from "../../web/app/lib/timeline-layout.js";
import { timeToMinutes as timerMathTimeToMinutes } from "../../web/app/lib/timer-math.js";

// 005.7 repair (maintainability M1): timeToMinutes is duplicated because the
// lib modules must stay free of runtime relative imports. This guard pins all
// four copies (006-review R2 added the timeline-layout copy) to the same
// values so they cannot drift silently.
const copies = [
  ["week-agenda-layout", agendaTimeToMinutes],
  ["timer-math", timerMathTimeToMinutes],
  ["capacity", capacityTimeToMinutes],
  ["timeline-layout", timelineTimeToMinutes],
] as const;

const cases = [
  ["00:00", 0],
  ["06:30", 390],
  ["23:59", 1439],
  ["24:00", 1440],
] as const;

for (const [name, timeToMinutes] of copies) {
  test(`${name} timeToMinutes agrees with the canonical mapping`, () => {
    for (const [hhmm, minutes] of cases) {
      expect(timeToMinutes(hhmm)).toBe(minutes);
    }
  });
}

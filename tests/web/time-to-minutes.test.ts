import { expect, test } from "vitest";

import { timeToMinutes as agendaTimeToMinutes } from "../../web/app/components/week-agenda-layout.js";
import { timeToMinutes as capacityTimeToMinutes } from "../../web/app/lib/capacity.js";
import { timeToMinutes as timerMathTimeToMinutes } from "../../web/app/lib/timer-math.js";

// 005.7 repair (maintainability M1): timeToMinutes is triplicated because the
// lib modules must stay free of runtime relative imports. This guard pins all
// three copies to the same values so they cannot drift silently.
const copies = [
  ["week-agenda-layout", agendaTimeToMinutes],
  ["timer-math", timerMathTimeToMinutes],
  ["capacity", capacityTimeToMinutes],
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

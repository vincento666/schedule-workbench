import { expect, test, type Locator, type Page } from "@playwright/test";
import { dragTo, seedFixtures, skipIfNearLocalMidnight } from "./fixtures";

// 011.1 acceptance 14: the tier labels are compared against the shared copy
// module here (the zh-CN values were already pinned by name; this pins the
// source they must agree with).
import { strings } from "../app/lib/strings";

// 006.2 timeline view (week Gantt). Like week-agenda.spec.ts, all dates are
// computed from the real "today" (the harness pins TZ, not the clock) so the
// specs never depend on fixed seed dates.

/** Browser-local calendar day (never toISOString — that is UTC). */
function localISODate(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function todayLocal(): string {
  return localISODate(new Date());
}

/** Monday–Sunday of the current week (local). */
function weekDates(): string[] {
  const d = new Date();
  const day = d.getDay(); // 0 Sun … 6 Sat
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day + (day === 0 ? -6 : 1));
  return Array.from({ length: 7 }, (_, i) => {
    const cell = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    return localISODate(cell);
  });
}

function shiftIso(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return localISODate(d);
}

async function apiCreateNode(
  page: Page,
  input: {
    title: string;
    kind: string;
    plainDate?: string;
    startsAt?: string;
    endsAt?: string;
    endsDate?: string;
  },
): Promise<void> {
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", ...input },
  });
  if (!res.ok()) {
    throw new Error(`create node failed: ${await res.text()}`);
  }
}

async function openTimeline(page: Page) {
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await page
    .getByRole("tablist", { name: "日历模式" })
    .getByRole("tab", { name: "时间线", exact: true })
    .click();
  const region = page.getByRole("region", { name: "时间线视图" });
  await expect(region).toBeVisible();
  return region;
}

function bar(page: Page, title: string) {
  return page.getByTestId("timeline-bar").filter({ hasText: title });
}

/**
 * 011.1: every bar lives in the row's axis track (the placement rule is the
 * axis, not the day cell), so a bar is found through its row.
 */
function rowBar(page: Page, title: string) {
  return page.getByTestId("timeline-row").filter({ hasText: title }).getByTestId("timeline-bar");
}

/** The day cell of `date` inside the row that renders `title`'s bar. */
function dayCell(page: Page, title: string, date: string) {
  return page
    .getByTestId("timeline-row")
    .filter({ hasText: title })
    .locator(`.timeline-day-col[data-date="${date}"]`);
}

/**
 * 011.1: the axis track — the whole week as one continuous wall-clock line.
 * Its width IS the axis width (the scale of the current tier).
 */
function track(page: Page) {
  return page.locator(".timeline-track").first();
}

/**
 * Scroll the timeline's axis so `date`'s day segment sits `margin` CSS pixels
 * right of the fixed label column. scrollIntoViewIfNeeded alone can leave the
 * segment underneath the label, where pointer drags cannot start (the matrix
 * has the same problem — see scrollMatrixColumnIntoView).
 */
async function scrollTimelineDayIntoView(page: Page, date: string, margin = 32): Promise<void> {
  await page
    .locator(`.timeline-day-col[data-date="${date}"]`)
    .first()
    .waitFor({ state: "attached" });
  await page.evaluate(
    ({ iso, gap }) => {
      const body = document.querySelector(".timeline-body");
      const cell = document.querySelector(`.timeline-day-col[data-date="${iso}"]`);
      const label = document.querySelector(".timeline-row-label");
      if (!body || !cell) return;
      const bodyRect = body.getBoundingClientRect();
      const cellRect = cell.getBoundingClientRect();
      const labelWidth = label?.getBoundingClientRect().width ?? 120;
      body.scrollLeft += cellRect.left - bodyRect.left - labelWidth - gap;
    },
    { iso: date, gap: margin },
  );
}

/**
 * Scroll the timeline's axis so `date`'s day segment's RIGHT edge sits `margin`
 * CSS pixels right of the fixed label column — the closest point of that cell
 * to something further right on the axis.
 */
async function scrollTimelineDayEndIntoView(page: Page, date: string, margin = 8): Promise<void> {
  await page
    .locator(`.timeline-day-col[data-date="${date}"]`)
    .first()
    .waitFor({ state: "attached" });
  await page.evaluate(
    ({ iso, gap }) => {
      const body = document.querySelector(".timeline-body");
      const cell = document.querySelector(`.timeline-day-col[data-date="${iso}"]`);
      const label = document.querySelector(".timeline-row-label");
      if (!body || !cell) return;
      const bodyRect = body.getBoundingClientRect();
      const cellRect = cell.getBoundingClientRect();
      const labelWidth = label?.getBoundingClientRect().width ?? 120;
      body.scrollLeft += cellRect.right - bodyRect.left - labelWidth - gap;
    },
    { iso: date, gap: margin },
  );
}

/**
 * The 1h tier — the overview tier, where a whole week nearly fits on screen,
 * so a day-granular drag can cross several days. 011.1 does not change the
 * drag's granularity; this only makes the gesture reachable on the axis.
 */
async function useOverviewTier(page: Page): Promise<void> {
  await tierControl(page).getByRole("button", { name: "1小时" }).click();
}

/**
 * The drag start on a bar — near its LEFT edge, clear of the resize handle,
 * so the gesture and its drop target can both sit on the visible axis.
 */
async function barDragPoint(page: Page, title: string) {
  const box = (await bar(page, title).boundingBox())!;
  // A timed bar can be as narrow as the 16px floor — the drag point stays
  // inside it, and clear of the resize handle at the bar's left edge.
  const offset = Math.min(20, Math.max(8, box.width / 2));
  return { x: box.x + offset, y: box.y + box.height / 2, width: 0, height: 0 };
}

/**
 * The drop target inside `date`'s day cell — near its LEFT edge, so the
 * pointer lands on the cell even when the cell is wider than the axis
 * viewport. The drop resolves the day by hit-testing that cell.
 */
async function dayDropPoint(page: Page, title: string, date: string, offset = 4) {
  const box = (await dayCell(page, title, date).boundingBox())!;
  return { x: box.x + offset, y: box.y + box.height / 2, width: 0, height: 0 };
}

/** The drop target at the RIGHT edge of `date`'s day cell. */
async function dayDropEndPoint(page: Page, title: string, date: string) {
  const box = (await dayCell(page, title, date).boundingBox())!;
  return { x: box.x + box.width - 4, y: box.y + box.height / 2, width: 0, height: 0 };
}

/** The tier control (011.1): a named group of three tier buttons. */
function tierControl(page: Page) {
  return page.getByRole("group", { name: "时间刻度" });
}

/**
 * The tier control's pressed-state map — EVERY tier button, so an assertion
 * about it is exhaustive. A `.first()` locator would turn "no tier changed"
 * into "the first tier did not change", and a defect painted on the later
 * ones would pass.
 */
async function pressedTiers(control: Locator): Promise<Record<string, string | null>> {
  const entries = await control
    .getByRole("button")
    .evaluateAll((els) =>
      els.map((el) => [el.textContent ?? "", el.getAttribute("aria-pressed")] as const),
    );
  return Object.fromEntries(entries);
}

/**
 * Let the DOM settle after a gesture — two animation frames. A read that
 * follows is then never racing a re-render, in either direction: the pin
 * cannot pass because the change had not landed yet, and cannot fail because
 * it had not landed yet.
 */
async function settle(page: Page): Promise<void> {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
      }),
  );
}

/**
 * 011.2: the x of a wall-clock MINUTE inside a day's segment of the axis —
 * the drop target of an instant. The axis is one continuous wall-clock line
 * over the week (011.1), so a minute's position is the day's segment width
 * times its share of the day.
 */
async function minuteX(page: Page, title: string, date: string, minute: number): Promise<number> {
  const cellBox = (await dayCell(page, title, date).boundingBox())!;
  const trackBox = (await track(page).boundingBox())!;
  const pxPerMinute = trackBox.width / 10080;
  return cellBox.x + minute * pxPerMinute;
}

const isMovePut = (r: import("@playwright/test").Response) =>
  r.url().includes("/api/items/") && r.request().method() === "PUT";

/**
 * The minutes between two local wall-clock times, wrapping over midnight —
 * the SPEC's own math, so a duration assertion does not recompute the
 * expected value the way the code does.
 */
function durationMinutes(start: string, end: string): number {
  const toMinutes = (hhmm: string) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h! * 60 + m!;
  };
  const raw = toMinutes(end) - toMinutes(start);
  return raw < 0 ? raw + 1440 : raw;
}

/**
 * Every key named "tier" anywhere in a JSON value — the workspace file's
 * shape, read through /api/state. The tier is view-local, so no persisted
 * record may carry one (acceptance 8).
 */
function tierKeys(value: unknown, path = ""): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((entry, index) => tierKeys(entry, `${path}[${index}]`));
  }
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, entry]) => [
      ...(/tier/i.test(key) ? [`${path}.${key}`] : []),
      ...tierKeys(entry, `${path}.${key}`),
    ]);
  }
  return [];
}

/** The canonical record of the item titled `title` (007.2 span assertions). */
async function stateItem(
  page: Page,
  title: string,
): Promise<
  { plainDate?: string; endsDate?: string; startsAt?: string; endsAt?: string } | undefined
> {
  const state = (await (await page.request.get("/api/state")).json()) as {
    items: { title: string; plainDate?: string; endsDate?: string; startsAt?: string; endsAt?: string }[];
  };
  return state.items.find((item) => item.title === title);
}

test("006.2 timeline: 时间线 sub-toggle shows the view and persists across reload", async ({
  page,
}) => {
  await seedFixtures(page);
  await page.goto("/prototype");

  const modeTabs = page.getByRole("tablist", { name: "日历模式" });
  await page
    .getByRole("tablist", { name: "视图切换" })
    .getByRole("tab", { name: "日历" })
    .click();
  await expect(modeTabs.getByRole("tab", { name: "月" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await expect(modeTabs.getByRole("tab", { name: "周" })).toBeVisible();

  await modeTabs.getByRole("tab", { name: "时间线", exact: true }).click();
  await expect(
    modeTabs.getByRole("tab", { name: "时间线", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
  const region = page.getByRole("region", { name: "时间线视图" });
  await expect(region).toBeVisible();
  // The month grid is replaced.
  await expect(page.getByRole("grid", { name: "月日历" })).toHaveCount(0);
  expect(await page.evaluate(() => window.localStorage.getItem("sw.calendarMode"))).toBe(
    "timeline",
  );

  await page.reload();
  await expect(page.getByRole("region", { name: "时间线视图" })).toBeVisible();
  await expect(
    page
      .getByRole("tablist", { name: "日历模式" })
      .getByRole("tab", { name: "时间线", exact: true }),
  ).toHaveAttribute("aria-selected", "true");

  // 周 switches back to the week agenda.
  await page
    .getByRole("tablist", { name: "日历模式" })
    .getByRole("tab", { name: "周" })
    .click();
  await expect(page.getByRole("region", { name: "周议程" })).toBeVisible();
  await expect(page.getByRole("region", { name: "时间线视图" })).toHaveCount(0);
});

test("006.2 timeline: rows are the week's dated items sorted by date then startsAt; inbox excluded", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, { title: "周三晚块", kind: "time_block", plainDate: week[2]!, startsAt: "10:00", endsAt: "11:00" });
  await apiCreateNode(page, { title: "周一任务", kind: "task", plainDate: week[0]! });
  await apiCreateNode(page, { title: "收件箱事项", kind: "task" });
  await apiCreateNode(page, { title: "周三里程碑", kind: "milestone", plainDate: week[2]! });
  await apiCreateNode(page, { title: "周六任务", kind: "task", plainDate: week[5]! });
  await apiCreateNode(page, { title: "周三早块", kind: "time_block", plainDate: week[2]!, startsAt: "09:00", endsAt: "10:00" });
  await apiCreateNode(page, { title: "下周任务", kind: "task", plainDate: shiftIso(week[6]!, 1) });
  await page.goto("/prototype");

  const region = await openTimeline(page);
  expect(await region.locator('[data-testid="timeline-bar"] .node-title').allTextContents()).toEqual([
    "周一任务",
    "周三里程碑",
    "周三早块",
    "周三晚块",
    "周六任务",
  ]);
  // Undated inbox items never appear; neither do items outside the week.
  await expect(bar(page, "收件箱事项")).toHaveCount(0);
  await expect(bar(page, "下周任务")).toHaveCount(0);
});

test("011.1 timeline: a 60-minute bar is exactly 1/168 of the axis width, on any day", async ({
  page,
}) => {
  // 011.1 REPLACES the 006.2 pin "a timed block bar is positioned and sized
  // proportionally inside its day cell": the axis is ONE continuous wall-clock
  // line over the visible week, so a bar's width is its duration's share of
  // the WEEK (acceptance 1) — 60 minutes is 1/168 of it, whatever day it sits
  // on. The old pin could not express that: a day cell is a seventh of the
  // axis, so "proportional inside the cell" was a different statement.
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "周一小时块",
    kind: "time_block",
    plainDate: week[0]!,
    startsAt: "10:00",
    endsAt: "11:00",
  });
  await apiCreateNode(page, {
    title: "周四小时块",
    kind: "time_block",
    plainDate: week[3]!,
    startsAt: "10:00",
    endsAt: "11:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const axisWidth = (await track(page).boundingBox())!.width;
  for (const title of ["周一小时块", "周四小时块"]) {
    const barBox = (await bar(page, title).boundingBox())!;
    expect(barBox.width / axisWidth).toBeCloseTo(1 / 168, 4);
  }
});

test("011.1 timeline: the axis is seven equal, adjacent day segments with no gutter", async ({
  page,
}) => {
  // 011.1: the 4px gutter between the day cells is gone — the seven days are
  // equal, adjacent segments of ONE axis, and the boundary between two days
  // is drawn on the axis (acceptance 1).
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, { title: "分段目标", kind: "task", plainDate: today });
  await page.goto("/prototype");
  await openTimeline(page);

  const cells = page.getByTestId("timeline-row").filter({ hasText: "分段目标" }).locator(".timeline-day-col");
  await expect(cells).toHaveCount(7);
  const boxes = await Promise.all(
    (await cells.all()).map(async (cell) => (await cell.boundingBox())!),
  );
  // Equal segments.
  for (const box of boxes) {
    expect(Math.abs(box.width - boxes[0]!.width)).toBeLessThanOrEqual(1);
  }
  // Adjacent: no gutter between two segments.
  for (let i = 1; i < boxes.length; i += 1) {
    expect(Math.abs(boxes[i]!.x - (boxes[i - 1]!.x + boxes[i - 1]!.width))).toBeLessThanOrEqual(1);
  }
  // And the seven segments make up the whole axis.
  const axisWidth = (await track(page).boundingBox())!.width;
  expect(boxes[6]!.x + boxes[6]!.width - boxes[0]!.x).toBeCloseTo(axisWidth, 0);
});

test("011.1 timeline: no time tick marks and no tick labels are rendered", async ({
  page,
}) => {
  // 011.1: the human's decision — the ticks are a DRAG grid, not a drawn
  // ruler. The axis's only visible markers are the week dates, so no HH:mm
  // text may appear anywhere in the timeline (acceptance 2).
  //
  // The "no tick MARKS" half is a STRUCTURAL assertion: the axis renders
  // nothing but the seven day segments and the bars on them. The old
  // `[data-testid='timeline-tick']` selector proved nothing — no
  // implementation ever used that testid, so a drawn ruler passed the suite.
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "无刻度块",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  // A SECOND row, so "every row's track" is not "the first row's track" —
  // the Checker's N-1 report proved a tick drawn only on the later rows
  // escaped a first-row-only check, and a one-row timeline would make the
  // strengthened assertion vacuous.
  await apiCreateNode(page, {
    title: "无刻度块二",
    kind: "time_block",
    plainDate: today,
    startsAt: "14:00",
    endsAt: "15:00",
  });
  await page.goto("/prototype");
  const region = await openTimeline(page);

  // No tick TEXT.
  expect(await region.innerText()).not.toMatch(/\d{1,2}:\d{2}/);
  // The week dates ARE the axis's markers.
  await expect(region.getByRole("columnheader")).toHaveCount(7);

  // 011.1 a11y (acceptance 13): all SEVEN day columnheaders keep their
  // accessible names ("周X M/D"). The Checker's report found that only
  // TODAY's name was pinned, so a prefix change on the other six would have
  // passed. Each name's date part is matched against the day segment it
  // labels — the surface under test, not a re-implementation of it.
  const headerNames = (await region.getByRole("columnheader").allTextContents()).map((name) =>
    name.trim(),
  );
  for (const name of headerNames) {
    expect(name).toMatch(/^周[一二三四五六日] \d{1,2}\/\d{1,2}$/);
  }
  const segmentDates = await page
    .locator(".timeline-row")
    .first()
    .locator(".timeline-day-col")
    .evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.date ?? ""));
  expect(segmentDates).toHaveLength(7);
  headerNames.forEach((name, index) => {
    const [nameMonth, nameDay] = name.split(" ").pop()!.split("/").map(Number);
    const [, cellMonth, cellDay] = segmentDates[index]!.split("-").map(Number);
    expect(nameMonth).toBe(cellMonth);
    expect(nameDay).toBe(cellDay);
  });

  // 011.1 a11y (acceptance 13): the timeline keeps its GRID role. Every
  // getByRole("grid") in the suite was the matrix grid, so the timeline's
  // own grid was unpinned; scoped to the region, it is exactly one.
  await expect(region.getByRole("grid")).toHaveCount(1);

  // No tick MARKS: every element the axis renders is a day segment, a bar,
  // or part of a bar. Anything else with a rendered size IS a drawn mark.
  //
  // EVERY row's track is enumerated — not only the first one (the Checker's
  // N-1: a tick drawn on every row except the first slipped through).
  const tracks = page.locator(".timeline-track");
  expect(await tracks.count()).toBeGreaterThan(1);
  const drawn = await tracks.evaluateAll((els) => {
    const offenders: string[] = [];
    for (const el of els) {
      for (const node of Array.from(el.querySelectorAll("*"))) {
        const rect = node.getBoundingClientRect();
        if (rect.width <= 0 && rect.height <= 0) continue; // not rendered
        if (node.classList.contains("timeline-day-col")) continue; // a day segment
        if (node.closest(".timeline-bar") !== null) continue; // the bar, or its own content
        offenders.push(`${node.tagName.toLowerCase()}.${String(node.className)}`);
      }
    }
    return offenders;
  });
  expect(drawn.flat()).toEqual([]);

  // The header's markers are the week dates alone — nothing is drawn on them
  // either.
  const headerDrawn = await page.locator(".timeline-header-row").evaluate((el) => {
    const offenders: string[] = [];
    for (const node of Array.from(el.querySelectorAll("*"))) {
      const rect = node.getBoundingClientRect();
      if (rect.width <= 0 && rect.height <= 0) continue;
      if (node.classList.contains("week-corner")) continue;
      if (node.classList.contains("week-day-header")) continue;
      if (node.closest(".week-day-header") !== null) continue;
      offenders.push(`${node.tagName.toLowerCase()}.${String(node.className)}`);
    }
    return offenders;
  });
  expect(headerDrawn).toEqual([]);

  // A ruler painted with a CSS gradient or image is a tick mark too — so no
  // segment may paint one.
  const painted = await track(page).evaluate((el) =>
    Array.from(el.querySelectorAll(".timeline-day-col")).map(
      (cell) => getComputedStyle(cell).backgroundImage,
    ),
  );
  expect(painted.every((image) => image === "none")).toBe(true);

  // A mark drawn as a pseudo-element is not in the DOM either — so no
  // segment (and not the track) may generate one.
  const pseudo = await track(page).evaluate((el) => {
    const offenders: string[] = [];
    const hosts = [el, ...Array.from(el.querySelectorAll(".timeline-day-col"))];
    for (const host of hosts) {
      for (const which of ["::before", "::after"]) {
        const style = getComputedStyle(host, which);
        if (style.content === "none" || style.content === "normal") continue;
        offenders.push(`${which} on .${String((host as HTMLElement).className)}`);
      }
    }
    return offenders;
  });
  expect(pseudo).toEqual([]);
});

test("011.1 timeline: the tier control switches the scale (1h is half of 30min)", async ({
  page,
}) => {
  // 011.1: the tier is the grid AND the zoom, with a constant 8 CSS pixel
  // grid step — 1h → 1344px, 30min → 2688px, 15min → 5376px (acceptance 2).
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, { title: "刻度目标", kind: "task", plainDate: today });
  await page.goto("/prototype");
  const region = await openTimeline(page);

  const defaultWidth = (await track(page).boundingBox())!.width;
  const control = tierControl(page);
  await expect(control).toBeVisible();

  // 011.1 localization (acceptance 14): the tier names and the control's
  // label are read from `web/app/lib/strings.ts` (zh-CN) and the RENDERED
  // labels are compared against that module here. The values were already
  // pinned by name; this pins the source they must agree with — a label
  // hardcoded in the component and left DRIFTED from the module now fails
  // this pin. What it cannot catch: a component that hardcodes the very same
  // literal the module holds. Strict provenance needs a lint the repo does
  // not have — a disclosed residual, not something this pin claims.
  await expect(
    page.getByRole("group", { name: strings.timelineView.tierLabel }),
  ).toBeVisible();
  for (const tier of ["1h", "30min", "15min"] as const) {
    await expect(
      control.getByRole("button", { name: strings.timelineView.tierNames[tier] }),
    ).toBeVisible();
  }

  // Keyboard-operable: focus the tier button and activate it with Enter.
  await control.getByRole("button", { name: "1小时" }).focus();
  await page.keyboard.press("Enter");
  const hourWidth = (await track(page).boundingBox())!.width;
  expect(hourWidth).toBeCloseTo(defaultWidth / 2, 0);

  await control.getByRole("button", { name: "15分钟" }).click();
  const quarterWidth = (await track(page).boundingBox())!.width;
  expect(quarterWidth).toBeCloseTo(defaultWidth * 2, 0);
});

test("011.1 timeline: the tier is view-local — it does not survive a reload and is not persisted", async ({
  page,
}) => {
  // 011.1 acceptance 8: the tier is VIEW-LOCAL — it is not written to
  // workspace.json, not in the schema, and it does not survive a reload.
  // This pin exists because the behavior had none: persisting the tier in
  // localStorage passed the whole suite, so nothing would have noticed.
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, { title: "刻度局部目标", kind: "task", plainDate: today });
  await page.goto("/prototype");
  await openTimeline(page);

  const control = tierControl(page);
  // The DEFAULT tier's identity, pinned explicitly: the 30min tier is 16px
  // per hour, so the visible week is 2688 CSS pixels wide.
  const defaultWidth = (await track(page).boundingBox())!.width;
  expect(defaultWidth).toBeCloseTo(2688, 0);
  await expect(control.getByRole("button", { name: "30分钟" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );

  // Pick a tier other than the default (the 1h tier: the week is 1344px).
  await control.getByRole("button", { name: "1小时" }).click();
  await expect(control.getByRole("button", { name: "1小时" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect((await track(page).boundingBox())!.width).toBeCloseTo(1344, 0);

  // Reload: the tier is back at its default — the control says so AND the
  // axis is back at the default tier's width.
  await page.reload();
  await expect(page.getByRole("region", { name: "时间线视图" })).toBeVisible();
  await expect(tierControl(page).getByRole("button", { name: "30分钟" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect((await track(page).boundingBox())!.width).toBeCloseTo(defaultWidth, 0);

  // The persisted workspace carries no tier — no key named "tier" anywhere in
  // the state the workspace file holds.
  const state = (await (await page.request.get("/api/state")).json()) as unknown;
  expect(tierKeys(state)).toEqual([]);

  // And the browser persisted none either.
  const storedTierKeys = await page.evaluate(() => {
    const keys: string[] = [];
    for (let index = 0; index < window.localStorage.length; index += 1) {
      const key = window.localStorage.key(index);
      if (key) keys.push(key);
    }
    return keys.filter((key) => /tier/i.test(key));
  });
  expect(storedTierKeys).toEqual([]);
});

test("011.1 timeline: the axis scrolls horizontally and the label column stays fixed", async ({
  page,
}) => {
  // 011.1: the whole week is reachable — the axis scrolls, the row-label
  // column stays put (acceptance 3).
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, { title: "滚动目标", kind: "task", plainDate: today });
  await page.goto("/prototype");
  await openTimeline(page);

  const body = page.locator(".timeline-body");
  const metrics = await body.evaluate((el) => ({
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth,
  }));
  expect(metrics.scrollWidth).toBeGreaterThan(metrics.clientWidth);

  const label = page.getByTestId("timeline-row").filter({ hasText: "滚动目标" }).locator(".timeline-row-label");
  const before = (await label.boundingBox())!;
  await body.evaluate((el) => {
    el.scrollLeft = 600;
  });
  const after = (await label.boundingBox())!;
  expect(Math.abs(after.x - before.x)).toBeLessThanOrEqual(1);
});

test("011.1 timeline: the header's date labels scroll in lockstep with the rows", async ({
  page,
}) => {
  // 011.1: the week dates are the axis's only markers, so they must stay over
  // the day segments they label while the axis scrolls (acceptance 3).
  // This pin exists because the behavior had none: moving the header row out
  // of the scrollport passed the whole suite, so nothing would have noticed.
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, { title: "同步目标", kind: "task", plainDate: today });
  await page.goto("/prototype");
  const region = await openTimeline(page);

  // The columnheader that labels today's day segment, and that segment.
  const todayD = new Date(`${today}T00:00:00`);
  const todayLabel = `${
    ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][todayD.getDay()]
  } ${todayD.getMonth() + 1}/${todayD.getDate()}`;
  const header = region.getByRole("columnheader", { name: todayLabel, exact: true });
  const cell = dayCell(page, "同步目标", today);

  const headerBefore = (await header.boundingBox())!;
  const cellBefore = (await cell.boundingBox())!;

  // Scroll the axis and measure the LOCKSTEP: the header and the segment it
  // labels move together and keep the same relative offset. The scroll target
  // is chosen so it always differs from the current position — the view opens
  // scrolled on the current day, so the offset is already non-zero on most
  // days of the week.
  const body = page.locator(".timeline-body");
  const scroll = await body.evaluate((el) => {
    const max = el.scrollWidth - el.clientWidth;
    const before = el.scrollLeft;
    el.scrollLeft = before > 0 ? 0 : max;
    return { before, after: el.scrollLeft, max };
  });
  expect(scroll.max).toBeGreaterThan(0);
  expect(scroll.after).not.toBe(scroll.before);

  const headerAfter = (await header.boundingBox())!;
  const cellAfter = (await cell.boundingBox())!;
  const headerDelta = headerAfter.x - headerBefore.x;
  const cellDelta = cellAfter.x - cellBefore.x;
  // The header moved with the rows — the same distance, the same direction.
  expect(Math.abs(headerDelta - cellDelta)).toBeLessThanOrEqual(1);
  // …so their relative offset is unchanged.
  expect(
    Math.abs((headerAfter.x - cellAfter.x) - (headerBefore.x - cellBefore.x)),
  ).toBeLessThanOrEqual(1);

  // And the label sits over the segment it names.
  expect(Math.abs(headerBefore.x - cellBefore.x)).toBeLessThanOrEqual(1);
});

test("011.1 timeline: the view opens on the current day", async ({ page }) => {
  // 011.1: a Gantt that opens on an empty Monday 00:00 is worse than
  // useless — the axis opens scrolled to the current day (acceptance 3).
  //
  // 011.5: the expectation is DERIVED FROM THE SURFACE under test — the
  // current day's index in the visible week, the day segment's width read
  // from the DOM, and the scrollport's own scrollWidth/clientWidth — so the
  // pin holds on EVERY day of the week. On the last day of the visible week
  // the axis is already at its maximum scroll and the current day can only
  // be the LAST visible segment: there the pin asserts the clamp, and it
  // still asserts the old exact geometry on every day the axis can reach.
  await seedFixtures(page);

  // 011.5: the client derives BOTH the visible week and "today" from the
  // BROWSER clock, so a proof day is CONSTRUCTED, not waited for:
  // SWB_TIMELINE_CLOCK freezes the browser clock, and this pin's own
  // fixture date is taken from the SAME instant, so the two agree by
  // construction (the row would otherwise not even be on the visible week).
  //
  // PRECONDITION: the harness pins the SERVER's today to 2026-07-22
  // (SCHEDULE_WORKBENCH_TODAY), so a frozen date BEFORE that makes this
  // fixture item overdue — the rollover overlay opens and swallows the
  // click, and the pin then fails at a locator TIMEOUT instead of at an
  // assertion. Measured: 2026-07-21 FAIL, 2026-07-22 PASS. The OLD pin
  // fails the same way at those dates, so this is the harness, not the
  // rewrite — and with no env var set this pin takes the real clock.
  const frozen = process.env.SWB_TIMELINE_CLOCK;
  if (frozen) {
    await page.clock.setFixedTime(new Date(frozen));
  }
  const today = frozen ? localISODate(new Date(frozen)) : todayLocal();
  await apiCreateNode(page, { title: "今天目标", kind: "task", plainDate: today });
  await page.goto("/prototype");
  await openTimeline(page);

  const row = page.getByTestId("timeline-row").filter({ hasText: "今天目标" });
  const label = row.locator(".timeline-row-label");
  const labelBox = (await label.boundingBox())!;
  // The label column is at least 120 CSS pixels wide (acceptance 4).
  expect(labelBox.width).toBeGreaterThanOrEqual(120);

  // The current day, AS THE SURFACE MARKS IT: the day segment the app
  // renders as today, and that segment's index in the visible week.
  const todayCell = row.locator(".timeline-day-col.week-day-today");
  await expect(todayCell).toHaveCount(1);
  const segmentDates = await row
    .locator(".timeline-day-col")
    .evaluateAll((cells) => cells.map((cell) => cell.getAttribute("data-date")));
  const todayDate = await todayCell.getAttribute("data-date");
  const todayIndex = segmentDates.indexOf(todayDate!);
  expect(todayIndex).toBeGreaterThanOrEqual(0);
  const todayBox = (await todayCell.boundingBox())!;

  // The scrollport's own scroll range, as the browser reports it.
  const body = page.locator(".timeline-body");
  const scroll = await body.evaluate((el) => ({
    left: el.scrollLeft,
    scrollWidth: el.scrollWidth,
    clientWidth: el.clientWidth,
  }));
  const maxScroll = scroll.scrollWidth - scroll.clientWidth;
  // The scroll the view asks for: the current day's index times the day
  // segment's width — the axis opens as far as it can reach, so the scroll
  // it settles at is that request CLAMPED to the scrollport's own range.
  const desired = todayIndex * todayBox.width;
  expect(scroll.left).toBeCloseTo(Math.min(desired, maxScroll), 0);

  // The current day stays INSIDE the scrollport's visible area, on every day
  // of the week: the view opens ON the current day, and a scroll that
  // overshot would break that.
  const bodyBox = (await body.boundingBox())!;
  expect(todayBox.x).toBeGreaterThanOrEqual(bodyBox.x - 1);
  expect(todayBox.x + todayBox.width).toBeLessThanOrEqual(
    bodyBox.x + scroll.clientWidth + 1,
  );

  // And whenever the desired scroll is REACHABLE, the old exact geometry
  // still holds: the current day's left edge is exactly at the RIGHT EDGE
  // of the fixed label column — that column covers the axis's own left edge,
  // so the axis viewport's left edge is NOT where the day starts (the truth
  // layer's "opens on the current day" wording was corrected for exactly
  // this). On the clamped day the axis cannot reach that position, and the
  // clamp is asserted above instead.
  if (desired <= maxScroll) {
    expect(todayBox.x).toBeCloseTo(labelBox.x + labelBox.width, 0);
  }
});

test("011.1 timeline: the bar's accessible name and tooltip carry its time range", async ({
  page,
}) => {
  // 011.1: with the ticks undrawn, the bar's accessible name and its tooltip
  // are where an exact time is read (acceptance 4 and 13).
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "带时间块",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const target = bar(page, "带时间块");
  await expect(target).toHaveAttribute("aria-label", /09:00–10:00/);
  await expect(target).toHaveAttribute("aria-label", /带时间块/);
  await expect(target).toHaveAttribute("title", /09:00–10:00/);
});

test("011.1 timeline: a short bar keeps the status-glyph floor and stays inside the track", async ({
  page,
}) => {
  // 011.1 CHANGES the 006.UAT R4 pin: the 56px readability floor is REVERSED
  // (its reason — fitting a status glyph plus ~4 Chinese characters inside the
  // bar — moved to the left column), so the floor drops to the status glyph's
  // own width (16px) and the containment reference becomes the TRACK, not the
  // day cell (acceptance 1).
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "凌晨短块",
    kind: "time_block",
    plainDate: today,
    startsAt: "04:00",
    endsAt: "04:30",
  });
  await apiCreateNode(page, {
    title: "深夜短块",
    kind: "time_block",
    plainDate: today,
    startsAt: "22:30",
    endsAt: "23:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const trackBox = (await track(page).boundingBox())!;

  // 凌晨短块: 30 minutes is 8px at the 30min tier — the 16px floor applies.
  const morningBar = (await bar(page, "凌晨短块").boundingBox())!;
  expect(Math.abs(morningBar.width - 16)).toBeLessThanOrEqual(1);
  // The bar starts at its own start instant on the axis (04:00) and stays
  // inside the track.
  expect(morningBar.x).toBeGreaterThanOrEqual(trackBox.x - 1);
  expect(morningBar.x + morningBar.width).toBeLessThanOrEqual(trackBox.x + trackBox.width + 1);

  // 深夜短块: the late bar keeps its proportional left and does not spill
  // past the track's right edge.
  const lateBar = (await bar(page, "深夜短块").boundingBox())!;
  expect(lateBar.width).toBeGreaterThanOrEqual(15);
  expect(lateBar.x).toBeGreaterThanOrEqual(trackBox.x - 1);
  expect(lateBar.x + lateBar.width).toBeLessThanOrEqual(trackBox.x + trackBox.width + 1);
});

test("011.1 timeline: a 30-minute bar is exactly its duration", async ({ page }) => {
  // 011.1: a bar's width is its duration (acceptance 1) — the 006.UAT R4 56px
  // floor is gone, so nothing stretches it. The pin reads the 15min tier,
  // where 30 minutes is exactly 16 CSS pixels — the status glyph's floor, so
  // the floor does not distort the bar and the width is the duration itself.
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "三十分块",
    kind: "time_block",
    plainDate: today,
    startsAt: "04:00",
    endsAt: "04:30",
  });
  await page.goto("/prototype");
  const region = await openTimeline(page);

  await tierControl(page).getByRole("button", { name: "15分钟" }).click();
  const axisWidth = (await track(page).boundingBox())!.width;
  const barBox = (await bar(page, "三十分块").boundingBox())!;
  // 30 minutes of a 10080-minute week.
  expect(barBox.width / axisWidth).toBeCloseTo(30 / 10080, 6);
  expect(Math.abs(barBox.width - 16)).toBeLessThanOrEqual(1);
});

test("011.1 timeline: the row label shows the item's title and no date or time", async ({
  page,
}) => {
  // 011.1 REPLACES the 006.UAT R4 pin "the row label shows HH:mm for timed
  // blocks, M/D for date-level items": the vertical axis stops carrying time
  // — the row label is the item's TITLE (the mainstream Gantt task list),
  // with no date and no time (acceptance 4).
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "定时行",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:30",
    endsAt: "10:00",
  });
  await apiCreateNode(page, { title: "日期行", kind: "task", plainDate: today });
  await page.goto("/prototype");
  await openTimeline(page);

  const rowLabelOf = (title: string) =>
    page
      .getByTestId("timeline-row")
      .filter({ hasText: title })
      .locator(".timeline-row-label");
  await expect(rowLabelOf("定时行")).toHaveText("定时行");
  await expect(rowLabelOf("日期行")).toHaveText("日期行");
  // No time and no date in the label.
  await expect(rowLabelOf("定时行")).not.toHaveText(/09:30/);
  await expect(rowLabelOf("日期行")).not.toHaveText(/\d+\/\d+/);
});

test("011.1 timeline: a date-level item occupies exactly one day segment", async ({
  page,
}) => {
  // 011.1 REPLACES the 006.2 pin "date-level items span the full day cell":
  // a date-level item is a full-day band (00:00 → 24:00) on the axis, so it
  // occupies exactly one of the seven equal segments (acceptance 1).
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, { title: "全天任务", kind: "task", plainDate: today });
  await page.goto("/prototype");
  await openTimeline(page);

  const cell = dayCell(page, "全天任务", today);
  const cellBox = (await cell.boundingBox())!;
  const barBox = (await bar(page, "全天任务").boundingBox())!;
  expect(Math.abs(barBox.x - cellBox.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(barBox.width - cellBox.width)).toBeLessThanOrEqual(1);
});

test("006.2 timeline: prev/next week navigation changes the visible items; today column highlighted", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  const today = todayLocal();
  await apiCreateNode(page, { title: "本周任务", kind: "task", plainDate: today });
  await apiCreateNode(page, { title: "下周任务", kind: "task", plainDate: shiftIso(week[0]!, 7) });
  await page.goto("/prototype");
  const region = await openTimeline(page);

  // Today highlight: header and day cells carry the shared week-day-today class.
  const todayD = new Date(`${today}T00:00:00`);
  const todayLabel = `${
    ["周日", "周一", "周二", "周三", "周四", "周五", "周六"][todayD.getDay()]
  } ${todayD.getMonth() + 1}/${todayD.getDate()}`;
  await expect(
    region.getByRole("columnheader", { name: todayLabel, exact: true }),
  ).toHaveClass(/week-day-today/);
  await expect(dayCell(page, "本周任务", today)).toHaveClass(/week-day-today/);

  await expect(bar(page, "本周任务")).toBeVisible();
  await expect(bar(page, "下周任务")).toHaveCount(0);

  await region.getByRole("button", { name: "下周" }).click();
  await expect(bar(page, "下周任务")).toBeVisible();
  await expect(bar(page, "本周任务")).toHaveCount(0);
  await expect(
    region.getByRole("columnheader", { name: todayLabel, exact: true }),
  ).toHaveCount(0);

  await region.getByRole("button", { name: "今天" }).click();
  await expect(bar(page, "本周任务")).toBeVisible();

  await region.getByRole("button", { name: "上周" }).click();
  await expect(bar(page, "本周任务")).toHaveCount(0);
  await expect(bar(page, "下周任务")).toHaveCount(0);
  await expect(region.getByText("本周没有已排期的事项")).toBeVisible();
});

test("006.2 timeline: dragging a bar to another day moves it (persisted, undoable)", async ({
  page,
}) => {
  await seedFixtures(page);
  const week = weekDates();
  const from = week[1]!;
  const to = week[3]!;
  await apiCreateNode(page, { title: "拖拽节点", kind: "task", plainDate: from });
  await page.goto("/prototype");
  await openTimeline(page);

  // 011.1: the axis opens scrolled on the current day, so the two days this
  // drag crosses are scrolled into view first (the drop target is still the
  // day cell — 011.1 does not change the drag's day granularity).
  await useOverviewTier(page);
  await scrollTimelineDayIntoView(page, from);

  const moved = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    await barDragPoint(page, "拖拽节点"),
    await dayDropPoint(page, "拖拽节点", to),
  );
  // 011.1: every bar lives in the row's axis track now, so it is found
  // through the row (the placement rule is the axis, not the day cell).
  await expect(rowBar(page, "拖拽节点")).toBeVisible();
  await moved;

  // Ctrl+Z restores the original day (keyboard, not the toolbar button:
  // dnd-kit suppresses document clicks briefly after a drag ends).
  const undoPersisted = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await expect(rowBar(page, "拖拽节点")).toBeVisible();
  await undoPersisted;

  // Drag again; the move is canonical and survives a reload.
  const dragPersisted = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await bar(page, "拖拽节点").boundingBox())!,
    (await dayCell(page, "拖拽节点", to).boundingBox())!,
  );
  await expect(rowBar(page, "拖拽节点")).toBeVisible();
  await dragPersisted;
  await page.reload();
  await openTimeline(page);
  await expect(rowBar(page, "拖拽节点")).toBeVisible();

  // The date move is canonical too.
  const state = (await (await page.request.get("/api/state")).json()) as {
    items: { title: string; plainDate?: string }[];
  };
  expect(state.items.find((item) => item.title === "拖拽节点")?.plainDate).toBe(to);
});

test("VH.2 timeline: the tier control answers the FIRST click after a drag ends", async ({
  page,
}) => {
  // VH.2.3: dnd-kit arms a document-level CAPTURE listener that swallows every
  // `click` for 50ms after a drag ends (`AbstractPointerSensor.detach` →
  // `setTimeout(this.documentListeners.removeAll, 50)`). The tier buttons bound
  // only `onClick`, so the FIRST click on a tier button right after a drag did
  // nothing — the second one switched the tier.
  //
  // The pin HOLDS that 50ms timeout, so the suppression is deterministically in
  // effect instead of racing a window: a click that landed after the window
  // would pass vacuously. The hold is ASSERTED below, so the pin proves the
  // suppression was armed and its RED is attributable.
  await page.addInitScript(() => {
    const real = window.setTimeout.bind(window);
    const held: { fn: TimerHandler; args: unknown[] }[] = [];
    (window as unknown as { __heldTimeouts: typeof held }).__heldTimeouts = held;
    window.setTimeout = ((fn: TimerHandler, ms?: number, ...args: unknown[]) => {
      if (ms === 50) {
        held.push({ fn, args });
        return 0;
      }
      return real(fn, ms, ...args);
    }) as typeof window.setTimeout;
  });

  await seedFixtures(page);
  const week = weekDates();
  const from = week[1]!;
  const to = week[3]!;
  await apiCreateNode(page, { title: "拖拽节点", kind: "task", plainDate: from });
  await page.goto("/prototype");
  await openTimeline(page);
  // The 1h tier, so the day-granular drag can cross two days.
  await useOverviewTier(page);
  await scrollTimelineDayIntoView(page, from);
  const widthAt1h = (await track(page).boundingBox())!.width;

  const moved = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    await barDragPoint(page, "拖拽节点"),
    await dayDropPoint(page, "拖拽节点", to),
  );
  expect((await moved).ok()).toBe(true);
  // The drag really happened — the bar is on screen after the move.
  await expect(rowBar(page, "拖拽节点")).toBeVisible();

  // dnd-kit's post-drag click suppression is armed: exactly ONE 50ms timeout
  // was held — the removal of the document's click listener.
  const held = await page.evaluate(
    () => (window as unknown as { __heldTimeouts: unknown[] }).__heldTimeouts.length,
  );
  expect(held).toBe(1);

  // ONE click on a tier button — no second click.
  await tierControl(page).getByRole("button", { name: "15分钟" }).click();

  // The FIRST click answered: the tier changed. A non-retrying read, so an
  // unanswered click is an ASSERTION failure and not a timeout.
  const widthAfter = (await track(page).boundingBox())!.width;
  expect(widthAfter).toBeCloseTo(widthAt1h * 4, 0);
});

test("VH.2 timeline: a right-click on a tier button does not switch the tier", async ({
  page,
}) => {
  // VH.2.3 (repair round): the tier commits on an ACTIVATION, and a
  // secondary-button gesture is not one. The browser dispatches `auxclick`
  // for a non-primary button and NEVER a `click`, so no activation happens at
  // all — the tier must stay where it is.
  await seedFixtures(page);
  await page.goto("/prototype");
  await openTimeline(page);

  const control = tierControl(page);
  const before = await pressedTiers(control);
  // The default tier is the 30min one — the state the gesture must not change.
  expect(before[strings.timelineView.tierNames["30min"]]).toBe("true");

  const target = control.getByRole("button", { name: strings.timelineView.tierNames["15min"] });
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down({ button: "right" });
  await page.mouse.up({ button: "right" });
  await settle(page);

  // EVERY tier button, compared: the gesture changed no tier at all.
  expect(await pressedTiers(control)).toEqual(before);
});

test("VH.2 timeline: a press-and-drag-away from a tier button does not switch the tier", async ({
  page,
}) => {
  // VH.2.3 (repair round): a press that is dragged AWAY from the button and
  // released elsewhere is not an activation either — the browser dispatches
  // that click to the COMMON ANCESTOR of the press and the release, never to
  // the button, so the tier must stay where it is.
  await seedFixtures(page);
  await page.goto("/prototype");
  await openTimeline(page);

  const control = tierControl(page);
  const before = await pressedTiers(control);
  expect(before[strings.timelineView.tierNames["30min"]]).toBe("true");

  const target = control.getByRole("button", { name: strings.timelineView.tierNames["15min"] });
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  // The pointer LEAVES the button before the release: it ends on the header's
  // month title, a plain span that activates nothing.
  const title = await page.locator(".month-title").boundingBox();
  await page.mouse.move(
    (title?.x ?? 0) + (title?.width ?? 0) / 2,
    (title?.y ?? 0) + (title?.height ?? 0) / 2,
    { steps: 12 },
  );
  await page.mouse.up();
  await settle(page);

  // EVERY tier button, compared: the gesture changed no tier at all.
  expect(await pressedTiers(control)).toEqual(before);
});

test("011.2 timeline: dragging a timed bar moves its start instant, the duration preserved (persisted, undoable)", async ({
  page,
}) => {
  // 011.2 REPLACES the 006.2 pin "dragging a timed bar to another day keeps
  // its time range": the human's 挂钟拖拽 decision — the bar's start follows
  // the POINTER on the wall clock, snapped to the currently selected tier,
  // and the DURATION rides along (the end moves by the same delta). The old
  // pin asserted the day-granularity behaviour this unit reverses.
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "挂钟拖拽",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "11:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  // The axis opens on the current day; the bar's own day is scrolled into
  // view so the whole gesture stays on the visible axis.
  await scrollTimelineDayIntoView(page, today);

  // The drop target: 11:07 on the axis — OFF the 30-minute grid, so the
  // result proves the tier snap and not a raw pointer reading.
  const dropX = await minuteX(page, "挂钟拖拽", today, 11 * 60 + 7);
  const barBox = (await bar(page, "挂钟拖拽").boundingBox())!;

  const moved = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    // The bar's body — clear of both edge handles.
    { x: barBox.x + 16, y: barBox.y + barBox.height / 2, width: 0, height: 0 },
    { x: dropX, y: barBox.y + barBox.height / 2, width: 0, height: 0 },
  );
  await moved;

  let item = await stateItem(page, "挂钟拖拽");
  expect(item?.plainDate).toBe(today);
  // The start follows the pointer, snapped to the tier's interval.
  expect(item?.startsAt).toBe("11:00");
  // The two-hour duration is preserved — the end moved by the same delta.
  expect(item?.endsAt).toBe("13:00");

  // It is undoable — the undo restores the dates AND the times. (The undo
  // stack lives in the page, so this happens BEFORE the reload.)
  const undoPersisted = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await undoPersisted;
  item = await stateItem(page, "挂钟拖拽");
  expect(item?.plainDate).toBe(today);
  expect(item?.startsAt).toBe("09:00");
  expect(item?.endsAt).toBe("11:00");

  // And the change is canonical: it survives a reload.
  const dragPersisted = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    { x: barBox.x + 16, y: barBox.y + barBox.height / 2, width: 0, height: 0 },
    { x: dropX, y: barBox.y + barBox.height / 2, width: 0, height: 0 },
  );
  await dragPersisted;
  await page.reload();
  await openTimeline(page);
  await expect(rowBar(page, "挂钟拖拽")).toBeVisible();
  item = await stateItem(page, "挂钟拖拽");
  expect(item?.startsAt).toBe("11:00");
  expect(item?.endsAt).toBe("13:00");
});

test("006.2 timeline: clicking a bar selects it; the inspector shows the item", async ({
  page,
}) => {
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, { title: "检查目标", kind: "task", plainDate: today });
  await page.goto("/prototype");
  await openTimeline(page);

  await bar(page, "检查目标").click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  await expect(inspector.getByLabel("标题")).toHaveValue("检查目标");
});

// ── 007.2 multi-day spans ────────────────────────────────────────────────

test("011.1 timeline: an untimed Wed–Fri span renders ONE bar covering exactly 3 day segments", async ({
  page,
}) => {
  // 011.1 re-points the 007.2 span pin from the DAY CELLS to the AXIS
  // INSTANTS: the bar runs from Wednesday's 00:00 to Friday's 24:00 on the one
  // continuous axis. The clipping semantics are unchanged.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "周三至周五",
    kind: "task",
    plainDate: week[2]!,
    endsDate: week[4]!,
  });
  await page.goto("/prototype");
  await openTimeline(page);

  await expect(bar(page, "周三至周五")).toHaveCount(1);
  const barBox = (await bar(page, "周三至周五").boundingBox())!;
  const trackBox = (await track(page).boundingBox())!;
  const dayWidth = trackBox.width / 7;
  // The single bar starts at Wednesday's 00:00 and ends at Friday's 24:00.
  expect(Math.abs(barBox.x - (trackBox.x + 2 * dayWidth))).toBeLessThanOrEqual(2);
  expect(Math.abs(barBox.x + barBox.width - (trackBox.x + 5 * dayWidth))).toBeLessThanOrEqual(2);
  // True start/end inside the week: no squared continuation edges.
  await expect(bar(page, "周三至周五")).not.toHaveClass(/timeline-bar-cont-/);
});

test("011.1 timeline: a timed span clips the first day from startsAt and the last to endsAt", async ({
  page,
}) => {
  // 011.1 re-points the 007.2 span pin to the AXIS INSTANTS: Wednesday 12:00
  // is the Wednesday segment's midpoint, Friday 18:00 is three quarters of the
  // Friday segment.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "定时跨度",
    kind: "task",
    plainDate: week[2]!,
    endsDate: week[4]!,
    startsAt: "12:00",
    endsAt: "18:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const barBox = (await bar(page, "定时跨度").boundingBox())!;
  const trackBox = (await track(page).boundingBox())!;
  const dayWidth = trackBox.width / 7;
  expect(Math.abs(barBox.x - (trackBox.x + 2.5 * dayWidth))).toBeLessThanOrEqual(3);
  expect(Math.abs(barBox.x + barBox.width - (trackBox.x + 4.75 * dayWidth))).toBeLessThanOrEqual(3);
});

test("011.1 timeline: a span partially outside the week shows only the visible portion (squared continuation ends)", async ({
  page,
}) => {
  // 011.1 re-points the 007.2 span pin to the AXIS ENDS: a span that starts
  // before the week is clipped to the axis's left edge, one that ends after it
  // is clipped to the axis's right edge, and both keep their squared
  // continuation end.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "上周开始",
    kind: "task",
    plainDate: shiftIso(week[0]!, -2),
    endsDate: week[2]!,
  });
  await apiCreateNode(page, {
    title: "下周结束",
    kind: "task",
    plainDate: week[5]!,
    endsDate: shiftIso(week[6]!, 2),
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const trackBox = (await track(page).boundingBox())!;
  const dayWidth = trackBox.width / 7;

  // Starts before Monday: visible from the axis's left edge, left end squared.
  const beforeBar = (await bar(page, "上周开始").boundingBox())!;
  expect(Math.abs(beforeBar.x - trackBox.x)).toBeLessThanOrEqual(2);
  expect(Math.abs(beforeBar.x + beforeBar.width - (trackBox.x + 3 * dayWidth))).toBeLessThanOrEqual(2);
  await expect(bar(page, "上周开始")).toHaveClass(/timeline-bar-cont-before/);

  // Ends after Sunday: visible through the axis's right edge, right end squared.
  const afterBar = (await bar(page, "下周结束").boundingBox())!;
  expect(Math.abs(afterBar.x - (trackBox.x + 5 * dayWidth))).toBeLessThanOrEqual(2);
  expect(Math.abs(afterBar.x + afterBar.width - (trackBox.x + 7 * dayWidth))).toBeLessThanOrEqual(2);
  await expect(bar(page, "下周结束")).toHaveClass(/timeline-bar-cont-after/);
});

test("007.2 timeline: dragging a spanning bar shifts the whole span preserving length (undoable)", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "跨度拖拽",
    kind: "task",
    plainDate: week[2]!,
    endsDate: week[4]!,
  });
  await page.goto("/prototype");
  await openTimeline(page);

  // Drag the bar body so the pointer lands on Friday: the whole Wed–Fri span
  // shifts +2 days to Fri–Sun.
  // 011.1: the axis opens on the current day, so the bar's start day is
  // scrolled into view before the drag starts.
  await useOverviewTier(page);
  await scrollTimelineDayIntoView(page, week[2]!);
  const moved = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    await barDragPoint(page, "跨度拖拽"),
    await dayDropPoint(page, "跨度拖拽", week[4]!),
  );
  await moved;
  let item = await stateItem(page, "跨度拖拽");
  expect(item?.plainDate).toBe(week[4]);
  expect(item?.endsDate).toBe(week[6]);

  // Ctrl+Z restores both dates.
  const undoPersisted = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await undoPersisted;
  item = await stateItem(page, "跨度拖拽");
  expect(item?.plainDate).toBe(week[2]);
  expect(item?.endsDate).toBe(week[4]);

  // The move is canonical: drag again and reload.
  const dragPersisted = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await bar(page, "跨度拖拽").boundingBox())!,
    (await dayCell(page, "跨度拖拽", week[4]!).boundingBox())!,
  );
  await dragPersisted;
  await page.reload();
  await openTimeline(page);
  await expect(bar(page, "跨度拖拽")).toBeVisible();
  item = await stateItem(page, "跨度拖拽");
  expect(item?.plainDate).toBe(week[4]);
  expect(item?.endsDate).toBe(week[6]);
});

test("007.2 timeline: right-edge resize extends a span; shrink to one day clears endsDate (undoable)", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "右缘调整",
    kind: "task",
    plainDate: week[2]!,
    endsDate: week[4]!,
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const handle = bar(page, "右缘调整").getByTestId("timeline-resize-right");
  await expect(handle).toBeVisible();

  // 011.1: the resize stays DAY-GRANULAR (011.2 owns the tick-granular
  // resize) — only the axis geometry moved, so the pin still holds. The axis
  // opens on the current day, so the handle's day is scrolled into view.
  await useOverviewTier(page);
  await scrollTimelineDayIntoView(page, week[5]!);

  // Extend Fri → Sat. The handle sits on the Saturday cell's left edge, so
  // the drop lands just inside that cell.
  const extended = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await handle.boundingBox())!,
    await dayDropPoint(page, "右缘调整", week[5]!, 100),
  );
  await extended;
  let item = await stateItem(page, "右缘调整");
  expect(item?.plainDate).toBe(week[2]);
  expect(item?.endsDate).toBe(week[5]);

  // Undo restores Friday.
  const undoPersisted = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await undoPersisted;
  item = await stateItem(page, "右缘调整");
  expect(item?.endsDate).toBe(week[4]);

  // Shrink back to the start day: endsDate clears (single-day again).
  const cleared = page.waitForResponse(isMovePut);
  // 011.1: the handle is three days to the right of the span's start day, so
  // the axis is scrolled to the start day's RIGHT edge — the closest point of
  // that cell to the handle — and the drop lands there. Both ends of the
  // gesture stay on the visible axis.
  await scrollTimelineDayEndIntoView(page, week[2]!);
  await dragTo(
    page,
    (await bar(page, "右缘调整").getByTestId("timeline-resize-right").boundingBox())!,
    await dayDropEndPoint(page, "右缘调整", week[2]!),
  );
  await cleared;
  item = await stateItem(page, "右缘调整");
  expect(item?.plainDate).toBe(week[2]);
  expect(item?.endsDate).toBeUndefined();
});

test("007.2 timeline: left-edge resize moves the span start (undoable)", async ({ page }) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "左缘调整",
    kind: "task",
    plainDate: week[2]!,
    endsDate: week[4]!,
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const handle = bar(page, "左缘调整").getByTestId("timeline-resize-left");
  await expect(handle).toBeVisible();

  // 011.1: day-granular resize, unchanged (011.2 owns the tick-granular
  // resize). The axis opens on the current day, so the span's start day is
  // scrolled into view before the handle is dragged.
  await useOverviewTier(page);
  await scrollTimelineDayIntoView(page, week[1]!);

  // Move the start Wednesday → Tuesday; the Friday end stays.
  const resized = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await handle.boundingBox())!,
    await dayDropPoint(page, "左缘调整", week[1]!),
  );
  await resized;
  let item = await stateItem(page, "左缘调整");
  expect(item?.plainDate).toBe(week[1]);
  expect(item?.endsDate).toBe(week[4]);

  const undoPersisted = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await undoPersisted;
  item = await stateItem(page, "左缘调整");
  expect(item?.plainDate).toBe(week[2]);
  expect(item?.endsDate).toBe(week[4]);
});

test("007.2 timeline: right-edge resize on a single-day date-level item creates a span", async ({
  page,
}) => {
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, { title: "单日扩展", kind: "task", plainDate: week[1]! });
  await page.goto("/prototype");
  await openTimeline(page);

  const handle = bar(page, "单日扩展").getByTestId("timeline-resize-right");
  await expect(handle).toBeVisible();
  // 011.1: day-granular resize, unchanged. The axis opens on the current day,
  // so the item's day is scrolled into view before the handle is dragged.
  await useOverviewTier(page);
  await scrollTimelineDayIntoView(page, week[1]!);
  const created = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    (await handle.boundingBox())!,
    await dayDropPoint(page, "单日扩展", week[3]!),
  );
  await created;
  const item = await stateItem(page, "单日扩展");
  expect(item?.plainDate).toBe(week[1]);
  expect(item?.endsDate).toBe(week[3]);
  await expect(bar(page, "单日扩展")).toHaveCount(1);
});

test("011.2 timeline: a time_block exposes edge handles and an edge drag snaps to the tier", async ({
  page,
}) => {
  // 011.2 REPLACES the 007.2 pin "a time_block bar has no timeline resize
  // handles": a TIMED item — a `time_block` included — exposes edge handles,
  // and an edge drag moves that edge along the wall clock, snapped to the
  // tier (acceptance 6). The old pin asserted the behaviour this unit
  // reverses.
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "块手柄",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);

  const target = bar(page, "块手柄");
  await expect(target.getByTestId("timeline-resize-left")).toBeVisible();
  await expect(target.getByTestId("timeline-resize-right")).toBeVisible();

  // The right edge dragged to 11:10 — OFF the 30-minute grid, so the result
  // proves the tier snap.
  const handleBox = (await target.getByTestId("timeline-resize-right").boundingBox())!;
  const dropX = await minuteX(page, "块手柄", today, 11 * 60 + 10);
  const resized = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    handleBox,
    { x: dropX, y: handleBox.y + handleBox.height / 2, width: 0, height: 0 },
  );
  await resized;

  let item = await stateItem(page, "块手柄");
  expect(item?.startsAt).toBe("09:00");
  expect(item?.endsAt).toBe("11:00");
  expect(item?.plainDate).toBe(today);

  // It is undoable — the undo restores the times. (The undo stack lives in
  // the page, so this happens BEFORE the reload.)
  const undoPersisted = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await undoPersisted;
  item = await stateItem(page, "块手柄");
  expect(item?.startsAt).toBe("09:00");
  expect(item?.endsAt).toBe("10:00");

  // And the change is canonical: it survives a reload.
  const handleBox2 = (await bar(page, "块手柄").getByTestId("timeline-resize-right").boundingBox())!;
  const resizedAgain = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    handleBox2,
    { x: dropX, y: handleBox2.y + handleBox2.height / 2, width: 0, height: 0 },
  );
  await resizedAgain;
  await page.reload();
  await openTimeline(page);
  item = await stateItem(page, "块手柄");
  expect(item?.endsAt).toBe("11:00");
});

test("011.2 timeline: a date-level item keeps its day-granularity drag", async ({ page }) => {
  // 011.2 acceptance 5: a date-level item gains no time of day — its drag
  // stays day-granular, and it keeps no time range at all.
  await seedFixtures(page);
  const week = weekDates();
  const from = week[1]!;
  const to = week[3]!;
  await apiCreateNode(page, { title: "日期拖拽", kind: "task", plainDate: from });
  await page.goto("/prototype");
  await openTimeline(page);

  await useOverviewTier(page);
  await scrollTimelineDayIntoView(page, from);

  const moved = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    await barDragPoint(page, "日期拖拽"),
    await dayDropPoint(page, "日期拖拽", to),
  );
  await moved;

  const item = await stateItem(page, "日期拖拽");
  expect(item?.plainDate).toBe(to);
  expect(item?.startsAt).toBeUndefined();
  expect(item?.endsAt).toBeUndefined();
});

test("011.2 timeline: dragging a multi-day span shifts it as a whole (length in days and time of day preserved)", async ({
  page,
}) => {
  // 011.2 acceptance 7: a span still works — both endpoints move by the same
  // wall-clock delta, so its length in days AND its time of day are
  // preserved.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "跨度挂钟",
    kind: "task",
    plainDate: week[2]!,
    endsDate: week[4]!,
    startsAt: "12:00",
    endsAt: "18:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);

  await useOverviewTier(page);
  await scrollTimelineDayIntoView(page, week[2]!);
  const moved = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    await barDragPoint(page, "跨度挂钟"),
    await dayDropPoint(page, "跨度挂钟", week[4]!),
  );
  await moved;

  const item = await stateItem(page, "跨度挂钟");
  // Both endpoints moved by the same two days…
  expect(item?.plainDate).toBe(week[4]);
  expect(item?.endsDate).toBe(week[6]);
  // …and the span kept its time of day.
  expect(item?.startsAt).toBe("12:00");
  expect(item?.endsAt).toBe("18:00");
});

test("VH.1 timeline: a timed multi-day span's edge resize is tier-granular", async ({
  page,
}) => {
  // VH.1: the human's 2026-10-23 ruling ("a timed span's exact times stay
  // editable through the tier-granular edge handles") and the truth layer's
  // "A timed span's edge resize is tick-granular"
  // (`openspec/specs/timeline-view/spec.md`). The e2e suite covered a
  // same-day `time_block`'s edge and a multi-day span's DRAG; no timed span's
  // EDGE was pinned.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  // A timed span that starts LATE in its first day — the case where the
  // one-tick minimum duration and the span's day anchoring meet.
  await apiCreateNode(page, {
    title: "定时跨度",
    kind: "task",
    plainDate: week[1]!,
    endsDate: week[2]!,
    startsAt: "23:45",
    endsAt: "18:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);

  const target = bar(page, "定时跨度");
  await expect(target.getByTestId("timeline-resize-left")).toBeVisible();
  await expect(target.getByTestId("timeline-resize-right")).toBeVisible();

  // 1. The edge moves along the WALL CLOCK, snapped to the currently selected
  //    tier: the right edge dragged to 03:35 — OFF the 30-minute grid — lands
  //    on 03:30, and the end's day becomes the span's last day.
  //    03:35 and not 03:40: `snapToTier` rounds to the NEAREST 30-minute
  //    gridline, so the decisive boundary is 03:45. 03:35 sits 10 minutes
  //    (2.67 CSS px at the 8px grid step) below that boundary — twice the
  //    margin 03:40 had — and is still 5 minutes off the 03:30 gridline, so
  //    the snap itself stays proven.
  await scrollTimelineDayIntoView(page, week[2]!);
  const handleBox = (await target.getByTestId("timeline-resize-right").boundingBox())!;
  const dropX = await minuteX(page, "定时跨度", week[3]!, 3 * 60 + 35);
  const resized = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    handleBox,
    { x: dropX, y: handleBox.y + handleBox.height / 2, width: 0, height: 0 },
  );
  await resized;

  let item = await stateItem(page, "定时跨度");
  // The start stays on the span's first day and the other edge is untouched.
  expect(item?.plainDate).toBe(week[1]);
  expect(item?.startsAt).toBe("23:45");
  // The end's day moved to the drop's day — the end is on the span's last day.
  expect(item?.endsDate).toBe(week[3]);
  // And its TIME moved along the wall clock, snapped to the 30-minute tier.
  expect(item?.endsAt).toBe("03:30");

  // 2. The one-tick minimum duration: the right edge dragged back onto the
  //    span's own first day stops exactly one tier interval after the start.
  //    The axis is scrolled so that the drop point clears the fixed label
  //    column — the gesture's two ends must both be reachable on the axis.
  await scrollTimelineDayEndIntoView(page, week[1]!, 40);
  const handleBox2 = (
    await bar(page, "定时跨度").getByTestId("timeline-resize-right").boundingBox()
  )!;
  const clampX = await minuteX(page, "定时跨度", week[1]!, 23 * 60);
  const clamped = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    handleBox2,
    { x: clampX, y: handleBox2.y + handleBox2.height / 2, width: 0, height: 0 },
  );
  await clamped;

  item = await stateItem(page, "定时跨度");
  expect(item?.plainDate).toBe(week[1]);
  expect(item?.startsAt).toBe("23:45");
  expect(item?.endsDate).toBe(week[2]);
  // 23:45 + one 30-minute tick = 00:15 the next day: the end may not come
  // within one tick of the start.
  expect(item?.endsAt).toBe("00:15");
  expect(durationMinutes(item!.startsAt!, item!.endsAt!)).toBe(30);
});

test("011.2 a11y: the timeline's rows live in a rowgroup and the empty state sits outside it", async ({
  page,
}) => {
  // 011.2 carries the deferred F-1 ARIA repair from the 011.1 trust audit:
  // 011.1 moved the header row inside `.timeline-body`, so the columnheaders'
  // required row/grid ancestry now runs through a roleless wrapper. The
  // standards-correct fix is `role="rowgroup"` on `.timeline-body` — with the
  // empty state moved OUT of it, because a rowgroup holding no rows trips
  // `aria-required-children`.
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, { title: "行组目标", kind: "task", plainDate: today });
  await page.goto("/prototype");
  const region = await openTimeline(page);

  // The scrollport is a rowgroup, and the rows are inside it.
  await expect(page.locator(".timeline-body")).toHaveAttribute("role", "rowgroup");
  await expect(page.locator(".timeline-body [role='row']").first()).toBeVisible();

  // The empty state is a SIBLING of the rowgroup, never a child of it.
  await region.getByRole("button", { name: "下周" }).click();
  await expect(page.getByText("本周没有已排期的事项")).toBeVisible();
  expect(await page.locator(".timeline-body .timeline-empty").count()).toBe(0);
  await expect(page.locator(".timeline-grid > .timeline-empty")).toBeVisible();
});

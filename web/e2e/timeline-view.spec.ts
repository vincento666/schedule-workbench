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
): Promise<{ id: string }> {
  const res = await page.request.post("/api/items", {
    data: { projectId: "alpha", ...input },
  });
  if (!res.ok()) {
    throw new Error(`create node failed: ${await res.text()}`);
  }
  const body = (await res.json()) as { item: { id: string } };
  return body.item;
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

// ── 011.3 the landing ghost ───────────────────────────────────────────────

/**
 * The finest tier — the 15-minute grid (011.1's tier control). It is the tier
 * whose snap differs from the DEFAULT 30-minute grid for the minutes 011.3's
 * pins use, so a ghost label proves WHICH tier the ghost resolved against.
 */
async function useFineTier(page: Page): Promise<void> {
  await tierControl(page).getByRole("button", { name: "15分钟" }).click();
}

/**
 * 011.3: a drag that PAUSES mid-gesture. The landing ghost exists only while
 * the pointer is down, so a pin that reads it has to look between the press
 * and the release — `dragTo` cannot do that.
 */
async function dragAndHold(
  page: Page,
  from: { x: number; y: number },
  to: { x: number; y: number },
): Promise<void> {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
}

test("011.3 timeline: a timed bar's whole-bar drag shows a landing ghost whose visible label is the drop's own resolution", async ({
  page,
}) => {
  // 011.3 acceptance 1, 2 and 6: while a TIMED bar is dragged as a whole, the
  // timeline shows a GHOST of where it would land, carrying a VISIBLE
  // `HH:mm–HH:mm` label — the axis draws no tick marks and no tick labels
  // (011.1), so the label is the only place the exact landing minute can be
  // read. The ghost's placement comes from the SAME resolution the drop uses
  // (`resolveTimelineTarget` + `timelineDragResult` with the currently
  // selected tier) and NEVER from dnd-kit's one-render-stale `over`
  // (004.UAT R4 item 3), so the label and the committed times agree BY
  // CONSTRUCTION.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "落点幽灵",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "11:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  // The finest tier: its 15-minute grid and the default 30-minute grid snap
  // 13:20 differently (13:15 vs 13:30), so the label below proves the ghost
  // resolved against the CURRENTLY SELECTED tier.
  await useFineTier(page);
  await scrollTimelineDayIntoView(page, today);

  const barBox = (await bar(page, "落点幽灵").boundingBox())!;
  // The drop target: 13:20 — OFF the 15-minute grid, so the label proves the
  // tier's snap and not a raw pointer reading.
  const dropX = await minuteX(page, "落点幽灵", today, 13 * 60 + 20);

  await dragAndHold(
    page,
    // The bar's body — clear of both edge handles.
    { x: barBox.x + 16, y: barBox.y + barBox.height / 2 },
    { x: dropX, y: barBox.y + barBox.height / 2 },
  );

  const ghost = page.getByTestId("timeline-drag-ghost");
  await expect(ghost).toHaveCount(1);
  // The ghost is NOT a bar: it is hidden from the accessibility tree and it
  // carries its own testid (011's acceptance item 13 counts the bars).
  await expect(ghost).toHaveAttribute("aria-hidden", "true");
  // The label is a VISIBLE TEXT NODE — not a tooltip, not a `title`
  // attribute, not an `aria-label`.
  const label = ghost.locator(".timeline-drag-ghost-label");
  await expect(label).toBeVisible();
  await expect(label).toHaveText("13:15–15:15");
  // The ghost's geometry is the landing's geometry: the 15-minute tier snaps
  // 13:20 to 13:15, and the ghost sits exactly there on the axis.
  const ghostBox = (await ghost.boundingBox())!;
  const landingX = await minuteX(page, "落点幽灵", today, 13 * 60 + 15);
  expect(Math.abs(ghostBox.x - landingX)).toBeLessThanOrEqual(2);

  // The drop IS the ghost: the committed times equal the label the user read.
  const labelText = (await label.textContent())!;
  const [labelStart, labelEnd] = labelText.split("–");
  const moved = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await moved;
  await settle(page);
  const item = await stateItem(page, "落点幽灵");
  expect(item?.plainDate).toBe(today);
  expect(item?.startsAt).toBe(labelStart);
  expect(item?.endsAt).toBe(labelEnd);
});

test("011.3 timeline: the landing ghost is not a bar, and it is gone when the drag ends", async ({
  page,
}) => {
  // 011.3 acceptance 3: the ghost does not change the number of rendered bars
  // (011's acceptance item 13 counts them), it carries `aria-hidden="true"`
  // and its OWN `data-testid`, and it is gone when the drag ends — on a DROP
  // and on a CANCEL (Esc).
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "幽灵身份",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "11:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);

  const barsBefore = await page.getByTestId("timeline-bar").count();
  const barBox = (await bar(page, "幽灵身份").boundingBox())!;
  const dropX = await minuteX(page, "幽灵身份", today, 13 * 60 + 20);
  const ghost = page.getByTestId("timeline-drag-ghost");

  // 1. The CANCEL: Esc ends the drag, and the ghost goes with it.
  await dragAndHold(
    page,
    { x: barBox.x + 16, y: barBox.y + barBox.height / 2 },
    { x: dropX, y: barBox.y + barBox.height / 2 },
  );
  await settle(page);
  // The ghost is NOT a bar: the rendered bar count is unchanged while the
  // ghost is on the axis, and the ghost carries its OWN testid. (The count is
  // read, not polled — a locator that waits for a missing element would hide
  // which of the two claims broke.)
  expect(await page.getByTestId("timeline-bar").count()).toBe(barsBefore);
  expect(await ghost.count()).toBe(1);
  await expect(ghost).toHaveAttribute("aria-hidden", "true");
  await page.keyboard.press("Escape");
  await settle(page);
  expect(await ghost.count()).toBe(0);
  await page.mouse.up();

  // 2. The DROP: the ghost goes away there too.
  await dragAndHold(
    page,
    { x: barBox.x + 16, y: barBox.y + barBox.height / 2 },
    { x: dropX, y: barBox.y + barBox.height / 2 },
  );
  await settle(page);
  expect(await ghost.count()).toBe(1);
  const moved = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await moved;
  await settle(page);
  expect(await ghost.count()).toBe(0);
  // And the bar count is unchanged by the whole gesture.
  expect(await page.getByTestId("timeline-bar").count()).toBe(barsBefore);
});

test("011.3 timeline: the landing ghost's day comes from the pointer, not from dnd-kit's stale over", async ({
  page,
}) => {
  // 011.3 acceptance 2, second half: the ghost's placement comes from the
  // SAME resolution the drop uses — the pointer hit-test against the axis
  // (`resolveTimelineTarget`) — and NEVER from dnd-kit's `over`, which fires
  // one render stale (004.UAT R4 item 3). The gesture here crosses a DAY
  // boundary on its LAST move, so the stale `over` still names the PREVIOUS
  // day while the pointer is already on the next one: a ghost resolved from
  // `over` would land on the wrong day.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "指针落点",
    kind: "time_block",
    plainDate: week[0]!,
    startsAt: "09:00",
    endsAt: "17:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  // The overview tier: a whole week nearly fits, so the gesture can cross
  // from Monday into Tuesday on the visible axis.
  await useOverviewTier(page);
  await scrollTimelineDayIntoView(page, week[0]!);

  const barBox = (await bar(page, "指针落点").boundingBox())!;
  // The drop target: Tuesday 00:10 — the 1h tier snaps it to 00:00, so the
  // landing is Tuesday's own midnight and the ghost must sit at Tuesday's
  // left edge.
  const dropX = await minuteX(page, "指针落点", week[1]!, 10);

  await dragAndHold(
    page,
    { x: barBox.x + 16, y: barBox.y + barBox.height / 2 },
    { x: dropX, y: barBox.y + barBox.height / 2 },
  );

  const ghost = page.getByTestId("timeline-drag-ghost");
  await expect(ghost).toHaveCount(1);
  const ghostBox = (await ghost.boundingBox())!;
  const landingX = await minuteX(page, "指针落点", week[1]!, 0);
  expect(Math.abs(ghostBox.x - landingX)).toBeLessThanOrEqual(2);
  // The drop lands on the SAME day the ghost showed.
  const moved = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await moved;
  await settle(page);
  const item = await stateItem(page, "指针落点");
  expect(item?.plainDate).toBe(week[1]);
  expect(item?.startsAt).toBe("00:00");
  expect(item?.endsAt).toBe("08:00");
});

test("011.3 timeline: a date-level bar's drag shows no timed landing ghost", async ({ page }) => {
  // 011.3 acceptance 5, first half: the human's phrase limits this unit to
  // "非天时间活动块" — a DATE-LEVEL bar (no `startsAt`) gets NO timed landing
  // ghost, and its day-granularity drag stays exactly what it was.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, { title: "日级幽灵", kind: "task", plainDate: week[0]! });
  await page.goto("/prototype");
  await openTimeline(page);
  await useOverviewTier(page);
  await scrollTimelineDayIntoView(page, week[0]!);

  await dragAndHold(
    page,
    await barDragPoint(page, "日级幽灵"),
    await dayDropPoint(page, "日级幽灵", week[1]!),
  );

  // No timed landing ghost for a date-level bar.
  expect(await page.getByTestId("timeline-drag-ghost").count()).toBe(0);

  // …and the drag itself is unchanged: the bar still moves by whole days.
  const moved = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await moved;
  await settle(page);
  const item = await stateItem(page, "日级幽灵");
  expect(item?.plainDate).toBe(week[1]);
  expect(item?.startsAt).toBeUndefined();
  expect(item?.endsAt).toBeUndefined();
});

test("011.3 timeline: a multi-day timed span's ghost shows the landing day while its label keeps the span's own time range", async ({
  page,
}) => {
  // 011.3 acceptance 5, second half: a multi-day timed span shifts as a
  // WHOLE — its time of day and its length in days are preserved — so its
  // ghost shows the landing DAY while the label keeps the span's OWN time
  // range. The ghost must never imply that a span's time of day moves.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const week = weekDates();
  await apiCreateNode(page, {
    title: "跨度幽灵",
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

  const barBox = (await bar(page, "跨度幽灵").boundingBox())!;
  // The drop target: 06:00 on Thursday — a time the span does NOT carry, so
  // a ghost that followed the pointer would show it.
  const dropX = await minuteX(page, "跨度幽灵", week[3]!, 6 * 60);

  await dragAndHold(
    page,
    { x: barBox.x + 16, y: barBox.y + barBox.height / 2 },
    { x: dropX, y: barBox.y + barBox.height / 2 },
  );

  const ghost = page.getByTestId("timeline-drag-ghost");
  await expect(ghost).toHaveCount(1);
  // The label keeps the SPAN'S OWN time range — the span's time of day does
  // not move.
  await expect(ghost.locator(".timeline-drag-ghost-label")).toHaveText("12:00–18:00");
  // …while the ghost itself sits on the LANDING DAY, at the span's own start
  // time.
  const ghostBox = (await ghost.boundingBox())!;
  const landingX = await minuteX(page, "跨度幽灵", week[3]!, 12 * 60);
  expect(Math.abs(ghostBox.x - landingX)).toBeLessThanOrEqual(2);

  // The drop agrees: the whole span shifted by one day, its times intact.
  const moved = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await moved;
  await settle(page);
  const item = await stateItem(page, "跨度幽灵");
  expect(item?.plainDate).toBe(week[3]);
  expect(item?.endsDate).toBe(week[5]);
  expect(item?.startsAt).toBe("12:00");
  expect(item?.endsAt).toBe("18:00");
});

test("011.3 timeline: the landing ghost writes nothing while the pointer moves", async ({ page }) => {
  // 011.3 acceptance 4: while the pointer moves, NO request is sent and the
  // workspace's items are unchanged — the only write happens at the drop.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "幽灵不写",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "11:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  // The finest tier — the same grid 011.3's first pin snaps against, so the
  // committed times below are the 15-minute tier's own.
  await useFineTier(page);
  await scrollTimelineDayIntoView(page, today);

  // A mutating-request log armed BEFORE the interaction — the only signal
  // that catches a REFUSED write, which would leave no state trace at all.
  const writes: string[] = [];
  page.on("request", (request) => {
    if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method())) {
      writes.push(`${request.method()} ${request.url()}`);
    }
  });

  const barBox = (await bar(page, "幽灵不写").boundingBox())!;
  const dropX = await minuteX(page, "幽灵不写", today, 13 * 60 + 20);
  await dragAndHold(
    page,
    { x: barBox.x + 16, y: barBox.y + barBox.height / 2 },
    { x: dropX, y: barBox.y + barBox.height / 2 },
  );

  // The ghost is on the axis…
  await expect(page.getByTestId("timeline-drag-ghost")).toHaveCount(1);
  // …and NOTHING was written: no request left the page, and the item on disk
  // still carries its own times.
  expect(writes).toEqual([]);
  const during = await stateItem(page, "幽灵不写");
  expect(during?.plainDate).toBe(today);
  expect(during?.startsAt).toBe("09:00");
  expect(during?.endsAt).toBe("11:00");

  // The drop is the one and only write.
  const moved = page.waitForResponse(isMovePut);
  await page.mouse.up();
  await moved;
  await settle(page);
  expect(writes.length).toBe(1);
  const after = await stateItem(page, "幽灵不写");
  expect(after?.startsAt).toBe("13:15");
  expect(after?.endsAt).toBe("15:15");
});

test("011.3 timeline: the landing ghost's label is not covered by the dragged bar", async ({
  page,
}) => {
  // 011.3's repair round, F-1: the ghost's label must be READABLE while the
  // drag is in flight. dnd-kit's DragOverlay renders the dragged chip as a
  // DIRECT CHILD of `<body>` with `position: fixed; z-index: 999`, and the
  // label used to lose BOTH halves of "covered": the chip painted over it
  // (z-index 5 < 999), and the label inherited the ghost's
  // `pointer-events: none`, so it was not hit-testable at all. This pin
  // MEASURES both halves instead of assuming them: `document.elementFromPoint`
  // at the label's own centre must return the label, and a 105-point grid
  // over the label's own rect must hit the label at every point.
  //
  // The 15-minute tier is what makes the criterion DISCRIMINATING: with the
  // same title and the same drop point the overlay chip measured 64px wide on
  // the 15-minute grid and 32px on the default 30-minute one (measured
  // 2026-11-16) — the chip's width follows the TIER, not the title, so only
  // the wider chip reaches the label's CENTRE, which is where this pin looks.
  // The title is long so the chip carries real text, not so that it widens.
  //
  // 011.3's repair round 2, F-3: the hit test alone cannot see an occluder
  // that paints over the label but is `pointer-events:none` — such an element
  // is skipped by `elementFromPoint`, so the label could stay covered while
  // these assertions kept passing. Section 3 below pins the OCCLUDER itself
  // (it overlaps the label AND it is hit-testable), which is what makes the
  // hit test above imply PAINT order instead of merely hit order.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "落点幽灵——一个刻意很长的标题，用来让拖拽块带上真实文字",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "11:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await useFineTier(page);
  await scrollTimelineDayIntoView(page, today);

  const barBox = (await bar(page, "落点幽灵——").boundingBox())!;
  const dropX = await minuteX(page, "落点幽灵——", today, 13 * 60 + 20);
  await dragAndHold(
    page,
    { x: barBox.x + 16, y: barBox.y + barBox.height / 2 },
    { x: dropX, y: barBox.y + barBox.height / 2 },
  );
  await settle(page);

  // The drag is in flight: the overlay chip IS on screen. Without this the
  // pin could pass for the wrong reason — because nothing was there to cover
  // the label.
  expect(await page.locator(".node-dragging").count()).toBeGreaterThan(0);
  const label = page.locator(".timeline-drag-ghost-label");
  await expect(label).toBeVisible();

  // 0. The label is ANCHORED at the ghost — it overlaps the landing
  //    position. Without this, the two assertions below could pass for the
  //    wrong reason: a label that is on top but parked nowhere near the
  //    landing says nothing about the landing minute.
  const ghost = page.getByTestId("timeline-drag-ghost");
  await expect(ghost).toHaveCount(1);
  const anchored = await page.evaluate(() => {
    const el = document.querySelector(".timeline-drag-ghost-label");
    const host = document.querySelector('[data-testid="timeline-drag-ghost"]');
    if (!el || !host) return null;
    const a = el.getBoundingClientRect();
    const b = host.getBoundingClientRect();
    return {
      intersects: a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top,
    };
  });
  expect(anchored?.intersects).toBe(true);

  // 1. The label is the TOPMOST element at its own centre.
  const centre = await page.evaluate(() => {
    const el = document.querySelector(".timeline-drag-ghost-label");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { isLabel: hit === el, hit: hit ? `${hit.tagName}.${hit.className}` : null };
  });
  expect(centre?.isLabel).toBe(true);

  // 2. …and at EVERY point of a 105-point grid over its own rect (inset past
  //    the label's rounded corners, so a transparent corner cannot pass for
  //    a covered pixel).
  const grid = await page.evaluate(() => {
    const el = document.querySelector(".timeline-drag-ghost-label");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const inset = 3;
    let inside = 0;
    let total = 0;
    const misses: string[] = [];
    for (let i = 0; i <= 14; i++) {
      for (let j = 0; j <= 6; j++) {
        const x = r.left + inset + ((r.width - 2 * inset) * i) / 14;
        const y = r.top + inset + ((r.height - 2 * inset) * j) / 6;
        const hit = document.elementFromPoint(x, y);
        total++;
        if (hit === el || (hit && el.contains(hit))) inside++;
        else if (misses.length < 3) misses.push(hit ? `${hit.tagName}.${hit.className}` : "null");
      }
    }
    return { inside, total, misses };
  });
  expect(grid?.total).toBe(105);
  expect(grid?.inside).toBe(grid?.total);

  // 3. The OCCLUDER is pinned as well — this is what lets the hit test above
  //    speak about PAINT order. `elementFromPoint` SKIPS `pointer-events:none`
  //    elements, so an occluder that covers the label but is transparent to
  //    the hit test would be invisible to assertions 1 and 2: they would keep
  //    passing while the label was covered. The inference "the label is the
  //    topmost hit-testable element over its own rect ⇒ the chip is not
  //    painted above the label" rests on TWO premises, and both are asserted
  //    here instead of being left to chance:
  //      (a) the dragged chip's rect really does overlap the label's rect —
  //          it IS an occluder of the label's area;
  //      (b) the chip is HIT-TESTABLE — a point inside the chip but outside
  //          the label hits the chip. If the chip were transparent to the hit
  //          test, "the label is topmost hit-testable" would say nothing about
  //          which of the two is painted on top, and this pin would have to be
  //          re-thought rather than silently keep passing.
  const occluder = await page.evaluate(() => {
    const el = document.querySelector(".timeline-drag-ghost-label");
    const chip = document.querySelector(".node-dragging");
    if (!el || !chip) return null;
    const r = el.getBoundingClientRect();
    const c = chip.getBoundingClientRect();
    const inChip = (x: number, y: number) =>
      x >= c.left && x <= c.right && y >= c.top && y <= c.bottom;
    const outsideLabel = (x: number, y: number) =>
      !(x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
    // A point inside the chip but OUTSIDE the label: there the hit test can
    // only reach the chip, so it answers "is the chip hit-testable at all?".
    const candidates = [
      { x: c.left + 2, y: c.top + c.height / 2 },
      { x: c.right - 2, y: c.top + c.height / 2 },
      { x: c.left + c.width / 2, y: c.top + 2 },
      { x: c.left + c.width / 2, y: c.bottom - 2 },
    ];
    const point = candidates.find((p) => inChip(p.x, p.y) && outsideLabel(p.x, p.y)) ?? null;
    const hit = point ? document.elementFromPoint(point.x, point.y) : null;
    return {
      overlaps: r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top,
      point,
      hitIsChip: Boolean(hit && (hit === chip || chip.contains(hit))),
      hit: hit ? `${hit.tagName}.${hit.className?.toString().slice(0, 48)}` : null,
    };
  });
  // (a) the chip really covers the label's area…
  expect(occluder?.overlaps).toBe(true);
  // …and (b) it is hit-testable, so assertions 1 and 2 are not blind to it.
  expect(occluder?.hitIsChip).toBe(true);
});

test("011.3 timeline: the landing ghost's label clears the 4.5:1 text-contrast bar in both themes", async ({
  page,
}) => {
  // 011.3's repair round 3 (Reviewer F-1): the label is the contract's ONLY
  // place the exact landing minute can be read — that is acceptance item 1's
  // own reason for the label — so its TEXT has to be readable in every theme
  // the app offers. The dark theme is opt-in but reachable, and the old
  // colours (`background: var(--accent)` + `color: var(--text)`) measured
  // 6.98:1 in the light theme but only 2.21:1 in the dark one, where `--text`
  // is near-white and `--accent` does not change: the minute was PRESENT but
  // not readable for a dark-theme user — the very defect this unit exists to
  // remove, re-introduced for one presentation.
  //
  // The bar is the repo's own: 4.5:1 for body text (the token comment in
  // `web/app/globals.css` says so). The ratio is COMPUTED here from the
  // label's OWN computed colours with the WCAG relative-luminance formula, so
  // the pin measures the product instead of a number written down in this
  // file — a theme whose colours changed moves the READING, not the bar.
  //
  // The dark theme is switched with the APP'S OWN toggle (the house's e2e
  // pattern) and the pin asserts the two readings DIFFER: equal readings
  // would mean the switch had not taken effect, and the light theme's number
  // would be standing in for the dark theme's.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "对比度幽灵",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "11:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);

  const readContrast = async () => {
    const barBox = (await bar(page, "对比度幽灵").boundingBox())!;
    const dropX = await minuteX(page, "对比度幽灵", today, 13 * 60 + 20);
    await dragAndHold(
      page,
      { x: barBox.x + 16, y: barBox.y + barBox.height / 2 },
      { x: dropX, y: barBox.y + barBox.height / 2 },
    );
    const reading = await page.evaluate(() => {
      const el = document.querySelector(".timeline-drag-ghost-label");
      if (!el) return null;
      const cs = getComputedStyle(el);
      const parse = (value: string) => {
        const m = value.match(/rgba?\(([^)]+)\)/);
        if (!m) return null;
        const parts = m[1]!.split(",").map((v) => Number(v.trim()));
        return { r: parts[0]!, g: parts[1]!, b: parts[2]!, a: parts[3] ?? 1 };
      };
      const channel = (c: number) => {
        const v = c / 255;
        return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
      };
      const luminance = (c: { r: number; g: number; b: number }) =>
        0.2126 * channel(c.r) + 0.7152 * channel(c.g) + 0.0722 * channel(c.b);
      const fg = parse(cs.color);
      const bg = parse(cs.backgroundColor);
      if (!fg || !bg) return null;
      const lf = luminance(fg);
      const lb = luminance(bg);
      const hi = Math.max(lf, lb);
      const lo = Math.min(lf, lb);
      return {
        fg: cs.color,
        bg: cs.backgroundColor,
        bgAlpha: bg.a,
        ratio: (hi + 0.05) / (lo + 0.05),
        theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
      };
    });
    // Cancel the gesture, so the pin writes nothing and the bar stays put.
    await page.keyboard.press("Escape");
    await settle(page);
    await page.mouse.up();
    return reading;
  };

  const light = await readContrast();
  expect(light?.theme).toBe("light");
  // The fill must be OPAQUE: a translucent fill cannot be compared against
  // its own background colour — it would have to be composited with whatever
  // lies underneath, and the ratio below would then be a fiction.
  expect(light?.bgAlpha, "the label's fill must be opaque").toBe(1);
  expect(light?.ratio, "light theme label contrast").toBeGreaterThanOrEqual(4.5);

  // The app's own toggle — the house's e2e pattern.
  await page.getByRole("button", { name: "切换主题" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  const dark = await readContrast();
  expect(dark?.theme).toBe("dark");
  expect(dark?.bgAlpha, "the label's fill must be opaque").toBe(1);
  expect(dark?.ratio, "dark theme label contrast").toBeGreaterThanOrEqual(4.5);

  // The two readings must DIFFER: identical readings would mean the theme did
  // not actually switch and the light theme's ratio stood in for the dark
  // theme's.
  expect(dark?.ratio).not.toBe(light?.ratio);
});

// ── 011.4 the user-controlled, persisted row order ─────────────────────────
//
// The human's 2026-10-24 request: "调整开始时间后,开始时间更前的不应该自动排到
// 更前面,应该只有人为拖动可以改变活动的前后顺序" — changing a start time must
// NOT re-sort the rows; only a MANUAL gesture may change their order.
//
// The unit's own reading of acceptance item 1, stated here because it decides
// what the pins below assert: item 1's "an inspector edit, an edge resize or an
// undo" are the routes by which a START TIME changes. They are asserted in a
// week the user has already rearranged (the ranks exist) — because item 8(b)
// says a week nobody rearranged "behaves exactly as an old workspace does",
// and an old workspace's order IS derived from the time. The undo of a REORDER
// restores the previous order (the truth layer's "Every timeline change is
// undoable"), so the undo asserted below is the undo of a TIME change.

/** 011.4: the visible row order — the row labels' text, top to bottom. */
async function rowOrder(page: Page): Promise<string[]> {
  return page.getByTestId("timeline-row").evaluateAll((rows) =>
    rows.map((row) => (row.querySelector(".timeline-row-label")?.textContent ?? "").trim()),
  );
}

/** 011.4: the row that renders `title`'s bar. */
function rowOf(page: Page, title: string) {
  return page.getByTestId("timeline-row").filter({ hasText: title });
}

/** 011.4: the row's TITLE — the explicit reorder surface. */
function rowLabel(page: Page, title: string) {
  return rowOf(page, title).locator(".timeline-row-label");
}

/**
 * 011.4: the explicit reorder gesture — drag a row's TITLE onto another row's
 * title. Vertical only; the item's time is untouched.
 */
async function dragRowTitleOnto(page: Page, title: string, target: string): Promise<void> {
  const from = (await rowLabel(page, title).boundingBox())!;
  const to = (await rowLabel(page, target).boundingBox())!;
  await page.mouse.move(from.x + 8, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + 8, to.y + to.height / 2, { steps: 12 });
  await page.mouse.up();
}

/** 011.4: every canonical item record (the whole record, not a field subset). */
async function canonicalItems(page: Page): Promise<Record<string, unknown>[]> {
  const state = (await (await page.request.get("/api/state")).json()) as {
    items: Record<string, unknown>[];
  };
  return state.items;
}

/** 011.4: the canonical record of the item titled `title`. */
async function canonicalItem(
  page: Page,
  title: string,
): Promise<Record<string, unknown> | undefined> {
  return (await canonicalItems(page)).find((item) => item.title === title);
}

/** 011.4: the canonical rank of the item titled `title` (undefined = unranked). */
async function canonicalRank(page: Page, title: string): Promise<string | undefined> {
  const item = await canonicalItem(page, title);
  return typeof item?.timelineRank === "string" ? item.timelineRank : undefined;
}

/**
 * 011.4: the item PUTs the client has made, counted from the node side.
 *
 * The pins read the CANONICAL record (on disk), so a read that raced a write
 * would measure the race and not the product. The client keeps no
 * pending-write counter, so the pin counts the PUT responses itself and waits
 * until their count STOPS growing — after that every write the gesture
 * dispatched has landed, and a read cannot miss a late one.
 */
function trackItemPuts(page: Page): { count: () => number } {
  let count = 0;
  page.on("response", (response) => {
    if (response.request().method() === "PUT" && /\/api\/items\//.test(response.url())) {
      count += 1;
    }
  });
  return { count: () => count };
}

/**
 * 011.4: wait until the counted item PUTs stop arriving — three consecutive
 * quiet beats. Bounded, so a write that never lands fails the pin instead of
 * hanging it.
 */
async function waitForItemPuts(page: Page, tracker: { count: () => number }): Promise<void> {
  let last = tracker.count();
  let quiet = 0;
  for (let beat = 0; beat < 40 && quiet < 3; beat += 1) {
    await page.waitForTimeout(120);
    const now = tracker.count();
    quiet = now === last ? quiet + 1 : 0;
    last = now;
  }
  // The gesture really did write: the wait is not a vacuous pass.
  expect(tracker.count()).toBeGreaterThan(0);
}

/** 011.4: the visible week's first day — the key of every rank. */
function visibleWeekKey(): string {
  return weekDates()[0]!;
}

test("011.4 timeline: only a manual gesture reorders — a time change, an edge resize and an undo leave the row order byte-identical", async ({
  page,
}) => {
  // 011.4 acceptance 1: ONLY a manual gesture reorders. An inspector edit,
  // an edge resize and an undo change a START TIME — and none of them may
  // move a row.
  //
  // The week is rearranged FIRST (a manual gesture): after that the order is
  // the user's, and item 8(b)'s "a week nobody rearranged behaves exactly as
  // an old workspace does" no longer applies to it.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "行序甲",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "行序乙",
    kind: "time_block",
    plainDate: today,
    startsAt: "11:00",
    endsAt: "12:00",
  });
  await apiCreateNode(page, {
    title: "行序丙",
    kind: "time_block",
    plainDate: today,
    startsAt: "13:00",
    endsAt: "14:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);

  // The derived order to begin with: date → startsAt → id.
  expect(await rowOrder(page)).toEqual(["行序甲", "行序乙", "行序丙"]);

  // The MANUAL gesture: the row title of 丙 is dragged onto 甲's title.
  await dragRowTitleOnto(page, "行序丙", "行序甲");
  await settle(page);
  expect(await rowOrder(page)).toEqual(["行序丙", "行序甲", "行序乙"]);
  // The reorder is CANONICAL before the next gesture: the writes of one item
  // are serialized (the route is a read-modify-write), so the next gesture
  // reads the rank the reorder wrote.
  await expect.poll(() => canonicalRank(page, "行序甲")).toBe(`${visibleWeekKey()}#2`);

  // 1a. The INSPECTOR edit: the start time of 甲 — the MIDDLE row — moves
  // three hours earlier. (Before the ranks existed this is exactly the
  // "自动排到前面" the human reported: 甲 would have jumped ahead of 丙.)
  await bar(page, "行序甲").click();
  const inspector = page.getByRole("complementary", { name: "检查器" });
  const startSlider = inspector.getByRole("slider", { name: "开始时间" });
  await expect(startSlider).toBeVisible();
  await startSlider.focus();
  await page.keyboard.press("Shift+ArrowLeft");
  await page.keyboard.press("Shift+ArrowLeft");
  await page.keyboard.press("Shift+ArrowLeft");
  await startSlider.blur();
  await settle(page);
  const afterInspector = await rowOrder(page);
  expect(afterInspector).toEqual(["行序丙", "行序甲", "行序乙"]);
  // The edit really happened — otherwise the assertion above is vacuous.
  // (09:00 → 06:00, three hours earlier than 丙's 13:00: under the DERIVED
  // order 甲 would have jumped to the front.)
  expect((await canonicalItem(page, "行序甲"))?.startsAt).toBe("06:00");

  // 1b. The EDGE RESIZE: 甲's right edge moves along the wall clock.
  const handle = rowBar(page, "行序甲").getByTestId("timeline-resize-right");
  const handleBox = (await handle.boundingBox())!;
  const resizeX = await minuteX(page, "行序甲", today, 13 * 60);
  const resized = page.waitForResponse(isMovePut);
  await dragTo(
    page,
    handleBox,
    { x: resizeX, y: handleBox.y + handleBox.height / 2, width: 0, height: 0 },
  );
  await resized;
  await settle(page);
  expect(await rowOrder(page)).toEqual(afterInspector);
  expect((await canonicalItem(page, "行序甲"))?.endsAt).toBe("13:00");

  // 1c. The UNDO of that time change: the row order stays byte-identical.
  const undone = page.waitForResponse(isMovePut);
  await page.keyboard.press("Control+z");
  await undone;
  await settle(page);
  expect(await rowOrder(page)).toEqual(afterInspector);
  expect((await canonicalItem(page, "行序甲"))?.endsAt).toBe("10:00");

  // 1d. …and after a RELOAD the order is still the user's: none of those
  // writes may strip the rank (a write that does not know about the rank
  // would silently drop it, and the row would fall back to the derived
  // order).
  await page.reload();
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);
  expect(await rowOrder(page)).toEqual(afterInspector);
  expect(await canonicalRank(page, "行序甲")).toBe(`${visibleWeekKey()}#2`);
});

test("011.4 timeline: a block drag's vertical component moves the row while its horizontal component still moves the time", async ({
  page,
}) => {
  // 011.4 acceptance 2: the drag is TWO-AXIS — the vertical component moves
  // the block to another ROW (it takes that row's position and the rows
  // between shift), while the horizontal component still moves the block in
  // TIME, in the same gesture.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "两轴甲",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "两轴乙",
    kind: "time_block",
    plainDate: today,
    startsAt: "11:00",
    endsAt: "12:00",
  });
  await apiCreateNode(page, {
    title: "两轴丙",
    kind: "time_block",
    plainDate: today,
    startsAt: "13:00",
    endsAt: "14:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);
  expect(await rowOrder(page)).toEqual(["两轴甲", "两轴乙", "两轴丙"]);

  // One gesture: 丙's bar goes UP to 甲's row (the vertical component) and
  // RIGHT to 15:20 (the horizontal component).
  const from = (await rowBar(page, "两轴丙").boundingBox())!;
  const target = (await rowBar(page, "两轴甲").boundingBox())!;
  const dropX = await minuteX(page, "两轴丙", today, 15 * 60 + 20);
  const moved = page.waitForResponse(isMovePut);
  await page.mouse.move(from.x + 8, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(dropX, target.y + target.height / 2, { steps: 12 });
  await page.mouse.up();
  await moved;
  await settle(page);

  // The row moved: 丙 took 甲's position, and the rows between shifted.
  expect(await rowOrder(page)).toEqual(["两轴丙", "两轴甲", "两轴乙"]);
  // …and the horizontal component moved the TIME in the same gesture (the
  // 30-minute tier snaps 15:20 to 15:30, and the duration rides along).
  const item = await canonicalItem(page, "两轴丙");
  expect(item?.startsAt).toBe("15:30");
  expect(item?.endsAt).toBe("16:30");
});

test("011.4 timeline: a vertical displacement of at most 8 CSS pixels changes only the time", async ({
  page,
}) => {
  // 011.4 acceptance 3: JITTER DOES NOT REORDER. 8 px is the Contract Gate's
  // decision (2026-10-26) and the number dnd-kit already uses to activate a
  // drag (a movement STRICTLY greater than 8 px). A displacement of exactly
  // 8 px must NOT change the row — even when the pointer ends up over the
  // NEXT row.
  //
  // The geometry that makes the pin discriminating (the timeline's own CSS):
  // a row is 30px tall, the rows are 4px apart, and a bar is inset 2px from
  // the row's top and bottom. So a press 3px above the row's bottom plus an
  // 8px displacement ends 1px INSIDE the next row — the pointer really is
  // over the other row, and the row still must not move.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "抖动甲",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "抖动乙",
    kind: "time_block",
    plainDate: today,
    startsAt: "11:00",
    endsAt: "12:00",
  });
  const jitterThird = await apiCreateNode(page, {
    title: "抖动丙",
    kind: "time_block",
    plainDate: today,
    startsAt: "13:00",
    endsAt: "14:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);

  // The week's order is USER-CONTROLLED here — the ranks are written through
  // the API, so this pin measures ONE thing only: the 8 px threshold. (The
  // gesture that materializes a week's ranks is pinned by the two pins above
  // and by the persistence pin.)
  const week = weekDates()[0]!;
  await page.request.put(`/api/items/${jitterThird.id}`, {
    data: { timelineRank: `${week}#1` },
  });
  await page.reload();
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);
  expect(await rowOrder(page)).toEqual(["抖动丙", "抖动甲", "抖动乙"]);

  // The jitter gesture: exactly 8px down, a long way right. It starts on the
  // FIRST row, so the pointer really can end up over the next one.
  const rowBox = (await rowOf(page, "抖动丙").boundingBox())!;
  const pressPoint = await barDragPoint(page, "抖动丙");
  const pressY = Math.round(rowBox.y + rowBox.height) - 3;
  const dropX = await minuteX(page, "抖动丙", today, 15 * 60);
  const moved = page.waitForResponse(isMovePut);
  await page.mouse.move(pressPoint.x, pressY);
  await page.mouse.down();
  await page.mouse.move(dropX, pressY + 8, { steps: 12 });
  await page.mouse.up();
  await moved;
  await settle(page);

  // The row did NOT move — 8 px is not more than 8 px.
  expect(await rowOrder(page)).toEqual(["抖动丙", "抖动甲", "抖动乙"]);
  // The horizontal component did move the time.
  expect((await canonicalItem(page, "抖动丙"))?.startsAt).toBe("15:00");
});

test("011.4 timeline: the row-title gesture reorders vertically and leaves the item's time untouched", async ({
  page,
}) => {
  // 011.4 acceptance 4: the explicit reorder gesture — dragging a row's TITLE
  // vertically reorders the row and leaves `plainDate` / `startsAt` /
  // `endsAt` unchanged.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "标题甲",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "标题乙",
    kind: "time_block",
    plainDate: today,
    startsAt: "11:00",
    endsAt: "12:00",
  });
  await apiCreateNode(page, {
    title: "标题丙",
    kind: "time_block",
    plainDate: today,
    startsAt: "13:00",
    endsAt: "14:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);

  const before = await canonicalItem(page, "标题丙");
  expect(before?.plainDate).toBe(today);
  expect(before?.startsAt).toBe("13:00");
  expect(before?.endsAt).toBe("14:00");

  await dragRowTitleOnto(page, "标题丙", "标题甲");
  await settle(page);

  // The row moved — to the FIRST position: it took 甲's position and the
  // rows between shifted.
  expect(await rowOrder(page)).toEqual(["标题丙", "标题甲", "标题乙"]);
  // The item's time is untouched.
  const after = await canonicalItem(page, "标题丙");
  expect(after?.plainDate).toBe(before?.plainDate);
  expect(after?.startsAt).toBe(before?.startsAt);
  expect(after?.endsAt).toBe(before?.endsAt);
  // …and the order is persisted as the item's rank — the visible week's first
  // day AND the position.
  await expect.poll(() => canonicalRank(page, "标题丙")).toBe(`${visibleWeekKey()}#1`);
});

test("011.4 timeline: the row order persists across a reload", async ({ page }) => {
  // 011.4 acceptance 5: the order PERSISTS — a RELOAD shows the same rows in
  // the same order, so the order is written to disk. The reload is in THIS
  // pin: an in-memory assertion would not prove persistence.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "持久甲",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "持久乙",
    kind: "time_block",
    plainDate: today,
    startsAt: "11:00",
    endsAt: "12:00",
  });
  await apiCreateNode(page, {
    title: "持久丙",
    kind: "time_block",
    plainDate: today,
    startsAt: "13:00",
    endsAt: "14:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);

  await dragRowTitleOnto(page, "持久丙", "持久甲");
  await settle(page);
  expect(await rowOrder(page)).toEqual(["持久丙", "持久甲", "持久乙"]);

  // The RELOAD — the order survives it. (The reload comes BEFORE the
  // canonical read on purpose: the reload is the claim, and the canonical
  // record is the second, independent signal that the order is on disk.)
  await page.reload();
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);
  expect(await rowOrder(page)).toEqual(["持久丙", "持久甲", "持久乙"]);

  // The order is on DISK: the canonical records carry the rank.
  await expect.poll(() => canonicalRank(page, "持久丙")).toBe(`${visibleWeekKey()}#1`);
});

test("011.4 timeline: an old workspace keeps the derived order and writes no rank until the user reorders", async ({
  page,
}) => {
  // 011.4 acceptance 6 and 7: an OLD WORKSPACE behaves exactly as today — with
  // no order field the rows keep the derived order (`date → startsAt → id`)
  // and NOTHING is written until the user reorders. The persistence uses ONE
  // optional field on the item: no `schemaVersion` bump, no migration, and
  // the field is absent until a reorder happens.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "旧序甲",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "旧序乙",
    kind: "time_block",
    plainDate: today,
    startsAt: "11:00",
    endsAt: "12:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);

  // The derived order: date → startsAt → id.
  expect(await rowOrder(page)).toEqual(["旧序甲", "旧序乙"]);

  // No order field, no schema bump, and no migration: EVERY canonical record
  // is exactly the record the seed wrote.
  const before = await canonicalItems(page);
  expect(before.length).toBeGreaterThan(0);
  for (const item of before) {
    expect(Object.keys(item)).not.toContain("timelineRank");
    expect(item.schemaVersion).toBe(1);
  }

  // A gesture that is NOT a reorder writes no rank: the time moves, the order
  // does not, and no rank appears.
  const barBox = (await bar(page, "旧序甲").boundingBox())!;
  const dropX = await minuteX(page, "旧序甲", today, 15 * 60);
  const moved = page.waitForResponse(isMovePut);
  await page.mouse.move(barBox.x + 8, barBox.y + barBox.height / 2);
  await page.mouse.down();
  await page.mouse.move(dropX, barBox.y + barBox.height / 2, { steps: 12 });
  await page.mouse.up();
  await moved;
  await settle(page);

  // The time moved…
  const after = await canonicalItems(page);
  const dragged = after.find((item) => item.title === "旧序甲");
  expect(dragged?.startsAt).toBe("15:00");
  // …no rank was written, and no OTHER record was rewritten — a migration
  // would have touched them all.
  expect(Object.keys(dragged ?? {})).not.toContain("timelineRank");
  for (const item of before) {
    if (item.title === "旧序甲") continue;
    expect(after.find((candidate) => candidate.title === item.title)).toEqual(item);
  }
});

test("011.4 timeline: the rank is honoured only inside the week it was made in", async ({
  page,
}) => {
  // 011.4 acceptance 8: the rank is scoped to the VISIBLE WEEK.
  //   (a) the first manual reorder materializes THAT WEEK only — asserted
  //       below by the item of ANOTHER week, which carries NO rank;
  //   (b) a rank is honoured only inside the week it was made in — an item
  //       that changes week by another route is un-ranked in its new week and
  //       joins it by the derived order among that week's un-ranked items.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  const week = weekDates();
  const nextMonday = shiftIso(week[0]!, 7);
  await apiCreateNode(page, {
    title: "跨周甲",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "跨周乙",
    kind: "time_block",
    plainDate: today,
    startsAt: "10:00",
    endsAt: "11:00",
  });
  await apiCreateNode(page, {
    title: "跨周丙",
    kind: "time_block",
    plainDate: today,
    startsAt: "11:00",
    endsAt: "12:00",
  });
  // An item of ANOTHER week — the PREVIOUS one, so the week is derived from
  // the surface under test and never from a fixed calendar date. It is not a
  // row of the visible week (a row's span must INTERSECT it), so it changes
  // no row order; it exists so the reorder's write scope can be measured.
  await apiCreateNode(page, {
    title: "上周甲",
    kind: "time_block",
    plainDate: shiftIso(week[0]!, -7),
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);

  // The manual reorder: 丙 takes the first row. The ranks name the visible
  // WEEK and the position — a composite, not a bare scalar.
  const itemPuts = trackItemPuts(page);
  await dragRowTitleOnto(page, "跨周丙", "跨周甲");
  await settle(page);
  expect(await rowOrder(page)).toEqual(["跨周丙", "跨周甲", "跨周乙"]);
  await expect.poll(() => canonicalRank(page, "跨周丙")).toBe(`${week[0]}#1`);
  await expect.poll(() => canonicalRank(page, "跨周甲")).toBe(`${week[0]}#2`);
  await expect.poll(() => canonicalRank(page, "跨周乙")).toBe(`${week[0]}#3`);

  // 011.4 item 8(a): the reorder writes the rank of the affected WEEK ONLY.
  // An item of ANOTHER week therefore carries NO rank at all — the read waits
  // for the gesture's own writes to land, so it measures the product's write
  // scope and not a race with a late write.
  await waitForItemPuts(page, itemPuts);
  expect(await canonicalRank(page, "上周甲")).toBeUndefined();

  // Two items ARRIVE in the same week later (created after the reorder, so
  // they carry no rank). They join the week by the derived order among that
  // week's un-ranked items — 07:00 before 08:00 — and they follow the ranked
  // rows, whose user order the arrival does not disturb.
  await apiCreateNode(page, {
    title: "跨周丁",
    kind: "time_block",
    plainDate: today,
    startsAt: "07:00",
    endsAt: "08:00",
  });
  await apiCreateNode(page, {
    title: "跨周戊",
    kind: "time_block",
    plainDate: today,
    startsAt: "08:00",
    endsAt: "09:00",
  });
  await page.reload();
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);
  expect(await rowOrder(page)).toEqual(["跨周丙", "跨周甲", "跨周乙", "跨周丁", "跨周戊"]);

  // Now 甲 changes week by ANOTHER route (an inspector-style write of its
  // date). Its stored rank still names the OLD week — so in the NEW week it
  // is UN-RANKED, and it joins that week by the derived order among that
  // week's un-ranked items.
  await apiCreateNode(page, {
    title: "下周甲",
    kind: "time_block",
    plainDate: nextMonday,
    startsAt: "08:00",
    endsAt: "09:00",
  });
  await apiCreateNode(page, {
    title: "下周乙",
    kind: "time_block",
    plainDate: nextMonday,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  const movedItem = await canonicalItem(page, "跨周甲");
  await page.request.put(`/api/items/${String(movedItem?.id)}`, {
    data: { plainDate: nextMonday, startsAt: "10:00", endsAt: "11:00" },
  });
  await page.reload();
  await openTimeline(page);
  await page.getByRole("button", { name: "下周" }).click();
  await settle(page);

  // The new week's rows: 甲 is LAST — its old rank (position 2 of the old
  // week) was NOT carried into the week it does not describe.
  expect(await rowOrder(page)).toEqual(["下周甲", "下周乙", "跨周甲"]);
  // Its stored rank still names the week it was made in.
  expect(await canonicalRank(page, "跨周甲")).toBe(`${week[0]}#2`);
});

test("011.4 timeline: the landing ghost shows the landing row and keeps the landing time", async ({
  page,
}) => {
  // 011.4 acceptance 9: the 011.3 ghost shows the landing ROW when the drag's
  // vertical component is active, and it KEEPS showing the landing time.
  // 011.3's landing-TIME behavior is untouched: the label is still the drop's
  // own resolution.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "幽灵甲",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "幽灵乙",
    kind: "time_block",
    plainDate: today,
    startsAt: "11:00",
    endsAt: "12:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);

  const from = (await rowBar(page, "幽灵乙").boundingBox())!;
  const target = (await rowBar(page, "幽灵甲").boundingBox())!;
  const dropX = await minuteX(page, "幽灵乙", today, 15 * 60 + 20);

  await dragAndHold(
    page,
    { x: from.x + 8, y: from.y + from.height / 2 },
    { x: dropX, y: target.y + target.height / 2 },
  );
  await settle(page);

  const ghost = page.getByTestId("timeline-drag-ghost");
  await expect(ghost).toHaveCount(1);
  // The ghost sits in the LANDING ROW (甲's), not in the dragged row (乙's).
  await expect(rowOf(page, "幽灵甲").getByTestId("timeline-drag-ghost")).toHaveCount(1);
  await expect(rowOf(page, "幽灵乙").getByTestId("timeline-drag-ghost")).toHaveCount(0);
  // …and it keeps showing the landing TIME (the 30-minute tier snaps 15:20 to
  // 15:30, and the duration rides along).
  await expect(ghost.locator(".timeline-drag-ghost-label")).toHaveText("15:30–16:30");

  // The gesture is cancelled: the ghost writes nothing.
  await page.keyboard.press("Escape");
  await settle(page);
  await page.mouse.up();
  expect(await rowOrder(page)).toEqual(["幽灵甲", "幽灵乙"]);
});

test("011.4 timeline: no other surface's order changes — the table view, the week agenda and the month grid keep their own ordering", async ({
  page,
}) => {
  // 011.4 acceptance 10: the human's request was about the TIMELINE's rows.
  // The table view, the week agenda and the month grid keep their OWN
  // ordering — the timeline's rank does not leak into them.
  skipIfNearLocalMidnight();
  await seedFixtures(page);
  const today = todayLocal();
  await apiCreateNode(page, {
    title: "他序甲",
    kind: "time_block",
    plainDate: today,
    startsAt: "09:00",
    endsAt: "10:00",
  });
  await apiCreateNode(page, {
    title: "他序乙",
    kind: "time_block",
    plainDate: today,
    startsAt: "11:00",
    endsAt: "12:00",
  });
  await apiCreateNode(page, {
    title: "他序丙",
    kind: "time_block",
    plainDate: today,
    startsAt: "13:00",
    endsAt: "14:00",
  });
  await page.goto("/prototype");
  await openTimeline(page);
  await scrollTimelineDayIntoView(page, today);

  const tableOrder = async () =>
    page.getByTestId("table-row").locator(".table-cell-title").allTextContents();
  const weekBlockOrder = async () => page.getByTestId("week-block").allTextContents();
  const monthChipOrder = async () => page.getByTestId("schedule-node").allTextContents();

  // The table view's order before the reorder.
  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "表格" }).click();
  const tableBefore = await tableOrder();
  expect(tableBefore.length).toBeGreaterThan(0);

  // The week agenda's order before the reorder.
  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "日历" }).click();
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }).click();
  const weekBefore = await weekBlockOrder();
  expect(weekBefore.length).toBeGreaterThan(0);

  // The month grid's order before the reorder.
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "月" }).click();
  const monthBefore = await monthChipOrder();
  expect(monthBefore.length).toBeGreaterThan(0);

  // Back to the timeline: the manual reorder.
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "时间线" }).click();
  await scrollTimelineDayIntoView(page, today);
  await dragRowTitleOnto(page, "他序丙", "他序甲");
  await settle(page);
  expect(await rowOrder(page)).toEqual(["他序丙", "他序甲", "他序乙"]);

  // The table view keeps its own order.
  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "表格" }).click();
  expect(await tableOrder()).toEqual(tableBefore);

  // The week agenda keeps its own order (its blocks are ordered by their
  // time, not by the timeline's rank).
  await page.getByRole("tablist", { name: "视图切换" }).getByRole("tab", { name: "日历" }).click();
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "周" }).click();
  expect(await weekBlockOrder()).toEqual(weekBefore);

  // The month grid keeps its own order.
  await page.getByRole("tablist", { name: "日历模式" }).getByRole("tab", { name: "月" }).click();
  expect(await monthChipOrder()).toEqual(monthBefore);
});

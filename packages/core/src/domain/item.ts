import { z } from "zod";

import { isWallClockEnd, isWallClockStart } from "../wall-clock.js";

const recordIdSchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/);

// Local wall-clock `HH:mm`, interpreted against `plainDate`; no timezone math.
// `24:00` is accepted as the exclusive day boundary — only valid as `endsAt`
// (enforced in validateTimeRange); `startsAt` must be a regular HH:mm.
const wallClockTimeSchema = z
  .string()
  .refine(isWallClockEnd, "must be a local HH:mm time");

/** Minutes since 00:00; `24:00` is the day boundary (1440). */
function wallClockMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h! * 60 + m!;
}

interface TimeRangeFields {
  kind: string;
  startsAt?: string | undefined;
  endsAt?: string | undefined;
}

function validateTimeRange(value: TimeRangeFields, ctx: z.RefinementCtx): void {
  const { startsAt, endsAt } = value;
  if ((startsAt === undefined) !== (endsAt === undefined)) {
    ctx.addIssue({
      code: "custom",
      message: "startsAt and endsAt must appear together",
    });
    return;
  }
  if (startsAt === undefined || endsAt === undefined) {
    return;
  }
  if (value.kind !== "time_block") {
    ctx.addIssue({
      code: "custom",
      message: "only time_block items may carry startsAt/endsAt",
    });
    return;
  }
  if (!isWallClockStart(startsAt)) {
    ctx.addIssue({
      code: "custom",
      message: "startsAt must be a regular HH:mm time (24:00 is end-only)",
    });
    return;
  }
  if (wallClockMinutes(endsAt) <= wallClockMinutes(startsAt)) {
    ctx.addIssue({
      code: "custom",
      message: "endsAt must be after startsAt (same day)",
    });
  }
}

const itemBaseSchema = z.object({
  id: recordIdSchema,
  projectId: recordIdSchema.nullable().optional(),
  title: z.string().trim().min(1),
  kind: z.enum(["milestone", "task", "time_block"]),
  plainDate: z.iso.date().optional(),
  startsAt: wallClockTimeSchema.optional(),
  endsAt: wallClockTimeSchema.optional(),
  stageId: recordIdSchema.optional(),
  status: z.enum(["planned", "in_progress", "done"]).optional(),
  // Whole minutes credited by focus sessions; absent on legacy items.
  actualMinutes: z.number().int().nonnegative().optional(),
  // Human-set estimate (006.3); absent on legacy items. Same optional-field
  // pattern as actualMinutes — schemaVersion stays 1.
  estimatedMinutes: z.number().int().nonnegative().optional(),
});

export const itemInputSchema = itemBaseSchema.superRefine(validateTimeRange);

export const itemSchema = itemBaseSchema
  .extend({
    schemaVersion: z.literal(1),
    projectId: recordIdSchema.nullable(),
    status: z.enum(["planned", "in_progress", "done"]),
    version: z.number().int().positive(),
    createdAt: z.iso.datetime(),
    updatedAt: z.iso.datetime(),
  })
  .superRefine(validateTimeRange);

export type ItemInput = z.infer<typeof itemInputSchema>;
export type ScheduleItem = z.infer<typeof itemSchema>;

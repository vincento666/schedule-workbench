import { z } from "zod";

const recordIdSchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/);

export const itemInputSchema = z.object({
  id: recordIdSchema,
  projectId: recordIdSchema.nullable().optional(),
  title: z.string().trim().min(1),
  kind: z.enum(["milestone", "task", "time_block"]),
  plainDate: z.iso.date().optional(),
  startsAt: z.iso.datetime().optional(),
  endsAt: z.iso.datetime().optional(),
  status: z.enum(["planned", "in_progress", "done"]).optional(),
});

export const itemSchema = itemInputSchema.extend({
  schemaVersion: z.literal(1),
  projectId: recordIdSchema.nullable(),
  status: z.enum(["planned", "in_progress", "done"]),
  version: z.number().int().positive(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type ItemInput = z.infer<typeof itemInputSchema>;
export type ScheduleItem = z.infer<typeof itemSchema>;

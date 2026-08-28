import { z } from "zod";

import { stageSchema } from "./stage.js";

export const aiWritePolicySchema = z.enum(["manual_each", "auto_apply"]);

function isSupportedTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

export const timeZoneSchema = z
  .string()
  .trim()
  .min(1)
  .refine(isSupportedTimeZone, "must be a valid IANA time zone");

export const timerModeSchema = z.enum(["countdown", "countup", "pomodoro"]);

export const activeTimerSchema = z.object({
  itemId: z.string().min(1),
  mode: timerModeSchema,
  startedAt: z.iso.datetime(),
  elapsedBeforePauseSeconds: z.number().int().nonnegative(),
  paused: z.boolean(),
});

export type TimerMode = z.infer<typeof timerModeSchema>;
export type ActiveTimer = z.infer<typeof activeTimerSchema>;

export const workspaceSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().min(1),
  name: z.string().min(1),
  defaultTimeZone: timeZoneSchema,
  weekStart: z.enum(["monday", "sunday"]),
  aiWritePolicy: aiWritePolicySchema,
  stages: z.array(stageSchema).optional(),
  // Absent on legacy workspaces; the service layer defaults to 480.
  dailyCapacityMinutes: z.number().int().positive().optional(),
  activeTimer: activeTimerSchema.optional(),
  version: z.number().int().positive(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type Workspace = z.infer<typeof workspaceSchema>;

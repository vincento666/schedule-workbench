import { z } from "zod";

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

export const workspaceSchema = z.object({
  schemaVersion: z.literal(1),
  id: z.string().min(1),
  name: z.string().min(1),
  defaultTimeZone: timeZoneSchema,
  weekStart: z.enum(["monday", "sunday"]),
  aiWritePolicy: aiWritePolicySchema,
  version: z.number().int().positive(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type Workspace = z.infer<typeof workspaceSchema>;

import { z } from "zod";

import { projectColorTokenSchema } from "./project.js";

const recordIdSchema = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/);

export const stageColorTokenSchema = z.enum([
  ...projectColorTokenSchema.options,
  "red",
  "yellow",
]);

export const stageSchema = z.object({
  id: recordIdSchema,
  title: z.string().trim().min(1),
  colorToken: stageColorTokenSchema,
});

export type StageColorToken = z.infer<typeof stageColorTokenSchema>;
export type Stage = z.infer<typeof stageSchema>;

/** Palette order for pickers — derived from the schema so they never drift. */
export const stageColorTokens: StageColorToken[] = [...stageColorTokenSchema.options];

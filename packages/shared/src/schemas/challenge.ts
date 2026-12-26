import { z } from "zod";
import { DifficultySchema } from "./enums.js";

export const ChallengeSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  title: z.string(),
  difficulty: DifficultySchema,
  gridSize: z.number().int().positive(),
  isAnimated: z.boolean(),
  referenceLua: z.string(),
  previewFrames: z.array(z.string()),
  testFrames: z.array(z.string()),
  testTimestamps: z.array(z.number().nonnegative()).min(1),
  orderIndex: z.number().int().nonnegative(),
});

export type Challenge = z.infer<typeof ChallengeSchema>;

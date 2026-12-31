import { z } from "zod";
import { DifficultySchema } from "./enums.js";

export const ChallengeBaseSchema = z.object({
  id: z.uuid(),
  slug: z.string(),
  title: z.string(),
  difficulty: DifficultySchema,
  gridSize: z.number().int().positive().multipleOf(2),
  isAnimated: z.boolean(),
  referenceLua: z.string(),
  previewFrames: z.array(z.string()),
  testFrames: z.array(z.string()),
  testTimestamps: z.array(z.number().nonnegative()).min(1),
  orderIndex: z.number().int().nonnegative(),
});

export const ChallengeSchema = ChallengeBaseSchema.refine(
  (c) => c.testFrames.length === c.testTimestamps.length,
  {
    message: "testFrames length must match testTimestamps length",
    path: ["testFrames"],
  },
);

export type Challenge = z.infer<typeof ChallengeSchema>;

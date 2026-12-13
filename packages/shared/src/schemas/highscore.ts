import { z } from "zod";

export const HighscoreSchema = z.object({
  userId: z.uuid(),
  challengeId: z.uuid(),
  bestSubmissionId: z.uuid().nullable(),
  bestCodeLength: z.number().int().nonnegative(),
  bestExecutionMs: z.number().int().nonnegative(),
  achievedAt: z.iso.datetime({ offset: true }),
});

export type Highscore = z.infer<typeof HighscoreSchema>;

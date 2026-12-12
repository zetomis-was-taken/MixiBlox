import { z } from "zod";
import { ChallengeSchema } from "../challenge.js";

export const ChallengeSummarySchema = ChallengeSchema.omit({
  referenceLua: true,
  previewFrames: true,
  testTimestamps: true,
});
export type ChallengeSummary = z.infer<typeof ChallengeSummarySchema>;

export const ChallengeDetailSchema = ChallengeSchema.omit({
  referenceLua: true,
  testTimestamps: true,
});
export type ChallengeDetail = z.infer<typeof ChallengeDetailSchema>;

export const ListChallengesResponseSchema = z.object({
  items: z.array(ChallengeSummarySchema),
});
export type ListChallengesResponse = z.infer<
  typeof ListChallengesResponseSchema
>;

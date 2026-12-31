import { z } from "zod";
import { CHALLENGE_SORT_FIELDS } from "../../constants/constants.js";
import { ChallengeBaseSchema } from "../challenge.js";
import {
  PaginationQuerySchema,
  SortOrderSchema,
  createPaginatedResponseSchema,
} from "./common.js";

export const ChallengeSortBySchema = z.enum(CHALLENGE_SORT_FIELDS);
export type ChallengeSortBy = z.infer<typeof ChallengeSortBySchema>;

export const ListChallengesQuerySchema = PaginationQuerySchema.extend({
  sortBy: ChallengeSortBySchema.default("orderIndex"),
  order: SortOrderSchema.default("asc"),
});
export type ListChallengesQuery = z.infer<typeof ListChallengesQuerySchema>;

export const ChallengeSummarySchema = ChallengeBaseSchema.omit({
  referenceLua: true,
  testFrames: true,
  testTimestamps: true,
});
export type ChallengeSummary = z.infer<typeof ChallengeSummarySchema>;

export const ChallengeDetailSchema = ChallengeBaseSchema.omit({
  referenceLua: true,
  testFrames: true,
  testTimestamps: true,
});
export type ChallengeDetail = z.infer<typeof ChallengeDetailSchema>;

export const ListChallengesResponseSchema =
  createPaginatedResponseSchema(ChallengeSummarySchema);
export type ListChallengesResponse = z.infer<
  typeof ListChallengesResponseSchema
>;

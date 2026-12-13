import { z } from "zod";
import { LEADERBOARD_SORT_FIELDS } from "../../constants/constants.js";
import { HighscoreSchema } from "../highscore.js";
import { ProfileSchema } from "../profile.js";
import {
  PaginationQuerySchema,
  SortOrderSchema,
  createPaginatedResponseSchema,
} from "./common.js";

export const LeaderboardSortBySchema = z.enum(LEADERBOARD_SORT_FIELDS);
export type LeaderboardSortBy = z.infer<typeof LeaderboardSortBySchema>;

export const LeaderboardQuerySchema = PaginationQuerySchema.extend({
  sortBy: LeaderboardSortBySchema.default("codeLength"),
  order: SortOrderSchema.default("asc"),
});
export type LeaderboardQuery = z.infer<typeof LeaderboardQuerySchema>;

export const LeaderboardEntrySchema = HighscoreSchema.pick({
  userId: true,
  bestCodeLength: true,
  bestExecutionMs: true,
  achievedAt: true,
}).extend({
  rank: z.number().int().min(1),
  username: ProfileSchema.shape.username,
  avatarUrl: ProfileSchema.shape.avatarUrl,
});
export type LeaderboardEntry = z.infer<typeof LeaderboardEntrySchema>;

export const LeaderboardResponseSchema = createPaginatedResponseSchema(
  LeaderboardEntrySchema,
);
export type LeaderboardResponse = z.infer<typeof LeaderboardResponseSchema>;

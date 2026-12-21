import { z } from "zod";
import {
  MAX_SOURCE_SIZE_BYTES,
  SUBMISSION_SORT_FIELDS,
} from "../../constants/constants.js";
import { ChallengeSchema } from "../challenge.js";
import { SubmissionStatusSchema } from "../enums.js";
import { SubmissionSchema } from "../submission.js";
import {
  PaginationQuerySchema,
  SortOrderSchema,
  createPaginatedResponseSchema,
} from "./common.js";

const textEncoder = new TextEncoder();

export const LuaCodeSchema = z
  .string()
  .refine((code) => code.trim().length > 0, {
    message: "Lua code cannot be empty",
  })
  .refine((code) => textEncoder.encode(code).length <= MAX_SOURCE_SIZE_BYTES, {
    message: `Lua code must not exceed ${MAX_SOURCE_SIZE_BYTES} bytes`,
  });

export const CreateSubmissionRequestSchema = z.object({
  challengeId: z.uuid(),
  luaCode: LuaCodeSchema,
});
export type CreateSubmissionRequest = z.infer<
  typeof CreateSubmissionRequestSchema
>;

export const CreateSubmissionResponseSchema = SubmissionSchema.pick({
  id: true,
  status: true,
});
export type CreateSubmissionResponse = z.infer<
  typeof CreateSubmissionResponseSchema
>;

export const SubmissionSortBySchema = z.enum(SUBMISSION_SORT_FIELDS);
export type SubmissionSortBy = z.infer<typeof SubmissionSortBySchema>;

export const ListSubmissionsQuerySchema = PaginationQuerySchema.extend({
  challengeId: z.uuid().optional(),
  status: SubmissionStatusSchema.optional(),
  sortBy: SubmissionSortBySchema.default("createdAt"),
  order: SortOrderSchema.default("desc"),
});
export type ListSubmissionsQuery = z.infer<typeof ListSubmissionsQuerySchema>;

const SubmissionChallengeFieldsSchema = z.object({
  challengeTitle: ChallengeSchema.shape.title,
  challengeSlug: ChallengeSchema.shape.slug,
});

export const SubmissionSummarySchema = SubmissionSchema.omit({
  luaCode: true,
}).extend(SubmissionChallengeFieldsSchema.shape);
export type SubmissionSummary = z.infer<typeof SubmissionSummarySchema>;

export const SubmissionDetailSchema = SubmissionSchema.extend(
  SubmissionChallengeFieldsSchema.shape,
);
export type SubmissionDetail = z.infer<typeof SubmissionDetailSchema>;

export const ListSubmissionsResponseSchema = createPaginatedResponseSchema(
  SubmissionSummarySchema,
);
export type ListSubmissionsResponse = z.infer<
  typeof ListSubmissionsResponseSchema
>;

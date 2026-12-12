import { z } from "zod";
import { SubmissionStatusSchema } from "../enums.js";
import type { Submission } from "../submission.js";

export const SubmissionRealtimeRowSchema = z.object({
  id: z.uuid(),
  user_id: z.uuid(),
  challenge_id: z.uuid(),
  lua_code: z.string(),
  code_length: z.number().int().nonnegative(),
  status: SubmissionStatusSchema,
  match_percent: z.number().min(0).max(100).nullable(),
  execution_ms: z.number().int().nonnegative().nullable(),
  error_message: z.string().nullable(),
  created_at: z.iso.datetime({ offset: true }),
});
export type SubmissionRealtimeRow = z.infer<typeof SubmissionRealtimeRowSchema>;

export const SubmissionRealtimeSchema = SubmissionRealtimeRowSchema.transform(
  (row): Submission => ({
    id: row.id,
    userId: row.user_id,
    challengeId: row.challenge_id,
    luaCode: row.lua_code,
    codeLength: row.code_length,
    status: row.status,
    matchPercent: row.match_percent,
    executionMs: row.execution_ms,
    errorMessage: row.error_message,
    createdAt: row.created_at,
  }),
);

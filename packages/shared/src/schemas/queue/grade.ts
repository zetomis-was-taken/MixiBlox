import { z } from "zod";
import { SubmissionStatusSchema } from "../enums.js";

export const GradeJobRequestSchema = z.object({
  submissionId: z.uuid(),
});
export type GradeJobRequest = z.infer<typeof GradeJobRequestSchema>;

export const GradeJobResponseSchema = z.object({
  ok: z.boolean(),
  submissionId: z.uuid(),
  status: SubmissionStatusSchema,
});
export type GradeJobResponse = z.infer<typeof GradeJobResponseSchema>;

import { z } from "zod";
import { SubmissionStatusSchema } from "./enums.js";

export const SubmissionSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  challengeId: z.uuid(),
  luaCode: z.string(),
  codeLength: z.number().int().nonnegative(),
  status: SubmissionStatusSchema,
  matchPercent: z.number().min(0).max(100).nullable(),
  executionMs: z.number().int().nonnegative().nullable(),
  errorMessage: z.string().nullable(),
  createdAt: z.iso.datetime({ offset: true }),
});

export type Submission = z.infer<typeof SubmissionSchema>;

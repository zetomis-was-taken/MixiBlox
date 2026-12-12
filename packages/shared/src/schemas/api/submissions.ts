import { z } from "zod";
import { MAX_SOURCE_SIZE_BYTES } from "../../constants/constants.js";
import { SubmissionSchema } from "../submission.js";
import {
  PaginationQuerySchema,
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

export const ListSubmissionsQuerySchema = PaginationQuerySchema.extend({
  challengeId: z.uuid().optional(),
});
export type ListSubmissionsQuery = z.infer<typeof ListSubmissionsQuerySchema>;

export const ListSubmissionsResponseSchema =
  createPaginatedResponseSchema(SubmissionSchema);
export type ListSubmissionsResponse = z.infer<
  typeof ListSubmissionsResponseSchema
>;

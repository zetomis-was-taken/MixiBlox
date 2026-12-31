import { z } from "zod";
import {
  AVATAR_ALLOWED_MIME_TYPES,
  PASSWORD_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_REGEX,
} from "../../constants/constants.js";
import { HttpUrlSchema } from "../profile.js";

export const UpdateUsernameRequestSchema = z.object({
  username: z
    .string()
    .trim()
    .min(USERNAME_MIN_LENGTH)
    .max(USERNAME_MAX_LENGTH)
    .regex(USERNAME_REGEX),
});
export type UpdateUsernameRequest = z.infer<typeof UpdateUsernameRequestSchema>;

export const UpdatePasswordRequestSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(PASSWORD_MIN_LENGTH),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });
export type UpdatePasswordRequest = z.infer<typeof UpdatePasswordRequestSchema>;

export const UpdatePasswordResponseSchema = z.object({
  message: z.string(),
});
export type UpdatePasswordResponse = z.infer<
  typeof UpdatePasswordResponseSchema
>;

export const CreateAvatarUploadUrlRequestSchema = z.object({
  contentType: z.enum(AVATAR_ALLOWED_MIME_TYPES),
});
export type CreateAvatarUploadUrlRequest = z.infer<
  typeof CreateAvatarUploadUrlRequestSchema
>;

export const CreateAvatarUploadUrlResponseSchema = z.object({
  uploadUrl: HttpUrlSchema,
  token: z.string().min(1),
  path: z.string().min(1),
});
export type CreateAvatarUploadUrlResponse = z.infer<
  typeof CreateAvatarUploadUrlResponseSchema
>;

export const ConfirmAvatarRequestSchema = z.object({
  path: z.string().trim().min(1),
});
export type ConfirmAvatarRequest = z.infer<typeof ConfirmAvatarRequestSchema>;

import {
  AVATAR_ALLOWED_MIME_TYPES,
  AVATAR_BUCKET,
  AVATAR_MAX_SIZE_BYTES,
  CreateAvatarUploadUrlResponseSchema,
  PASSWORD_MIN_LENGTH,
  ProfileSchema,
  UpdatePasswordResponseSchema,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_REGEX,
  type CreateAvatarUploadUrlRequest,
  type Profile,
  type UpdatePasswordResponse,
} from "@mixiblox/shared";
import { api } from "./api";
import { supabase } from "./supabase";
import type { PasswordFormErrors } from "../types/profile";

export const AVATAR_ACCEPT = AVATAR_ALLOWED_MIME_TYPES.join(",");
const AVATAR_MAX_MB = AVATAR_MAX_SIZE_BYTES / (1024 * 1024);

export function validateUsername(username: string): string | undefined {
  const trimmed = username.trim();
  if (!trimmed) {
    return "Username is required.";
  }
  if (trimmed.length < USERNAME_MIN_LENGTH) {
    return `Username must be at least ${USERNAME_MIN_LENGTH} characters.`;
  }
  if (trimmed.length > USERNAME_MAX_LENGTH) {
    return `Username must be at most ${USERNAME_MAX_LENGTH} characters.`;
  }
  if (!USERNAME_REGEX.test(trimmed)) {
    return "Username may only contain letters, numbers, and underscores.";
  }
  return undefined;
}

export function validatePasswordChange(
  currentPassword: string,
  newPassword: string,
  confirmPassword: string,
): PasswordFormErrors {
  const errors: PasswordFormErrors = {};

  if (!currentPassword) {
    errors.currentPassword = "Current password is required.";
  }

  if (!newPassword) {
    errors.newPassword = "New password is required.";
  } else if (newPassword.length < PASSWORD_MIN_LENGTH) {
    errors.newPassword = `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`;
  } else if (newPassword === currentPassword) {
    errors.newPassword = "New password must be different from current password.";
  }

  if (confirmPassword !== newPassword) {
    errors.confirmPassword = "Passwords do not match.";
  }

  return errors;
}

export function validateAvatarFile(file: File): string | undefined {
  const isAllowed = (AVATAR_ALLOWED_MIME_TYPES as readonly string[]).includes(
    file.type,
  );
  if (!isAllowed) {
    return "Only PNG, JPEG, and WEBP images are allowed.";
  }
  if (file.size > AVATAR_MAX_SIZE_BYTES) {
    return `Avatar must be ${AVATAR_MAX_MB} MB or smaller.`;
  }
  return undefined;
}

export function formatProfileDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function getProfileInitials(username: string): string {
  const trimmed = username.trim();
  return trimmed ? trimmed.slice(0, 2).toUpperCase() : "?";
}

export async function fetchMyProfile(signal?: AbortSignal): Promise<Profile> {
  return api.get("/api/profiles/me", {
    schema: ProfileSchema,
    signal,
  });
}

export async function updateMyUsername(username: string): Promise<Profile> {
  return api.patch(
    "/api/profiles/me/username",
    { username: username.trim() },
    { schema: ProfileSchema },
  );
}

export async function updateMyPassword(
  currentPassword: string,
  newPassword: string,
): Promise<UpdatePasswordResponse> {
  return api.patch(
    "/api/profiles/me/password",
    { currentPassword, newPassword },
    { schema: UpdatePasswordResponseSchema },
  );
}

export async function uploadMyAvatar(file: File): Promise<Profile> {
  const contentType = file.type as CreateAvatarUploadUrlRequest["contentType"];
  const { path, token } = await api.post(
    "/api/profiles/me/avatar/upload-url",
    { contentType },
    { schema: CreateAvatarUploadUrlResponseSchema },
  );

  const { error } = await supabase.storage
    .from(AVATAR_BUCKET)
    .uploadToSignedUrl(path, token, file, { contentType });

  if (error) {
    throw new Error(error.message);
  }

  return api.patch(
    "/api/profiles/me/avatar",
    { path },
    { schema: ProfileSchema },
  );
}

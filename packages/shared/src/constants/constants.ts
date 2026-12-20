export const DIFFICULTIES = ["easy", "medium", "hard"] as const;

export const SUBMISSION_STATUSES = [
  "PENDING",
  "PASSED",
  "FAILED",
  "TIMEOUT",
  "ERROR",
] as const;

export const MAX_SOURCE_SIZE_BYTES = 16 * 1024;
export const DEFAULT_GRID_SIZE = 64;
export const MAX_PAGE_LIMIT = 10;

export const SORT_ORDERS = ["asc", "desc"] as const;

export const CHALLENGE_SORT_FIELDS = [
  "orderIndex",
  "title",
  "difficulty",
] as const;

export const LEADERBOARD_SORT_FIELDS = [
  "codeLength",
  "executionMs",
  "achievedAt",
  "username",
] as const;

export const SUBMISSION_SORT_FIELDS = [
  "createdAt",
  "codeLength",
  "executionMs",
  "matchPercent",
] as const;

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 24;
export const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

export const PASSWORD_MIN_LENGTH = 8;

export const AVATAR_BUCKET = "avatars";
export const AVATAR_MAX_SIZE_BYTES = 2 * 1024 * 1024;
export const AVATAR_ALLOWED_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
] as const;

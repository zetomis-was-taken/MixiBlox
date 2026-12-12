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

export const PREVIEW_FPS = 24;
export const PREVIEW_DURATION_SECONDS = 4;
export const PREVIEW_ANIMATED_FRAMES = PREVIEW_FPS * PREVIEW_DURATION_SECONDS;

export const SORT_ORDERS = ["asc", "desc"] as const;

export const LEADERBOARD_SORT_FIELDS = [
  "codeLength",
  "executionMs",
  "achievedAt",
  "username",
] as const;

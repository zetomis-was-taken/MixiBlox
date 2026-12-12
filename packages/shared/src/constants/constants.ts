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

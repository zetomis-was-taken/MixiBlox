import {
  LEADERBOARD_SORT_FIELDS,
  LeaderboardResponseSchema,
  type LeaderboardQuery,
  type LeaderboardResponse,
  type LeaderboardSortBy,
} from "@mixiblox/shared";
import type { LeaderboardSortOption, WorkspaceTab } from "../types/workspace";
import { api } from "./api";

const LEADERBOARD_SORT_LABELS: Record<LeaderboardSortBy, string> = {
  codeLength: "BYTES",
  executionMs: "EXEC MS",
  achievedAt: "ACHIEVED",
  username: "USER",
};

export const WORKSPACE_TABS: readonly { id: WorkspaceTab; label: string }[] = [
  { id: "preview", label: "Workspace" },
  { id: "leaderboard", label: "Leaderboard" },
  { id: "submissions", label: "My Submissions" },
];

export const LEADERBOARD_SORT_OPTIONS: readonly LeaderboardSortOption[] =
  LEADERBOARD_SORT_FIELDS.map((value) => ({
    value,
    label: LEADERBOARD_SORT_LABELS[value],
  }));

export async function fetchChallengeLeaderboard(
  slug: string,
  query: Partial<LeaderboardQuery> = {},
  signal?: AbortSignal,
): Promise<LeaderboardResponse> {
  const params = new URLSearchParams();
  if (query.page !== undefined) params.set("page", String(query.page));
  if (query.limit !== undefined) params.set("limit", String(query.limit));
  if (query.sortBy !== undefined) params.set("sortBy", query.sortBy);
  if (query.order !== undefined) params.set("order", query.order);

  const qs = params.toString();
  const path = `/api/leaderboard/${encodeURIComponent(slug)}${qs ? `?${qs}` : ""}`;
  return api.get(path, {
    schema: LeaderboardResponseSchema,
    signal,
  });
}

export function getDefaultChallengeStarterCode(isAnimated: boolean): string {
  if (isAnimated) {
    return `function main(x, y, t)
  return math.floor((x + y + t * 10) % 16)
end
`;
  }

  return `function main(x, y, t)
  return 0
end
`;
}

const DRAFT_KEY_PREFIX = "mixiblox:draft:";

function getDraftStorageKey(slug: string): string {
  return `${DRAFT_KEY_PREFIX}${slug}`;
}

export function loadChallengeDraft(
  slug: string,
  isAnimated: boolean,
): string {
  try {
    const saved = window.localStorage.getItem(getDraftStorageKey(slug));
    if (saved !== null) return saved;
  } catch {
    // Ignore storage read errors
  }
  return getDefaultChallengeStarterCode(isAnimated);
}

export function saveChallengeDraft(slug: string, code: string): void {
  try {
    window.localStorage.setItem(getDraftStorageKey(slug), code);
  } catch {
    // Ignore storage write errors
  }
}

export function clearChallengeDraft(slug: string): void {
  try {
    window.localStorage.removeItem(getDraftStorageKey(slug));
  } catch {
    // Ignore storage remove errors
  }
}

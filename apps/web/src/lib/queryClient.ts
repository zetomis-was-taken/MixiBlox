import type {
  ChallengeSortBy,
  LeaderboardQuery,
  ListChallengesQuery,
  ListSubmissionsQuery,
  SortOrder,
} from "@mixiblox/shared";
import { QueryClient } from "@tanstack/react-query";

export const QUERY_STALE_TIME = {
  STATIC: 5 * 60 * 1000,
  DYNAMIC: 30 * 1000,
} as const;

export const queryKeys = {
  challenges: {
    all: ["challenges"] as const,
    list: (params: Partial<ListChallengesQuery>) =>
      ["challenges", "list", params] as const,
    catalog: (sortBy: ChallengeSortBy, order: SortOrder) =>
      ["challenges", "catalog", sortBy, order] as const,
    detail: (slug: string) => ["challenges", "detail", slug] as const,
  },
  submissions: {
    all: ["submissions"] as const,
    list: (params: Partial<ListSubmissionsQuery>) =>
      ["submissions", "list", params] as const,
    detail: (id: string) => ["submissions", "detail", id] as const,
    byChallenge: (
      challengeId: string,
      userId: string | undefined,
      page?: number,
    ) =>
      page === undefined
        ? (["submissions", "byChallenge", challengeId, userId] as const)
        : (["submissions", "byChallenge", challengeId, userId, page] as const),
    passed: (userId: string | undefined) =>
      ["submissions", "passed", userId] as const,
  },
  leaderboard: {
    all: ["leaderboard"] as const,
    byChallenge: (challengeSlug: string, params?: Partial<LeaderboardQuery>) =>
      params === undefined
        ? (["leaderboard", "byChallenge", challengeSlug] as const)
        : (["leaderboard", "byChallenge", challengeSlug, params] as const),
  },
  profile: {
    all: ["profile"] as const,
    me: (userId: string | undefined) => ["profile", "me", userId] as const,
  },
} as const;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: QUERY_STALE_TIME.DYNAMIC,
      gcTime: 10 * 60 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

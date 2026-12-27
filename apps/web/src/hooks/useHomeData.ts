import {
  ListChallengesResponseSchema,
  type ChallengeSummary,
} from "@mixiblox/shared";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { api } from "../lib/api";
import { fetchPassedSubmissions } from "../lib/challengeMeta";
import { computeHomeStats, pickNextChallenges } from "../lib/homeData";
import { QUERY_STALE_TIME, queryKeys } from "../lib/queryClient";
import { listSubmissions } from "../lib/submissionMeta";
import type { HomeDataState, HomeStats } from "../types/home";
import { useAuth } from "./useAuth";

const INITIAL_STATS: HomeStats = {
  passedCount: 0,
  totalChallenges: 0,
  totalSubmissions: 0,
  avgPassBytes: null,
};

const EMPTY_CHALLENGES: ChallengeSummary[] = [];

const CHALLENGES_LIST_PARAMS = {
  page: 1,
  limit: 10,
  sortBy: "orderIndex",
  order: "asc",
} as const;

const TOTAL_SUBMISSIONS_PARAMS = {
  limit: 1,
  sortBy: "createdAt",
  order: "desc",
} as const;

export function useHomeData(): HomeDataState {
  const { user } = useAuth();
  const isAuthenticated = Boolean(user?.id);

  const challengesQuery = useQuery({
    queryKey: queryKeys.challenges.list(CHALLENGES_LIST_PARAMS),
    queryFn: ({ signal }) =>
      api.get("/api/challenges?page=1&limit=10&sortBy=orderIndex&order=asc", {
        schema: ListChallengesResponseSchema,
        signal,
      }),
    staleTime: QUERY_STALE_TIME.STATIC,
  });

  const totalSubQuery = useQuery({
    queryKey: queryKeys.submissions.list(TOTAL_SUBMISSIONS_PARAMS),
    queryFn: ({ signal }) => listSubmissions(TOTAL_SUBMISSIONS_PARAMS, signal),
    enabled: isAuthenticated,
    staleTime: QUERY_STALE_TIME.DYNAMIC,
  });

  const passedQuery = useQuery({
    queryKey: queryKeys.submissions.passed(user?.id),
    queryFn: ({ signal }) => fetchPassedSubmissions(signal),
    enabled: isAuthenticated,
    staleTime: QUERY_STALE_TIME.DYNAMIC,
  });

  const { refetch: refetchChallenges } = challengesQuery;
  const { refetch: refetchTotalSub } = totalSubQuery;
  const { refetch: refetchPassed } = passedQuery;

  const retry = useCallback(() => {
    void refetchChallenges();
    if (isAuthenticated) {
      void refetchTotalSub();
      void refetchPassed();
    }
  }, [isAuthenticated, refetchChallenges, refetchTotalSub, refetchPassed]);

  const loading =
    challengesQuery.isPending ||
    (isAuthenticated && (totalSubQuery.isPending || passedQuery.isPending));

  const queryError =
    challengesQuery.error ??
    (isAuthenticated ? (totalSubQuery.error ?? passedQuery.error) : null);
  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : "Failed to load home data"
    : null;

  const stats = useMemo(() => {
    if (!challengesQuery.data || !totalSubQuery.data || !passedQuery.data) {
      return INITIAL_STATS;
    }
    return computeHomeStats(
      totalSubQuery.data.total,
      passedQuery.data,
      challengesQuery.data.total,
    );
  }, [challengesQuery.data, totalSubQuery.data, passedQuery.data]);

  const nextChallenges = useMemo(() => {
    if (!challengesQuery.data || !passedQuery.data) {
      return EMPTY_CHALLENGES;
    }
    return pickNextChallenges(challengesQuery.data.items, passedQuery.data);
  }, [challengesQuery.data, passedQuery.data]);

  return {
    loading,
    error,
    stats,
    nextChallenges,
    retry,
  };
}

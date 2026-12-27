import {
  MAX_PAGE_LIMIT,
  type LeaderboardSortBy,
  type SortOrder,
} from "@mixiblox/shared";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useState } from "react";
import { getNextSortOrder } from "../lib/challengesData";
import { fetchChallengeLeaderboard } from "../lib/leaderboardData";
import { QUERY_STALE_TIME, queryKeys } from "../lib/queryClient";
import type { LeaderboardState } from "../types/workspace";

export function useLeaderboard(
  slug: string,
  _refreshKey = 0,
): LeaderboardState {
  const [sortBy, setSortByState] = useState<LeaderboardSortBy>("codeLength");
  const [order, setOrder] = useState<SortOrder>("asc");
  const [pageState, setPageState] = useState({ slug, page: 1 });

  const page = pageState.slug === slug ? pageState.page : 1;
  const params = { page, limit: MAX_PAGE_LIMIT, sortBy, order };

  const { data, error, isPending, refetch } = useQuery({
    queryKey: queryKeys.leaderboard.byChallenge(slug, params),
    queryFn: ({ signal }) => fetchChallengeLeaderboard(slug, params, signal),
    staleTime: QUERY_STALE_TIME.DYNAMIC,
  });

  const setPage = useCallback(
    (nextPage: number) => {
      setPageState({ slug, page: nextPage });
    },
    [slug],
  );

  const setSortBy = useCallback(
    (nextSortBy: LeaderboardSortBy) => {
      setSortByState(nextSortBy);
      setPageState({ slug, page: 1 });
    },
    [slug],
  );

  const toggleOrder = useCallback(() => {
    setOrder((prev) => getNextSortOrder(prev));
    setPageState({ slug, page: 1 });
  }, [slug]);

  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  return {
    loading: isPending,
    error: error
      ? error instanceof Error
        ? error.message
        : "Failed to load leaderboard"
      : null,
    data: data ?? null,
    sortBy,
    order,
    page,
    setSortBy,
    toggleOrder,
    setPage,
    retry,
  };
}

import {
  MAX_PAGE_LIMIT,
  type LeaderboardResponse,
  type LeaderboardSortBy,
  type SortOrder,
} from "@mixiblox/shared";
import { useCallback, useEffect, useState } from "react";
import { isAbortError } from "../lib/api";
import { getNextSortOrder } from "../lib/challengesData";
import { fetchChallengeLeaderboard } from "../lib/leaderboardData";
import type { LeaderboardState } from "../types/workspace";

export function useLeaderboard(
  slug: string,
  refreshKey = 0,
): LeaderboardState {
  const [sortBy, setSortByState] = useState<LeaderboardSortBy>("codeLength");
  const [order, setOrder] = useState<SortOrder>("asc");
  const [pageState, setPageState] = useState({ slug, page: 1 });
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  const page = pageState.slug === slug ? pageState.page : 1;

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
    setRequestId((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchChallengeLeaderboard(
          slug,
          { page, limit: MAX_PAGE_LIMIT, sortBy, order },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setData(result);
        setLoading(false);
      } catch (err) {
        if (controller.signal.aborted || isAbortError(err)) return;
        setError(
          err instanceof Error ? err.message : "Failed to load leaderboard",
        );
        setLoading(false);
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [slug, sortBy, order, page, refreshKey, requestId]);

  return {
    loading,
    error,
    data,
    sortBy,
    order,
    page,
    setSortBy,
    toggleOrder,
    setPage,
    retry,
  };
}

import {
  MAX_PAGE_LIMIT,
  type LeaderboardResponse,
  type LeaderboardSortBy,
  type SortOrder,
} from "@mixiblox/shared";
import { useCallback, useEffect, useState } from "react";
import { isAbortError } from "../lib/api";
import { fetchChallengeLeaderboard } from "../lib/leaderboardData";
import type { LeaderboardState } from "../types/workspace";

export function useLeaderboard(
  slug: string,
  refreshKey = 0,
): LeaderboardState {
  const [sortBy, setSortByState] = useState<LeaderboardSortBy>("codeLength");
  const [order, setOrder] = useState<SortOrder>("asc");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<LeaderboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  const setSortBy = useCallback((nextSortBy: LeaderboardSortBy) => {
    setSortByState(nextSortBy);
    setPage(1);
  }, []);

  const toggleOrder = useCallback(() => {
    setOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    setPage(1);
  }, []);

  const retry = useCallback(() => {
    setRequestId((prev) => prev + 1);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [slug]);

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

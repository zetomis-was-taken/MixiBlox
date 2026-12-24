import {
  ListChallengesResponseSchema,
  ListSubmissionsResponseSchema,
  type ChallengeSummary,
} from "@mixiblox/shared";
import { useCallback, useEffect, useState } from "react";
import { api, isAbortError } from "../lib/api";
import { computeHomeStats, pickNextChallenges } from "../lib/homeData";
import type { HomeDataState, HomeStats } from "../types/home";

const INITIAL_STATS: HomeStats = {
  passedCount: 0,
  totalChallenges: 0,
  totalSubmissions: 0,
  avgPassBytes: null,
};

const MAX_PASSED_PAGES = 10;

export function useHomeData(): HomeDataState {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<HomeStats>(INITIAL_STATS);
  const [nextChallenges, setNextChallenges] = useState<ChallengeSummary[]>([]);
  const [requestId, setRequestId] = useState(0);

  const retry = useCallback(() => {
    setRequestId((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const [challengesRes, totalSubRes, passedPage1] = await Promise.all([
          api.get("/api/challenges?limit=10&sortBy=orderIndex&order=asc", {
            schema: ListChallengesResponseSchema,
            signal,
          }),
          api.get("/api/submissions?limit=1&sortBy=createdAt&order=desc", {
            schema: ListSubmissionsResponseSchema,
            signal,
          }),
          api.get("/api/submissions?limit=10&page=1&status=PASSED", {
            schema: ListSubmissionsResponseSchema,
            signal,
          }),
        ]);

        let passedItems = passedPage1.items;

        if (passedPage1.total > passedPage1.items.length) {
          const lastPage = Math.min(passedPage1.totalPages, MAX_PASSED_PAGES);
          const extraRequests = [];
          for (let page = 2; page <= lastPage; page++) {
            extraRequests.push(
              api.get(`/api/submissions?limit=10&page=${page}&status=PASSED`, {
                schema: ListSubmissionsResponseSchema,
                signal,
              }),
            );
          }
          const extraPages = await Promise.all(extraRequests);
          passedItems = [
            ...passedItems,
            ...extraPages.flatMap((res) => res.items),
          ];
        }

        if (signal.aborted) return;

        setStats(
          computeHomeStats(
            totalSubRes.total,
            passedItems,
            challengesRes.total,
          ),
        );
        setNextChallenges(pickNextChallenges(challengesRes.items, passedItems));
        setLoading(false);
      } catch (err) {
        if (signal.aborted || isAbortError(err)) {
          return;
        }
        setError(
          err instanceof Error ? err.message : "Failed to load home data",
        );
        setLoading(false);
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [requestId]);

  return {
    loading,
    error,
    stats,
    nextChallenges,
    retry,
  };
}

import {
  ListChallengesResponseSchema,
  type ChallengeSummary,
} from "@mixiblox/shared";
import { useCallback, useEffect, useRef, useState } from "react";
import { api, isAbortError } from "../lib/api";
import { fetchPassedSubmissions } from "../lib/challengeMeta";
import {
  CHALLENGE_PAGE_LIMIT,
  MAX_CHALLENGE_FETCH_PAGES,
  filterAndSortChallenges,
  hasClientFilters,
} from "../lib/challengesData";
import type { ChallengeFilters, ChallengesDataState } from "../types/challenge";

const EMPTY_SET: ReadonlySet<string> = new Set();

async function fetchAllChallenges(
  sortBy: ChallengeFilters["sortBy"],
  order: ChallengeFilters["order"],
  signal: AbortSignal,
): Promise<{ items: ChallengeSummary[]; total: number }> {
  const baseQuery = `limit=${CHALLENGE_PAGE_LIMIT}&sortBy=${sortBy}&order=${order}`;
  const firstPage = await api.get(`/api/challenges?page=1&${baseQuery}`, {
    schema: ListChallengesResponseSchema,
    signal,
  });

  if (firstPage.totalPages <= 1) {
    return { items: firstPage.items, total: firstPage.total };
  }

  const lastPage = Math.min(firstPage.totalPages, MAX_CHALLENGE_FETCH_PAGES);
  const requests = [];
  for (let page = 2; page <= lastPage; page++) {
    requests.push(
      api.get(`/api/challenges?page=${page}&${baseQuery}`, {
        schema: ListChallengesResponseSchema,
        signal,
      }),
    );
  }

  const extraPages = await Promise.all(requests);
  return {
    items: [...firstPage.items, ...extraPages.flatMap((res) => res.items)],
    total: firstPage.total,
  };
}

export function useChallengesData(
  filters: ChallengeFilters,
  userId: string | undefined,
): ChallengesDataState {
  const isAuthenticated = Boolean(userId);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<ChallengeSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [totalCatalogCount, setTotalCatalogCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [passedIds, setPassedIds] = useState<ReadonlySet<string>>(EMPTY_SET);
  const [requestId, setRequestId] = useState(0);
  const catalogCacheRef = useRef<{
    key: string;
    items: ChallengeSummary[];
    total: number;
    passedIds: ReadonlySet<string>;
  } | null>(null);

  const retry = useCallback(() => {
    setRequestId((prev) => prev + 1);
  }, []);

  const filtering = hasClientFilters(filters);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      const cacheKey = `${userId ?? "anon"}:${requestId}:${filters.sortBy}:${filters.order}`;

      if (filtering && catalogCacheRef.current?.key === cacheKey) {
        const cached = catalogCacheRef.current;
        const filtered = filterAndSortChallenges(
          cached.items,
          filters,
          cached.passedIds,
        );
        const nextTotalPages = Math.ceil(
          filtered.length / CHALLENGE_PAGE_LIMIT,
        );
        const clampedPage =
          nextTotalPages > 0 ? Math.min(filters.page, nextTotalPages) : 1;
        const start = (clampedPage - 1) * CHALLENGE_PAGE_LIMIT;

        setPassedIds(cached.passedIds);
        setTotalCatalogCount(cached.total);
        setTotal(filtered.length);
        setTotalPages(nextTotalPages);
        setItems(filtered.slice(start, start + CHALLENGE_PAGE_LIMIT));
        setError(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const passedPromise = isAuthenticated
          ? fetchPassedSubmissions(signal)
          : Promise.resolve([]);

        if (filtering) {
          const [catalog, passedSubs] = await Promise.all([
            fetchAllChallenges(filters.sortBy, filters.order, signal),
            passedPromise,
          ]);
          if (signal.aborted) return;

          const nextPassedIds = new Set(passedSubs.map((sub) => sub.challengeId));
          catalogCacheRef.current = {
            key: cacheKey,
            items: catalog.items,
            total: catalog.total,
            passedIds: nextPassedIds,
          };
          const filtered = filterAndSortChallenges(
            catalog.items,
            filters,
            nextPassedIds,
          );
          const nextTotalPages = Math.ceil(
            filtered.length / CHALLENGE_PAGE_LIMIT,
          );
          const clampedPage =
            nextTotalPages > 0 ? Math.min(filters.page, nextTotalPages) : 1;
          const start = (clampedPage - 1) * CHALLENGE_PAGE_LIMIT;

          setPassedIds(nextPassedIds);
          setTotalCatalogCount(catalog.total);
          setTotal(filtered.length);
          setTotalPages(nextTotalPages);
          setItems(filtered.slice(start, start + CHALLENGE_PAGE_LIMIT));
          setLoading(false);
          return;
        }

        const query = `page=${filters.page}&limit=${CHALLENGE_PAGE_LIMIT}&sortBy=${filters.sortBy}&order=${filters.order}`;
        const [challengesRes, passedSubs] = await Promise.all([
          api.get(`/api/challenges?${query}`, {
            schema: ListChallengesResponseSchema,
            signal,
          }),
          passedPromise,
        ]);
        if (signal.aborted) return;

        setPassedIds(new Set(passedSubs.map((sub) => sub.challengeId)));
        setTotalCatalogCount(challengesRes.total);
        setTotal(challengesRes.total);
        setTotalPages(challengesRes.totalPages);
        setItems(challengesRes.items);
        setLoading(false);
      } catch (err) {
        if (signal.aborted || isAbortError(err)) {
          return;
        }
        setError(
          err instanceof Error ? err.message : "Failed to load challenges",
        );
        setLoading(false);
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [
    filtering,
    filters.difficulty,
    filters.mode,
    filters.order,
    filters.page,
    filters.q,
    filters.sortBy,
    filters.status,
    isAuthenticated,
    requestId,
    userId,
  ]);

  const effectivePage = totalPages > 0 ? Math.min(filters.page, totalPages) : 1;

  return {
    loading,
    error,
    items,
    total,
    totalCatalogCount,
    totalPages,
    page: effectivePage,
    passedIds,
    retry,
  };
}

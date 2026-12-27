import {
  ListChallengesResponseSchema,
  type ChallengeSummary,
} from "@mixiblox/shared";
import { useQuery } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { api } from "../lib/api";
import { fetchPassedSubmissions } from "../lib/challengeMeta";
import {
  CHALLENGE_PAGE_LIMIT,
  MAX_CHALLENGE_FETCH_PAGES,
  filterAndSortChallenges,
  hasClientFilters,
} from "../lib/challengesData";
import { QUERY_STALE_TIME, queryKeys } from "../lib/queryClient";
import type { ChallengeFilters, ChallengesDataState } from "../types/challenge";

const EMPTY_SET: ReadonlySet<string> = new Set();
const EMPTY_ITEMS: ChallengeSummary[] = [];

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
  const filtering = hasClientFilters(filters);

  const listParams = {
    page: filters.page,
    limit: CHALLENGE_PAGE_LIMIT,
    sortBy: filters.sortBy,
    order: filters.order,
  };

  const catalogQuery = useQuery({
    queryKey: queryKeys.challenges.catalog(filters.sortBy, filters.order),
    queryFn: ({ signal }) =>
      fetchAllChallenges(filters.sortBy, filters.order, signal),
    enabled: filtering,
    staleTime: QUERY_STALE_TIME.STATIC,
  });

  const listQuery = useQuery({
    queryKey: queryKeys.challenges.list(listParams),
    queryFn: ({ signal }) =>
      api.get(
        `/api/challenges?page=${listParams.page}&limit=${listParams.limit}&sortBy=${listParams.sortBy}&order=${listParams.order}`,
        { schema: ListChallengesResponseSchema, signal },
      ),
    enabled: !filtering,
    staleTime: QUERY_STALE_TIME.STATIC,
  });

  const passedQuery = useQuery({
    queryKey: queryKeys.submissions.passed(userId),
    queryFn: ({ signal }) => fetchPassedSubmissions(signal),
    enabled: isAuthenticated,
    staleTime: QUERY_STALE_TIME.DYNAMIC,
  });

  const { refetch: refetchCatalog } = catalogQuery;
  const { refetch: refetchList } = listQuery;
  const { refetch: refetchPassed } = passedQuery;

  const retry = useCallback(() => {
    void (filtering ? refetchCatalog() : refetchList());
    if (isAuthenticated) {
      void refetchPassed();
    }
  }, [filtering, isAuthenticated, refetchCatalog, refetchList, refetchPassed]);

  const passedIds = useMemo<ReadonlySet<string>>(() => {
    if (!isAuthenticated || !passedQuery.data) return EMPTY_SET;
    return new Set(passedQuery.data.map((sub) => sub.challengeId));
  }, [isAuthenticated, passedQuery.data]);

  const { items, total, totalCatalogCount, totalPages } = useMemo(() => {
    if (filtering) {
      if (!catalogQuery.data) {
        return {
          items: EMPTY_ITEMS,
          total: 0,
          totalCatalogCount: 0,
          totalPages: 0,
        };
      }
      const filtered = filterAndSortChallenges(
        catalogQuery.data.items,
        filters,
        passedIds,
      );
      const nextTotalPages = Math.ceil(filtered.length / CHALLENGE_PAGE_LIMIT);
      const clampedPage =
        nextTotalPages > 0 ? Math.min(filters.page, nextTotalPages) : 1;
      const start = (clampedPage - 1) * CHALLENGE_PAGE_LIMIT;
      return {
        items: filtered.slice(start, start + CHALLENGE_PAGE_LIMIT),
        total: filtered.length,
        totalCatalogCount: catalogQuery.data.total,
        totalPages: nextTotalPages,
      };
    }

    if (!listQuery.data) {
      return {
        items: EMPTY_ITEMS,
        total: 0,
        totalCatalogCount: 0,
        totalPages: 0,
      };
    }
    return {
      items: listQuery.data.items,
      total: listQuery.data.total,
      totalCatalogCount: listQuery.data.total,
      totalPages: listQuery.data.totalPages,
    };
  }, [
    catalogQuery.data,
    filtering,
    filters.difficulty,
    filters.mode,
    filters.order,
    filters.page,
    filters.q,
    filters.sortBy,
    filters.status,
    listQuery.data,
    passedIds,
  ]);

  const activeQuery = filtering ? catalogQuery : listQuery;
  const loading =
    activeQuery.isPending || (isAuthenticated && passedQuery.isPending);
  const queryError =
    activeQuery.error ?? (isAuthenticated ? passedQuery.error : null);
  const error = queryError
    ? queryError instanceof Error
      ? queryError.message
      : "Failed to load challenges"
    : null;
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

import {
  MAX_PAGE_LIMIT,
  type ListSubmissionsResponse,
  type Submission,
} from "@mixiblox/shared";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { QUERY_STALE_TIME, queryKeys } from "../lib/queryClient";
import { listSubmissions } from "../lib/submissionMeta";
import type {
  SubmissionFilters,
  SubmissionsDataState,
} from "../types/submission";
import { useAuth } from "./useAuth";
import { useSubmissionRealtime } from "./useSubmissionRealtime";

export function useSubmissionsData(
  filters: SubmissionFilters,
): SubmissionsDataState {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const params = useMemo(
    () => ({
      page: filters.page,
      limit: MAX_PAGE_LIMIT,
      challengeId: filters.challengeId.trim() || undefined,
      status: filters.status === "all" ? undefined : filters.status,
      sortBy: filters.sortBy,
      order: filters.order,
    }),
    [
      filters.challengeId,
      filters.order,
      filters.page,
      filters.sortBy,
      filters.status,
    ],
  );

  const queryKey = useMemo(() => queryKeys.submissions.list(params), [params]);

  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) => listSubmissions(params, signal),
    enabled: Boolean(user?.id),
    staleTime: QUERY_STALE_TIME.DYNAMIC,
  });

  const { refetch } = query;
  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);
  const syncSubmissions = useCallback(() => refetch(), [refetch]);

  const items = query.data?.items ?? [];
  const total = query.data?.total ?? 0;
  const totalPages = query.data?.totalPages ?? 0;
  const hasPending = items.some((item) => item.status === "PENDING");

  const handleRealtimeUpdate = useCallback(
    (updated: Submission) => {
      queryClient.setQueryData<ListSubmissionsResponse>(queryKey, (prev) =>
        prev
          ? {
              ...prev,
              items: prev.items.map((item) =>
                item.id === updated.id
                  ? {
                      ...item,
                      codeLength: updated.codeLength,
                      status: updated.status,
                      matchPercent: updated.matchPercent,
                      executionMs: updated.executionMs,
                      errorMessage: updated.errorMessage,
                      createdAt: updated.createdAt,
                    }
                  : item,
              ),
            }
          : prev,
      );
      if (updated.status !== "PENDING") {
        void queryClient.invalidateQueries({ queryKey: queryKeys.submissions.all });
        if (updated.status === "PASSED") {
          void queryClient.invalidateQueries({ queryKey: queryKeys.leaderboard.all });
        }
      }
    },
    [queryClient, queryKey],
  );

  useSubmissionRealtime({
    userId: user?.id,
    enabled: Boolean(user?.id && hasPending),
    isPending: hasPending,
    onUpdate: handleRealtimeUpdate,
    onSync: syncSubmissions,
  });

  const effectivePage = totalPages > 0 ? Math.min(filters.page, totalPages) : 1;
  const error =
    user?.id && query.error
      ? query.error instanceof Error
        ? query.error.message
        : "Failed to load submissions"
      : null;

  return {
    loading: Boolean(user?.id) && query.isPending,
    error,
    items,
    total,
    totalPages,
    page: effectivePage,
    retry,
  };
}

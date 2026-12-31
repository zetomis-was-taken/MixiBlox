import type { ListSubmissionsResponse, Submission } from "@mixiblox/shared";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo, useState } from "react";
import { QUERY_STALE_TIME, queryKeys } from "../lib/queryClient";
import { listSubmissions } from "../lib/submissionMeta";
import type { ChallengeSubmissionsState } from "../types/workspace";
import { useSubmissionRealtime } from "./useSubmissionRealtime";

export function useChallengeSubmissions(
  challengeId: string,
  userId: string | undefined,
  _refreshKey = 0,
): ChallengeSubmissionsState {
  const queryClient = useQueryClient();
  const [pageState, setPageState] = useState({ challengeId, page: 1 });

  const page = pageState.challengeId === challengeId ? pageState.page : 1;

  const setPage = useCallback(
    (nextPage: number) => {
      setPageState({ challengeId, page: nextPage });
    },
    [challengeId],
  );

  const queryKey = useMemo(
    () => queryKeys.submissions.byChallenge(challengeId, userId, page),
    [challengeId, userId, page],
  );

  const query = useQuery({
    queryKey,
    queryFn: ({ signal }) =>
      listSubmissions({ challengeId, limit: 10, page }, signal),
    enabled: Boolean(userId),
    staleTime: QUERY_STALE_TIME.DYNAMIC,
  });

  const { refetch } = query;
  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);
  const hasPending = Boolean(
    query.data?.items.some((item) => item.status === "PENDING"),
  );
  const syncSubmissions = useCallback(() => refetch(), [refetch]);

  const handleRealtimeUpdate = useCallback(
    (updated: Submission) => {
      if (updated.challengeId !== challengeId) return;
      let shouldInvalidate = false;
      queryClient.setQueryData<ListSubmissionsResponse>(queryKey, (prev) => {
        if (!prev) return prev;
        let found = false;
        const nextItems = prev.items.map((item) => {
          if (item.id !== updated.id) return item;
          found = true;
          return {
            ...item,
            codeLength: updated.codeLength,
            status: updated.status,
            matchPercent: updated.matchPercent,
            executionMs: updated.executionMs,
            errorMessage: updated.errorMessage,
            createdAt: updated.createdAt,
          };
        });
        if (!found) {
          shouldInvalidate = true;
          return prev;
        }
        return { ...prev, items: nextItems };
      });
      if (shouldInvalidate) {
        void queryClient.invalidateQueries({
          queryKey: queryKeys.submissions.byChallenge(challengeId, userId),
        });
      }
    },
    [challengeId, queryClient, queryKey, userId],
  );

  useSubmissionRealtime({
    userId,
    enabled: Boolean(userId),
    isPending: hasPending,
    onUpdate: handleRealtimeUpdate,
    onSync: syncSubmissions,
  });

  const error =
    userId && query.error
      ? query.error instanceof Error
        ? query.error.message
        : "Failed to load submissions"
      : null;

  return {
    loading: Boolean(userId) && query.isPending,
    error,
    data: userId ? (query.data ?? null) : null,
    page,
    setPage,
    retry,
  };
}

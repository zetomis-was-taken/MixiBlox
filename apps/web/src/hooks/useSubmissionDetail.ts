import type { Submission, SubmissionDetail } from "@mixiblox/shared";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { QUERY_STALE_TIME, queryKeys } from "../lib/queryClient";
import { fetchSubmissionById } from "../lib/submissionMeta";
import type { SubmissionDetailState } from "../types/submission";
import { useSubmissionRealtime } from "./useSubmissionRealtime";

export function useSubmissionDetail(
  id: string | undefined,
): SubmissionDetailState {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.submissions.detail(id ?? ""),
    queryFn: ({ signal }) => fetchSubmissionById(id!, signal),
    enabled: Boolean(id),
    staleTime: QUERY_STALE_TIME.DYNAMIC,
  });

  const { refetch } = query;
  const retry = useCallback(() => {
    if (id) {
      void refetch();
    }
  }, [id, refetch]);

  const handleRealtimeUpdate = useCallback(
    (updated: Submission) => {
      if (!id) return;
      queryClient.setQueryData<SubmissionDetail>(
        queryKeys.submissions.detail(id),
        (prev) =>
          prev && prev.id === updated.id
            ? {
                ...updated,
                challengeTitle: prev.challengeTitle,
                challengeSlug: prev.challengeSlug,
              }
            : prev,
      );
    },
    [id, queryClient],
  );

  const submission = id ? (query.data ?? null) : null;
  const isPending = submission?.status === "PENDING";

  useSubmissionRealtime({
    submissionId: id,
    enabled: Boolean(id && isPending),
    isPending,
    onUpdate: handleRealtimeUpdate,
  });

  const error = !id
    ? "Submission ID is missing."
    : query.error
      ? query.error instanceof Error
        ? query.error.message
        : "Failed to load submission"
      : null;

  return {
    loading: Boolean(id) && query.isPending,
    error,
    submission,
    retry,
  };
}

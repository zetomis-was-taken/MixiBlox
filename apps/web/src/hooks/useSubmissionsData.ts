import { MAX_PAGE_LIMIT, type Submission, type SubmissionSummary } from "@mixiblox/shared";
import { useCallback, useEffect, useState } from "react";
import { isAbortError } from "../lib/api";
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<SubmissionSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [requestId, setRequestId] = useState(0);

  const retry = useCallback(() => {
    setRequestId((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const res = await listSubmissions(
          {
            page: filters.page,
            limit: MAX_PAGE_LIMIT,
            challengeId: filters.challengeId.trim() || undefined,
            status: filters.status === "all" ? undefined : filters.status,
            sortBy: filters.sortBy,
            order: filters.order,
          },
          controller.signal,
        );
        if (controller.signal.aborted) return;

        setItems(res.items);
        setTotal(res.total);
        setTotalPages(res.totalPages);
        setLoading(false);
      } catch (err) {
        if (controller.signal.aborted || isAbortError(err)) return;
        setError(
          err instanceof Error ? err.message : "Failed to load submissions",
        );
        setLoading(false);
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [
    filters.challengeId,
    filters.order,
    filters.page,
    filters.sortBy,
    filters.status,
    requestId,
  ]);

  const hasPending = items.some((item) => item.status === "PENDING");

  const handleRealtimeUpdate = useCallback((updated: Submission) => {
    setItems((prev) =>
      prev.map((item) =>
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
    );
  }, []);

  useSubmissionRealtime({
    userId: user?.id,
    enabled: Boolean(user?.id && hasPending),
    onUpdate: handleRealtimeUpdate,
  });

  const effectivePage = totalPages > 0 ? Math.min(filters.page, totalPages) : 1;

  return {
    loading,
    error,
    items,
    total,
    totalPages,
    page: effectivePage,
    retry,
  };
}

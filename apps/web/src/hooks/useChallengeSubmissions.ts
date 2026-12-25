import type { ListSubmissionsResponse, Submission } from "@mixiblox/shared";
import { useCallback, useEffect, useState } from "react";
import { isAbortError } from "../lib/api";
import { listSubmissions } from "../lib/submissionMeta";
import type { ChallengeSubmissionsState } from "../types/workspace";
import { useSubmissionRealtime } from "./useSubmissionRealtime";

export function useChallengeSubmissions(
  challengeId: string,
  userId: string | undefined,
  refreshKey = 0,
): ChallengeSubmissionsState {
  const [pageState, setPageState] = useState({ challengeId, page: 1 });
  const [data, setData] = useState<ListSubmissionsResponse | null>(null);
  const [loading, setLoading] = useState(Boolean(userId));
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  const page = pageState.challengeId === challengeId ? pageState.page : 1;

  const setPage = useCallback(
    (nextPage: number) => {
      setPageState({ challengeId, page: nextPage });
    },
    [challengeId],
  );

  const retry = useCallback(() => {
    setRequestId((prev) => prev + 1);
  }, []);

  const handleRealtimeUpdate = useCallback(
    (submission: Submission) => {
      if (submission.challengeId === challengeId) {
        setRequestId((prev) => prev + 1);
      }
    },
    [challengeId],
  );

  useSubmissionRealtime({
    userId,
    enabled: Boolean(userId),
    onUpdate: handleRealtimeUpdate,
  });

  useEffect(() => {
    if (!userId) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await listSubmissions(
          { challengeId, limit: 10, page },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setData(result);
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
  }, [userId, challengeId, page, refreshKey, requestId]);

  return { loading, error, data, page, setPage, retry };
}

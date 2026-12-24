import type { Submission, SubmissionDetail } from "@mixiblox/shared";
import { useCallback, useEffect, useState } from "react";
import { isAbortError } from "../lib/api";
import { fetchSubmissionById } from "../lib/submissionMeta";
import type { SubmissionDetailState } from "../types/submission";
import { useSubmissionRealtime } from "./useSubmissionRealtime";

export function useSubmissionDetail(
  id: string | undefined,
): SubmissionDetailState {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submission, setSubmission] = useState<SubmissionDetail | null>(null);
  const [requestId, setRequestId] = useState(0);

  const retry = useCallback(() => {
    setRequestId((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!id) {
      setSubmission(null);
      setError("Submission ID is missing.");
      setLoading(false);
      return;
    }

    const submissionId = id;
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchSubmissionById(submissionId, controller.signal);
        if (controller.signal.aborted) return;

        setSubmission(data);
        setLoading(false);
      } catch (err) {
        if (controller.signal.aborted || isAbortError(err)) return;
        setError(
          err instanceof Error ? err.message : "Failed to load submission",
        );
        setLoading(false);
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [id, requestId]);

  const handleRealtimeUpdate = useCallback((updated: Submission) => {
    setSubmission((prev) =>
      prev && prev.id === updated.id
        ? {
            ...updated,
            challengeTitle: prev.challengeTitle,
            challengeSlug: prev.challengeSlug,
          }
        : prev,
    );
  }, []);

  const isPending = submission?.status === "PENDING";

  useSubmissionRealtime({
    submissionId: id,
    enabled: Boolean(id && isPending),
    isPending,
    onUpdate: handleRealtimeUpdate,
  });

  return { loading, error, submission, retry };
}

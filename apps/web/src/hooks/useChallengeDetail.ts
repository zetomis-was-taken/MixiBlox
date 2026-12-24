import {
  ChallengeDetailSchema,
  type ChallengeDetail,
} from "@mixiblox/shared";
import { useCallback, useEffect, useState } from "react";
import { api, isAbortError } from "../lib/api";
import type { ChallengeDetailState } from "../types/workspace";

export function useChallengeDetail(slug: string | undefined): ChallengeDetailState {
  const [loading, setLoading] = useState(Boolean(slug));
  const [error, setError] = useState<string | null>(null);
  const [challenge, setChallenge] = useState<ChallengeDetail | null>(null);
  const [requestId, setRequestId] = useState(0);

  const retry = useCallback(() => {
    setRequestId((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!slug) {
      setChallenge(null);
      setError("Challenge slug is missing.");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await api.get(
          `/api/challenges/${encodeURIComponent(slug!)}`,
          {
            schema: ChallengeDetailSchema,
            signal: controller.signal,
          },
        );
        if (controller.signal.aborted) return;
        setChallenge(result);
        setLoading(false);
      } catch (err) {
        if (controller.signal.aborted || isAbortError(err)) return;
        setChallenge(null);
        setError(
          err instanceof Error ? err.message : "Failed to load challenge",
        );
        setLoading(false);
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [slug, requestId]);

  return { loading, error, challenge, retry };
}

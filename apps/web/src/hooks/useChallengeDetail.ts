import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { fetchChallengeDetail } from "../lib/challengeMeta";
import { QUERY_STALE_TIME, queryKeys } from "../lib/queryClient";
import type { ChallengeDetailState } from "../types/workspace";

export function useChallengeDetail(
  slug: string | undefined,
): ChallengeDetailState {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: queryKeys.challenges.detail(slug ?? ""),
    queryFn: ({ signal }) => fetchChallengeDetail(slug!, signal),
    enabled: Boolean(slug),
    staleTime: QUERY_STALE_TIME.STATIC,
  });

  const retry = useCallback(() => {
    if (slug) {
      void refetch();
    }
  }, [refetch, slug]);

  if (!slug) {
    return {
      loading: false,
      error: "Challenge slug is missing.",
      challenge: null,
      retry,
    };
  }

  return {
    loading: isPending,
    error: error
      ? error instanceof Error
        ? error.message
        : "Failed to load challenge"
      : null,
    challenge: data ?? null,
    retry,
  };
}

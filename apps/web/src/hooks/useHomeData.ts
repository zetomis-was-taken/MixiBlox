import {
  ListChallengesResponseSchema,
  ListSubmissionsResponseSchema,
  ProfileSchema,
  type ChallengeSummary,
  type Profile,
  type SubmissionSummary,
} from "@mixiblox/shared";
import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import { computeHomeStats, pickNextChallenges } from "../lib/homeData";
import type { HomeDataState, HomeStats } from "../types/home";

const INITIAL_STATS: HomeStats = {
  passedCount: 0,
  totalChallenges: 0,
  totalSubmissions: 0,
  avgPassBytes: null,
};

export function useHomeData(): HomeDataState {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stats, setStats] = useState<HomeStats>(INITIAL_STATS);
  const [nextChallenges, setNextChallenges] = useState<ChallengeSummary[]>([]);
  const [recentSubmissions, setRecentSubmissions] = useState<
    SubmissionSummary[]
  >([]);
  const [requestId, setRequestId] = useState(0);

  const retry = useCallback(() => {
    setRequestId((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const [profileData, challengesRes, recentRes, passedRes] =
          await Promise.all([
            api
              .get("/api/profiles/me", { schema: ProfileSchema, signal })
              .catch((err: unknown) => {
                if (err instanceof DOMException && err.name === "AbortError") {
                  throw err;
                }
                return null;
              }),
            api.get("/api/challenges?limit=10&sortBy=orderIndex&order=asc", {
              schema: ListChallengesResponseSchema,
              signal,
            }),
            api.get("/api/submissions?limit=10&sortBy=createdAt&order=desc", {
              schema: ListSubmissionsResponseSchema,
              signal,
            }),
            api.get("/api/submissions?limit=10&status=PASSED", {
              schema: ListSubmissionsResponseSchema,
              signal,
            }),
          ]);

        if (signal.aborted) return;

        setProfile(profileData);
        setStats(
          computeHomeStats(
            recentRes.items,
            recentRes.total,
            passedRes.items,
            challengesRes.total,
          ),
        );
        setNextChallenges(
          pickNextChallenges(challengesRes.items, passedRes.items),
        );
        setRecentSubmissions(recentRes.items);
        setLoading(false);
      } catch (err) {
        if (
          signal.aborted ||
          (err instanceof DOMException && err.name === "AbortError")
        ) {
          return;
        }
        setError(
          err instanceof Error ? err.message : "Failed to load home data",
        );
        setLoading(false);
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [requestId]);

  return {
    loading,
    error,
    profile,
    stats,
    nextChallenges,
    recentSubmissions,
    retry,
  };
}

import { buildCacheKey, withCache } from "@mixiblox/redis";
import { supabase } from "./supabase.js";

export const CHALLENGE_CACHE_TTL_SECONDS = 300;

export interface JudgeChallengeRow {
  grid_size: number;
  test_timestamps: number[];
  test_frames: string[];
}

export async function getJudgeChallenge(
  challengeId: string,
): Promise<JudgeChallengeRow | null> {
  return withCache({
    key: buildCacheKey(["challenges", "judge", challengeId]),
    ttlSeconds: CHALLENGE_CACHE_TTL_SECONDS,
    fetcher: async () => {
      const { data, error } = await supabase
        .from("challenges")
        .select("grid_size, test_timestamps, test_frames")
        .eq("id", challengeId)
        .maybeSingle();

      if (error) {
        throw new Error(error.message);
      }

      return (data as JudgeChallengeRow | null) ?? null;
    },
  });
}

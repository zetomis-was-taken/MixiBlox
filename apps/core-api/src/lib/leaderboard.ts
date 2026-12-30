import { buildCacheKey, getCache, withCache } from "@mixiblox/redis";
import type {
  LeaderboardEntry,
  LeaderboardQuery,
  LeaderboardResponse,
} from "@mixiblox/shared";
import { supabase } from "./supabase.js";

const CHALLENGE_ID_CACHE_TTL_SECONDS = 300;
const LEADERBOARD_CACHE_TTL_SECONDS = 60;

interface LeaderboardRow {
  rank: number;
  user_id: string;
  username: string;
  avatar_url: string | null;
  best_code_length: number;
  best_execution_ms: number;
  achieved_at: string;
  total_count: number;
}

function mapLeaderboardEntry(row: LeaderboardRow): LeaderboardEntry {
  return {
    rank: row.rank,
    userId: row.user_id,
    username: row.username,
    avatarUrl: row.avatar_url,
    bestCodeLength: row.best_code_length,
    bestExecutionMs: row.best_execution_ms,
    achievedAt: row.achieved_at,
  };
}

export async function getChallengeLeaderboard(
  slug: string,
  query: LeaderboardQuery,
): Promise<LeaderboardResponse | null> {
  if (!slug || slug !== slug.trim()) {
    return null;
  }

  const challengeId = await withCache({
    key: buildCacheKey(["challenges", "id", slug]),
    ttlSeconds: CHALLENGE_ID_CACHE_TTL_SECONDS,
    fetcher: async () => {
      const { data: challenge, error: challengeError } = await supabase
        .from("challenges")
        .select("id")
        .eq("slug", slug)
        .maybeSingle();

      if (challengeError) {
        throw new Error(challengeError.message);
      }

      return challenge ? (challenge.id as string) : null;
    },
  });

  if (!challengeId) {
    return null;
  }

  const version =
    (await getCache<number>(buildCacheKey(["leaderboard", "ver", challengeId]))) ??
    0;

  const { page, limit, sortBy, order } = query;
  const key = buildCacheKey(["leaderboard", challengeId, version], {
    page,
    limit,
    sortBy,
    order,
  });

  return withCache({
    key,
    ttlSeconds: LEADERBOARD_CACHE_TTL_SECONDS,
    fetcher: async () => {
      const offset = (page - 1) * limit;

      const { data, error } = await supabase.rpc("get_challenge_leaderboard", {
        p_challenge_id: challengeId,
        p_sort_by: sortBy,
        p_order: order,
        p_limit: limit,
        p_offset: offset,
      });

      if (error) {
        throw new Error(error.message);
      }

      const rows = (data ?? []) as LeaderboardRow[];
      let total = rows[0]?.total_count ?? 0;

      if (rows.length === 0 && page > 1) {
        const { count, error: countError } = await supabase
          .from("highscores")
          .select("user_id", { count: "exact", head: true })
          .eq("challenge_id", challengeId);

        if (countError) {
          throw new Error(countError.message);
        }

        total = count ?? 0;
      }

      return {
        items: rows.map(mapLeaderboardEntry),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    },
  });
}

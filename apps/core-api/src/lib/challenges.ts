import { buildCacheKey, withCache } from "@mixiblox/redis";
import type {
  ChallengeDetail,
  ChallengeSummary,
  Difficulty,
  ListChallengesQuery,
  ListChallengesResponse,
} from "@mixiblox/shared";
import { supabase } from "./supabase.js";

const CHALLENGE_CACHE_TTL_SECONDS = 300;

interface ChallengeSummaryRow {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  grid_size: number;
  is_animated: boolean;
  order_index: number;
  first_preview_frame: string | null;
}

interface ChallengeDetailRow extends Omit<ChallengeSummaryRow, "first_preview_frame"> {
  preview_frames: string[];
}

const BASE_COLUMNS =
  "id, slug, title, difficulty, grid_size, is_animated, order_index";
const SUMMARY_COLUMNS = `${BASE_COLUMNS}, first_preview_frame:preview_frames->>0`;
const DETAIL_COLUMNS = `${BASE_COLUMNS}, preview_frames`;

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
};

function mapChallengeSummary(row: ChallengeSummaryRow): ChallengeSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    difficulty: row.difficulty,
    gridSize: row.grid_size,
    isAnimated: row.is_animated,
    previewFrames: row.first_preview_frame ? [row.first_preview_frame] : [],
    orderIndex: row.order_index,
  };
}

function mapChallengeDetail(row: ChallengeDetailRow): ChallengeDetail {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    difficulty: row.difficulty,
    gridSize: row.grid_size,
    isAnimated: row.is_animated,
    previewFrames: row.preview_frames,
    orderIndex: row.order_index,
  };
}

export async function listChallenges(
  query: ListChallengesQuery,
): Promise<ListChallengesResponse> {
  const { page, limit, sortBy, order } = query;
  const key = buildCacheKey(["challenges", "list"], {
    page,
    limit,
    sortBy,
    order,
  });

  return withCache({
    key,
    ttlSeconds: CHALLENGE_CACHE_TTL_SECONDS,
    fetcher: async () => {
      const ascending = order === "asc";
      const from = (page - 1) * limit;
      const to = from + limit - 1;

      if (sortBy === "difficulty") {
        const { data, error } = await supabase
          .from("challenges")
          .select(SUMMARY_COLUMNS)
          .order("order_index", { ascending: true });

        if (error) {
          throw new Error(error.message);
        }

        const rows = (data ?? []) as ChallengeSummaryRow[];
        rows.sort((a, b) => {
          const diff =
            DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
          if (diff !== 0) {
            return ascending ? diff : -diff;
          }
          return a.order_index - b.order_index;
        });

        const total = rows.length;
        return {
          items: rows.slice(from, to + 1).map(mapChallengeSummary),
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        };
      }

      const sortColumn = sortBy === "title" ? "title" : "order_index";
      let req = supabase
        .from("challenges")
        .select(SUMMARY_COLUMNS, { count: "exact" })
        .order(sortColumn, { ascending });

      if (sortColumn !== "order_index") {
        req = req.order("order_index", { ascending: true });
      }

      const { data, count, error } = await req.range(from, to);
      if (error) {
        throw new Error(error.message);
      }

      const total = count ?? 0;
      const rows = (data ?? []) as ChallengeSummaryRow[];

      return {
        items: rows.map(mapChallengeSummary),
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      };
    },
  });
}

export async function getChallengeBySlug(
  slug: string,
): Promise<ChallengeDetail | null> {
  if (!slug || slug !== slug.trim()) {
    return null;
  }

  return withCache({
    key: buildCacheKey(["challenges", "detail", slug]),
    ttlSeconds: CHALLENGE_CACHE_TTL_SECONDS,
    fetcher: async () => {
      const { data, error } = await supabase
        .from("challenges")
        .select(DETAIL_COLUMNS)
        .eq("slug", slug)
        .maybeSingle();

      if (error) {
        throw new Error(error.message);
      }

      if (!data) {
        return null;
      }

      return mapChallengeDetail(data as ChallengeDetailRow);
    },
  });
}

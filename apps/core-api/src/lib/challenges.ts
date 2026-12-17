import type {
  ChallengeDetail,
  ChallengeSummary,
  Difficulty,
  ListChallengesQuery,
  ListChallengesResponse,
} from "@mixiblox/shared";
import { supabase } from "./supabase.js";

interface ChallengeSummaryRow {
  id: string;
  slug: string;
  title: string;
  difficulty: Difficulty;
  grid_size: number;
  is_animated: boolean;
  order_index: number;
}

interface ChallengeDetailRow extends ChallengeSummaryRow {
  reference_lua: string;
}

const SUMMARY_COLUMNS =
  "id, slug, title, difficulty, grid_size, is_animated, order_index";
const DETAIL_COLUMNS = `${SUMMARY_COLUMNS}, reference_lua`;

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
    orderIndex: row.order_index,
  };
}

function mapChallengeDetail(row: ChallengeDetailRow): ChallengeDetail {
  return {
    ...mapChallengeSummary(row),
    referenceLua: row.reference_lua,
  };
}

export async function listChallenges(
  query: ListChallengesQuery,
): Promise<ListChallengesResponse> {
  const { page, limit, sortBy, order } = query;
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
      const diff = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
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
}

export async function getChallengeBySlug(
  slug: string,
): Promise<ChallengeDetail | null> {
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
}

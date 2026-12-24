import {
  CHALLENGE_SORT_FIELDS,
  DIFFICULTIES,
  MAX_PAGE_LIMIT,
  SORT_ORDERS,
  type ChallengeSortBy,
  type ChallengeSummary,
  type Difficulty,
  type SortOrder,
} from "@mixiblox/shared";
import type {
  ChallengeDifficultyFilter,
  ChallengeFilterOption,
  ChallengeFilters,
  ChallengeModeFilter,
  ChallengeStatusFilter,
  ChallengeViewMode,
} from "../types/challenge";

export const CHALLENGE_PAGE_LIMIT = MAX_PAGE_LIMIT;
export const MAX_CHALLENGE_FETCH_PAGES = 20;

const DIFFICULTY_RANK: Record<Difficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
};

export const SORT_FIELD_LABELS: Record<ChallengeSortBy, string> = {
  orderIndex: "CATALOG",
  title: "TITLE",
  difficulty: "RATING",
};

export const DIFFICULTY_FILTER_OPTIONS: readonly ChallengeFilterOption<ChallengeDifficultyFilter>[] =
  [
    { value: "all", label: "ALL" },
    ...DIFFICULTIES.map((value) => ({
      value,
      label: value.toUpperCase(),
    })),
  ];

export const MODE_FILTER_OPTIONS: readonly ChallengeFilterOption<ChallengeModeFilter>[] =
  [
    { value: "all", label: "ALL" },
    { value: "static", label: "STATIC" },
    { value: "animated", label: "ANIMATED" },
  ];

export const STATUS_FILTER_OPTIONS: readonly ChallengeFilterOption<ChallengeStatusFilter>[] =
  [
    { value: "all", label: "ALL" },
    { value: "passed", label: "PASSED" },
    { value: "unsolved", label: "UNSOLVED" },
  ];

export const SORT_FIELD_OPTIONS: readonly ChallengeFilterOption<ChallengeSortBy>[] =
  CHALLENGE_SORT_FIELDS.map((value) => ({
    value,
    label: SORT_FIELD_LABELS[value],
  }));

export const DEFAULT_CHALLENGE_FILTERS: ChallengeFilters = {
  q: "",
  difficulty: "all",
  mode: "all",
  status: "all",
  sortBy: "orderIndex",
  order: "asc",
  page: 1,
  view: "grid",
};

function isOneOf<T extends string>(
  values: readonly T[],
  raw: string | null,
): raw is T {
  return raw !== null && values.includes(raw as T);
}

const VALID_DIFFICULTY_FILTERS: readonly ChallengeDifficultyFilter[] = [
  "all",
  ...DIFFICULTIES,
];
const VALID_MODE_FILTERS: readonly ChallengeModeFilter[] = [
  "all",
  "static",
  "animated",
];
const VALID_STATUS_FILTERS: readonly ChallengeStatusFilter[] = [
  "all",
  "passed",
  "unsolved",
];
const VALID_VIEW_MODES: readonly ChallengeViewMode[] = ["grid", "list"];

export function parseChallengeFilters(
  searchParams: URLSearchParams,
  isAuthenticated: boolean,
): ChallengeFilters {
  const difficultyParam = searchParams.get("difficulty");
  const modeParam = searchParams.get("mode");
  const statusParam = searchParams.get("status");
  const sortByParam = searchParams.get("sortBy");
  const orderParam = searchParams.get("order");
  const viewParam = searchParams.get("view");
  const rawPage = Number(searchParams.get("page"));

  return {
    q: searchParams.get("q") ?? DEFAULT_CHALLENGE_FILTERS.q,
    difficulty: isOneOf(VALID_DIFFICULTY_FILTERS, difficultyParam)
      ? difficultyParam
      : DEFAULT_CHALLENGE_FILTERS.difficulty,
    mode: isOneOf(VALID_MODE_FILTERS, modeParam)
      ? modeParam
      : DEFAULT_CHALLENGE_FILTERS.mode,
    status:
      isAuthenticated && isOneOf(VALID_STATUS_FILTERS, statusParam)
        ? statusParam
        : DEFAULT_CHALLENGE_FILTERS.status,
    sortBy: isOneOf(CHALLENGE_SORT_FIELDS, sortByParam)
      ? sortByParam
      : DEFAULT_CHALLENGE_FILTERS.sortBy,
    order: isOneOf(SORT_ORDERS, orderParam)
      ? orderParam
      : DEFAULT_CHALLENGE_FILTERS.order,
    page: Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1,
    view: isOneOf(VALID_VIEW_MODES, viewParam)
      ? viewParam
      : DEFAULT_CHALLENGE_FILTERS.view,
  };
}

export function serializeChallengeFilters(
  filters: ChallengeFilters,
): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.difficulty !== DEFAULT_CHALLENGE_FILTERS.difficulty) {
    params.set("difficulty", filters.difficulty);
  }
  if (filters.mode !== DEFAULT_CHALLENGE_FILTERS.mode) {
    params.set("mode", filters.mode);
  }
  if (filters.status !== DEFAULT_CHALLENGE_FILTERS.status) {
    params.set("status", filters.status);
  }
  if (filters.sortBy !== DEFAULT_CHALLENGE_FILTERS.sortBy) {
    params.set("sortBy", filters.sortBy);
  }
  if (filters.order !== DEFAULT_CHALLENGE_FILTERS.order) {
    params.set("order", filters.order);
  }
  if (filters.page > 1) params.set("page", String(filters.page));
  if (filters.view !== DEFAULT_CHALLENGE_FILTERS.view) {
    params.set("view", filters.view);
  }
  return params;
}

export function hasClientFilters(filters: ChallengeFilters): boolean {
  return (
    filters.q.trim().length > 0 ||
    filters.difficulty !== "all" ||
    filters.mode !== "all" ||
    filters.status !== "all"
  );
}

export function filterAndSortChallenges(
  items: readonly ChallengeSummary[],
  filters: ChallengeFilters,
  passedIds: ReadonlySet<string>,
): ChallengeSummary[] {
  const query = filters.q.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (query) {
      const matchesQuery =
        item.title.toLowerCase().includes(query) ||
        item.slug.toLowerCase().includes(query);
      if (!matchesQuery) return false;
    }

    if (filters.difficulty !== "all" && item.difficulty !== filters.difficulty) {
      return false;
    }

    if (filters.mode === "static" && item.isAnimated) return false;
    if (filters.mode === "animated" && !item.isAnimated) return false;

    if (filters.status === "passed" && !passedIds.has(item.id)) return false;
    if (filters.status === "unsolved" && passedIds.has(item.id)) return false;

    return true;
  });

  const dir = filters.order === "asc" ? 1 : -1;
  return [...filtered].sort((a, b) => {
    if (filters.sortBy === "title") {
      const cmp = a.title.localeCompare(b.title);
      return cmp !== 0 ? cmp * dir : a.orderIndex - b.orderIndex;
    }
    if (filters.sortBy === "difficulty") {
      const cmp = DIFFICULTY_RANK[a.difficulty] - DIFFICULTY_RANK[b.difficulty];
      return cmp !== 0 ? cmp * dir : a.orderIndex - b.orderIndex;
    }
    return (a.orderIndex - b.orderIndex) * dir;
  });
}

export interface PosterFallbackStyle {
  bgClass: string;
  accentClass: string;
  textClass: string;
}

const POSTER_FALLBACK_STYLES: readonly PosterFallbackStyle[] = [
  {
    bgClass: "bg-vh-ink-surface",
    accentClass: "bg-vh-teal-bright",
    textClass: "text-vh-ink-inverse",
  },
  {
    bgClass: "bg-vh-surface-alt",
    accentClass: "bg-vh-ink",
    textClass: "text-vh-ink",
  },
  {
    bgClass: "bg-vh-teal",
    accentClass: "bg-vh-ink-inverse",
    textClass: "text-vh-ink-inverse",
  },
  {
    bgClass: "bg-vh-amber",
    accentClass: "bg-vh-on-amber",
    textClass: "text-vh-on-amber",
  },
];

export function getPosterFallbackStyle(
  orderIndex: number,
): PosterFallbackStyle {
  const index = Math.abs(orderIndex) % POSTER_FALLBACK_STYLES.length;
  return POSTER_FALLBACK_STYLES[index];
}

export function getNextSortOrder(current: SortOrder): SortOrder {
  return current === "asc" ? "desc" : "asc";
}

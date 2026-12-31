import {
  ChallengeDetailSchema,
  ListChallengesResponseSchema,
  MAX_PAGE_LIMIT,
  type ChallengeDetail,
  type ChallengeSortBy,
  type ChallengeSummary,
  type Difficulty,
  type SortOrder,
  type SubmissionSummary,
} from "@mixiblox/shared";
import type { BadgeVariant } from "../types/ui";
import { api } from "./api";
import { listSubmissions } from "./submissionMeta";

const PAGE_FETCH_BATCH_SIZE = 4;

async function fetchRemainingPages<T>(
  totalPages: number,
  fetchPage: (page: number) => Promise<T[]>,
): Promise<T[]> {
  const results: T[] = [];
  for (let start = 2; start <= totalPages; start += PAGE_FETCH_BATCH_SIZE) {
    const end = Math.min(totalPages, start + PAGE_FETCH_BATCH_SIZE - 1);
    const batch: Promise<T[]>[] = [];
    for (let page = start; page <= end; page++) {
      batch.push(fetchPage(page));
    }
    const pages = await Promise.all(batch);
    for (const items of pages) {
      results.push(...items);
    }
  }
  return results;
}

export const DIFFICULTY_BADGE: Record<Difficulty, BadgeVariant> = {
  easy: "success",
  medium: "amber",
  hard: "danger",
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

export const DIFFICULTY_ACCENT_BAR: Record<Difficulty, string> = {
  easy: "bg-vh-success",
  medium: "bg-vh-amber",
  hard: "bg-vh-danger",
};

export function formatChallengeIndex(orderIndex: number): string {
  return String(orderIndex + 1).padStart(2, "0");
}

export function formatChallengeMode(isAnimated: boolean): string {
  return isAnimated ? "Animated" : "Static";
}

export function fetchChallengeDetail(
  slug: string,
  signal?: AbortSignal,
): Promise<ChallengeDetail> {
  return api.get(`/api/challenges/${encodeURIComponent(slug)}`, {
    schema: ChallengeDetailSchema,
    signal,
  });
}

export async function fetchAllChallenges(
  sortBy: ChallengeSortBy,
  order: SortOrder,
  signal: AbortSignal,
): Promise<{ items: ChallengeSummary[]; total: number }> {
  const baseQuery = `limit=${MAX_PAGE_LIMIT}&sortBy=${sortBy}&order=${order}`;
  const firstPage = await api.get(`/api/challenges?page=1&${baseQuery}`, {
    schema: ListChallengesResponseSchema,
    signal,
  });

  if (firstPage.totalPages <= 1) {
    return { items: firstPage.items, total: firstPage.total };
  }

  const rest = await fetchRemainingPages(firstPage.totalPages, async (page) => {
    const res = await api.get(`/api/challenges?page=${page}&${baseQuery}`, {
      schema: ListChallengesResponseSchema,
      signal,
    });
    return res.items;
  });

  return {
    items: [...firstPage.items, ...rest],
    total: firstPage.total,
  };
}

export async function fetchPassedSubmissions(
  signal: AbortSignal,
): Promise<SubmissionSummary[]> {
  const firstPage = await listSubmissions(
    { limit: MAX_PAGE_LIMIT, page: 1, status: "PASSED" },
    signal,
  );

  if (firstPage.total <= firstPage.items.length) {
    return firstPage.items;
  }

  const rest = await fetchRemainingPages(firstPage.totalPages, async (page) => {
    const res = await listSubmissions(
      { limit: MAX_PAGE_LIMIT, page, status: "PASSED" },
      signal,
    );
    return res.items;
  });

  return [...firstPage.items, ...rest];
}

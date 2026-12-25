import {
  ChallengeDetailSchema,
  MAX_PAGE_LIMIT,
  type ChallengeDetail,
  type Difficulty,
  type SubmissionSummary,
} from "@mixiblox/shared";
import type { BadgeVariant } from "../types/ui";
import { api } from "./api";
import { listSubmissions } from "./submissionMeta";

const MAX_PASSED_PAGES = 10;

export const DIFFICULTY_BADGE: Record<Difficulty, BadgeVariant> = {
  easy: "success",
  medium: "amber-tint",
  hard: "danger",
};

export const DIFFICULTY_ACCENT_BAR: Record<Difficulty, string> = {
  easy: "bg-vh-success",
  medium: "bg-vh-amber",
  hard: "bg-vh-danger",
};

export function formatChallengeIndex(orderIndex: number): string {
  return String(orderIndex + 1).padStart(2, "0");
}

export function formatChallengeCode(orderIndex: number): string {
  return `CH-${formatChallengeIndex(orderIndex)}`;
}

export function formatChallengeMode(isAnimated: boolean): string {
  return isAnimated ? "ANIMATED" : "STATIC";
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

  const lastPage = Math.min(firstPage.totalPages, MAX_PASSED_PAGES);
  const extraRequests = [];
  for (let page = 2; page <= lastPage; page++) {
    extraRequests.push(
      listSubmissions({ limit: MAX_PAGE_LIMIT, page, status: "PASSED" }, signal),
    );
  }

  const extraPages = await Promise.all(extraRequests);
  return [...firstPage.items, ...extraPages.flatMap((res) => res.items)];
}

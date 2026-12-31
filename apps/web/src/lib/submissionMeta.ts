import {
  CreateSubmissionResponseSchema,
  ListSubmissionsResponseSchema,
  MAX_PAGE_LIMIT,
  SORT_ORDERS,
  SUBMISSION_SORT_FIELDS,
  SUBMISSION_STATUSES,
  SubmissionDetailSchema,
  type CreateSubmissionResponse,
  type ListSubmissionsResponse,
  type SortOrder,
  type SubmissionDetail,
  type SubmissionSortBy,
  type SubmissionStatus,
} from "@mixiblox/shared";
import type {
  SubmissionFilterOption,
  SubmissionFilters,
  SubmissionStatusFilter,
} from "../types/submission";
import type { BadgeVariant } from "../types/ui";
import { api } from "./api";
import { isOneOf } from "./challengesData";

export const SUBMISSION_STATUS_BADGE: Record<SubmissionStatus, BadgeVariant> = {
  PENDING: "amber",
  PASSED: "success",
  FAILED: "danger",
  TIMEOUT: "amber",
  ERROR: "danger",
};

export const SUBMISSION_STATUS_LABELS: Record<SubmissionStatus, string> = {
  PENDING: "Pending",
  PASSED: "Passed",
  FAILED: "Failed",
  TIMEOUT: "Timeout",
  ERROR: "Error",
};

const SUBMISSION_SORT_LABELS: Record<SubmissionSortBy, string> = {
  createdAt: "Date",
  codeLength: "Size",
  executionMs: "Time",
  matchPercent: "Match",
};

export const SUBMISSION_STATUS_FILTER_OPTIONS: readonly SubmissionFilterOption<SubmissionStatusFilter>[] =
  [
    { value: "all", label: "All" },
    ...SUBMISSION_STATUSES.map((value) => ({
      value,
      label: SUBMISSION_STATUS_LABELS[value],
    })),
  ];

export const SUBMISSION_SORT_FIELD_OPTIONS: readonly SubmissionFilterOption<SubmissionSortBy>[] =
  SUBMISSION_SORT_FIELDS.map((value) => ({
    value,
    label: SUBMISSION_SORT_LABELS[value],
  }));

export const DEFAULT_SUBMISSION_FILTERS: SubmissionFilters = {
  status: "all",
  challengeId: "",
  sortBy: "createdAt",
  order: "desc",
  page: 1,
};

const VALID_STATUS_FILTERS: readonly SubmissionStatusFilter[] = [
  "all",
  ...SUBMISSION_STATUSES,
];

export function hasSubmissionFilters(filters: SubmissionFilters): boolean {
  return (
    filters.status !== DEFAULT_SUBMISSION_FILTERS.status ||
    filters.challengeId.trim().length > 0 ||
    filters.sortBy !== DEFAULT_SUBMISSION_FILTERS.sortBy ||
    filters.order !== DEFAULT_SUBMISSION_FILTERS.order
  );
}

export function parseSubmissionFilters(
  searchParams: URLSearchParams,
): SubmissionFilters {
  const statusParam = searchParams.get("status");
  const sortByParam = searchParams.get("sortBy");
  const orderParam = searchParams.get("order");
  const rawPage = Number(searchParams.get("page"));

  const rawChallengeId = searchParams.get("challengeId")?.trim() ?? "";
  const validChallengeId = SubmissionDetailSchema.shape.challengeId.safeParse(
    rawChallengeId,
  ).success
    ? rawChallengeId
    : DEFAULT_SUBMISSION_FILTERS.challengeId;

  return {
    status: isOneOf(VALID_STATUS_FILTERS, statusParam)
      ? statusParam
      : DEFAULT_SUBMISSION_FILTERS.status,
    challengeId: validChallengeId,
    sortBy: isOneOf(SUBMISSION_SORT_FIELDS, sortByParam)
      ? sortByParam
      : DEFAULT_SUBMISSION_FILTERS.sortBy,
    order: isOneOf(SORT_ORDERS, orderParam)
      ? orderParam
      : DEFAULT_SUBMISSION_FILTERS.order,
    page: Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1,
  };
}

export function serializeSubmissionFilters(
  filters: SubmissionFilters,
): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.status !== DEFAULT_SUBMISSION_FILTERS.status) {
    params.set("status", filters.status);
  }
  if (filters.challengeId.trim()) {
    params.set("challengeId", filters.challengeId.trim());
  }
  if (filters.sortBy !== DEFAULT_SUBMISSION_FILTERS.sortBy) {
    params.set("sortBy", filters.sortBy);
  }
  if (filters.order !== DEFAULT_SUBMISSION_FILTERS.order) {
    params.set("order", filters.order);
  }
  if (filters.page > 1) {
    params.set("page", String(filters.page));
  }
  return params;
}

export function formatMatchPercent(value: number | null): string {
  return value === null ? "--" : `${value.toFixed(1)}%`;
}

export function formatExecutionMs(value: number | null): string {
  return value === null ? "--" : `${value} ms`;
}

export function formatCodeBytes(value: number): string {
  return `${value} B`;
}

export function formatSubmissionDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function createSubmission(
  challengeId: string,
  luaCode: string,
  signal?: AbortSignal,
): Promise<CreateSubmissionResponse> {
  return api.post(
    "/api/submissions",
    { challengeId, luaCode },
    { schema: CreateSubmissionResponseSchema, signal },
  );
}

export function fetchSubmissionById(
  id: string,
  signal?: AbortSignal,
): Promise<SubmissionDetail> {
  return api.get(`/api/submissions/${encodeURIComponent(id)}`, {
    schema: SubmissionDetailSchema,
    signal,
  });
}

export function listSubmissions(
  query: {
    page?: number;
    limit?: number;
    challengeId?: string;
    status?: SubmissionStatus;
    sortBy?: SubmissionSortBy;
    order?: SortOrder;
  },
  signal?: AbortSignal,
): Promise<ListSubmissionsResponse> {
  const params = new URLSearchParams();
  params.set("page", String(query.page ?? 1));
  params.set("limit", String(query.limit ?? MAX_PAGE_LIMIT));
  if (query.challengeId) params.set("challengeId", query.challengeId);
  if (query.status) params.set("status", query.status);
  if (query.sortBy) params.set("sortBy", query.sortBy);
  if (query.order) params.set("order", query.order);

  return api.get(`/api/submissions?${params.toString()}`, {
    schema: ListSubmissionsResponseSchema,
    signal,
  });
}

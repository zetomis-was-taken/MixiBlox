import type {
  Submission,
  SubmissionDetail,
  SubmissionSortBy,
  SubmissionStatus,
  SubmissionSummary,
  SortOrder,
} from "@mixiblox/shared";

export type SubmissionStatusFilter = "all" | SubmissionStatus;

export interface SubmissionFilters {
  status: SubmissionStatusFilter;
  challengeId: string;
  sortBy: SubmissionSortBy;
  order: SortOrder;
  page: number;
}

export interface SubmissionFilterOption<T extends string> {
  value: T;
  label: string;
}

export interface UseSubmissionRealtimeOptions {
  submissionId?: string | null;
  userId?: string | null;
  enabled?: boolean;
  isPending?: boolean;
  onUpdate: (submission: Submission) => void;
  onSync?: () => Promise<unknown> | void;
}

export interface SubmissionsDataState {
  loading: boolean;
  error: string | null;
  items: SubmissionSummary[];
  total: number;
  totalPages: number;
  page: number;
  retry: () => void;
}

export interface SubmissionDetailState {
  loading: boolean;
  error: string | null;
  submission: SubmissionDetail | null;
  retry: () => void;
}

export interface SubmissionStatusBadgeProps {
  status: SubmissionStatus;
  className?: string;
}

export interface SubmissionsFiltersProps {
  filters: SubmissionFilters;
  hasActiveFilters: boolean;
  resultCount: number;
  onUpdate: (patch: Partial<SubmissionFilters>) => void;
  onReset: () => void;
}

export interface SubmissionsTableProps {
  items: SubmissionSummary[];
  showChallenge?: boolean;
}

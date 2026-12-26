import type {
  ChallengeDetail,
  LeaderboardResponse,
  LeaderboardSortBy,
  ListSubmissionsResponse,
  SortOrder,
  SubmissionStatus,
} from "@mixiblox/shared";

export type WorkspaceTab = "preview" | "leaderboard" | "submissions";

export type PreviewViewMode = "output" | "reference" | "diff";

export interface LeaderboardSortOption {
  value: LeaderboardSortBy;
  label: string;
}

export interface ChallengeDetailState {
  loading: boolean;
  error: string | null;
  challenge: ChallengeDetail | null;
  retry: () => void;
}

export interface LeaderboardState {
  loading: boolean;
  error: string | null;
  data: LeaderboardResponse | null;
  sortBy: LeaderboardSortBy;
  order: SortOrder;
  page: number;
  setSortBy: (sortBy: LeaderboardSortBy) => void;
  toggleOrder: () => void;
  setPage: (page: number) => void;
  retry: () => void;
}

export interface ChallengeLeaderboardProps {
  slug: string;
  refreshKey?: number;
}

export interface ChallengeSubmissionsListProps {
  challengeId: string;
  refreshKey?: number;
}

export interface GradingBannerSubmission {
  id: string;
  status: SubmissionStatus;
  matchPercent: number | null;
  executionMs: number | null;
  errorMessage: string | null;
}

export interface GradingStatusBannerProps {
  submission: GradingBannerSubmission;
}

export interface ChallengeWorkspaceProps {
  challenge: ChallengeDetail;
}

export interface ChallengeSubmissionsState {
  loading: boolean;
  error: string | null;
  data: ListSubmissionsResponse | null;
  page: number;
  setPage: (page: number) => void;
  retry: () => void;
}

import type { FrameBuffer } from "@mixiblox/lua-runtime";
import type {
  ChallengeSortBy,
  ChallengeSummary,
  Difficulty,
  SortOrder,
} from "@mixiblox/shared";

export type ChallengeViewMode = "grid" | "list";
export type ChallengeModeFilter = "all" | "static" | "animated";
export type ChallengeStatusFilter = "all" | "passed" | "unsolved";
export type ChallengeDifficultyFilter = "all" | Difficulty;

export interface ChallengeFilters {
  q: string;
  difficulty: ChallengeDifficultyFilter;
  mode: ChallengeModeFilter;
  status: ChallengeStatusFilter;
  sortBy: ChallengeSortBy;
  order: SortOrder;
  page: number;
  view: ChallengeViewMode;
}

export interface ChallengeFilterOption<T extends string> {
  value: T;
  label: string;
}

export interface ChallengesDataState {
  loading: boolean;
  error: string | null;
  items: ChallengeSummary[];
  total: number;
  totalCatalogCount: number;
  totalPages: number;
  page: number;
  passedIds: ReadonlySet<string>;
  retry: () => void;
}

export interface ChallengesHeroProps {
  totalCatalogCount: number;
  passedCount: number;
  isAuthenticated: boolean;
}

export interface ChallengesToolbarProps {
  filters: ChallengeFilters;
  isAuthenticated: boolean;
  hasActiveFilters: boolean;
  resultCount: number;
  onUpdate: (patch: Partial<ChallengeFilters>) => void;
  onReset: () => void;
}

export interface ChallengeCardProps {
  challenge: ChallengeSummary;
  isPassed: boolean;
  artworkFrame?: FrameBuffer;
}

export interface ChallengePosterArtProps {
  challenge: ChallengeSummary;
  artworkFrame?: FrameBuffer;
  size?: "poster" | "thumb";
  className?: string;
}

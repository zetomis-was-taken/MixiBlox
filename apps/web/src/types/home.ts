import type { ChallengeSummary } from "@mixiblox/shared";

export type AppNavIconId =
  | "sandbox"
  | "home"
  | "challenges"
  | "history"
  | "docs"
  | "profile";

export interface AppNavItem {
  id: AppNavIconId;
  label: string;
  to: string;
}

export interface AppNavIconProps {
  id: AppNavIconId;
}

export interface HomeStats {
  passedCount: number;
  totalChallenges: number;
  totalSubmissions: number;
  avgPassBytes: number | null;
}

export interface HomeDataState {
  loading: boolean;
  error: string | null;
  stats: HomeStats;
  nextChallenges: ChallengeSummary[];
  retry: () => void;
}

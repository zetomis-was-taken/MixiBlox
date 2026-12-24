import type {
  ChallengeSummary,
  Profile,
  SubmissionSummary,
} from "@mixiblox/shared";

export type AppNavIconId =
  | "sandbox"
  | "home"
  | "challenges"
  | "history"
  | "profile";

export interface AppNavItem {
  id: AppNavIconId;
  label: string;
  to: string;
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
  profile: Profile | null;
  stats: HomeStats;
  nextChallenges: ChallengeSummary[];
  recentSubmissions: SubmissionSummary[];
  retry: () => void;
}

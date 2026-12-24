import type { ChallengeSummary, SubmissionSummary } from "@mixiblox/shared";
import type { AppNavItem, HomeStats } from "../types/home";
import { cn } from "./cn";

export const APP_NAV_TOP_ITEMS: readonly AppNavItem[] = [
  { id: "sandbox", label: "Sandbox", to: "/sandbox" },
  { id: "home", label: "Home", to: "/home" },
  { id: "challenges", label: "Challenges", to: "/challenges" },
  { id: "history", label: "History", to: "/submissions" },
];

export const SIDEBAR_ITEM_BASE =
  "h-11 w-11 flex items-center justify-center rounded-none transition-colors duration-100 ease-vh focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal";

export function getSidebarLinkClass(isActive: boolean): string {
  return cn(
    SIDEBAR_ITEM_BASE,
    isActive
      ? "bg-vh-ink text-vh-ink-inverse"
      : "text-vh-ink hover:bg-vh-surface-alt",
  );
}

export function computeHomeStats(
  totalSubmissions: number,
  passedSubmissions: readonly SubmissionSummary[],
  totalChallenges: number,
): HomeStats {
  const passedChallengeIds = new Set(
    passedSubmissions.map((submission) => submission.challengeId),
  );
  const avgPassBytes =
    passedSubmissions.length > 0
      ? Math.round(
          passedSubmissions.reduce(
            (sum, submission) => sum + submission.codeLength,
            0,
          ) / passedSubmissions.length,
        )
      : null;

  return {
    passedCount: passedChallengeIds.size,
    totalChallenges,
    totalSubmissions,
    avgPassBytes,
  };
}

export function pickNextChallenges(
  challenges: readonly ChallengeSummary[],
  passedSubmissions: readonly SubmissionSummary[],
  limit = 3,
): ChallengeSummary[] {
  const passedIds = new Set(
    passedSubmissions.map((submission) => submission.challengeId),
  );
  const unpassed = challenges.filter((challenge) => !passedIds.has(challenge.id));

  if (unpassed.length >= limit) {
    return unpassed.slice(0, limit);
  }

  const passed = challenges.filter((challenge) => passedIds.has(challenge.id));
  return [...unpassed, ...passed].slice(0, limit);
}

export function formatChallengeCode(orderIndex: number): string {
  return `CH-${String(orderIndex).padStart(2, "0")}`;
}

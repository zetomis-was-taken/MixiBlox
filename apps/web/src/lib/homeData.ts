import type { ChallengeSummary, SubmissionSummary } from "@mixiblox/shared";
import type { AppNavItem, HomeStats } from "../types/home";
import { cn } from "./cn";

export const APP_NAV_TOP_ITEMS: readonly AppNavItem[] = [
  { id: "home", label: "Home", to: "/home" },
  { id: "challenges", label: "Challenges", to: "/challenges" },
  { id: "sandbox", label: "Sandbox", to: "/sandbox" },
  { id: "history", label: "History", to: "/submissions" },
  { id: "docs", label: "Docs", to: "/docs" },
];

export const SIDEBAR_ITEM_BASE =
  "h-10 w-10 flex items-center justify-center rounded-none transition-colors duration-100 ease-vh focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal";

export function getSidebarLinkClass(isActive: boolean): string {
  return cn(
    SIDEBAR_ITEM_BASE,
    isActive
      ? "bg-vh-ink text-vh-on-ink"
      : "text-vh-ink-secondary hover:bg-vh-surface-alt hover:text-vh-ink",
  );
}

export function computeHomeStats(
  totalSubmissions: number,
  passedSubmissions: readonly SubmissionSummary[],
  totalChallenges: number,
): HomeStats {
  const bestBytesByChallenge = new Map<string, number>();
  for (const submission of passedSubmissions) {
    const prev = bestBytesByChallenge.get(submission.challengeId);
    if (prev === undefined || submission.codeLength < prev) {
      bestBytesByChallenge.set(submission.challengeId, submission.codeLength);
    }
  }

  const bestLengths = Array.from(bestBytesByChallenge.values());
  const avgPassBytes =
    bestLengths.length > 0
      ? Math.round(
          bestLengths.reduce((sum, length) => sum + length, 0) /
            bestLengths.length,
        )
      : null;

  return {
    passedCount: bestBytesByChallenge.size,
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

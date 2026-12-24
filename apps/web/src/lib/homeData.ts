import type { ChallengeSummary, SubmissionSummary } from "@mixiblox/shared";
import type { AppNavItem, HomeStats } from "../types/home";

export const APP_NAV_TOP_ITEMS: readonly AppNavItem[] = [
  { id: "sandbox", label: "Sandbox", to: "/sandbox" },
  { id: "home", label: "Home", to: "/home" },
  { id: "challenges", label: "Challenges", to: "/challenges" },
  { id: "history", label: "History", to: "/submissions" },
];

export function computeHomeStats(
  allSubmissions: readonly SubmissionSummary[],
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
    totalSubmissions: Math.max(totalSubmissions, allSubmissions.length),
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
  const sorted = [...challenges].sort((a, b) => a.orderIndex - b.orderIndex);
  const unpassed = sorted.filter((challenge) => !passedIds.has(challenge.id));

  if (unpassed.length >= limit) {
    return unpassed.slice(0, limit);
  }

  const passed = sorted.filter((challenge) => passedIds.has(challenge.id));
  return [...unpassed, ...passed].slice(0, limit);
}

export function formatChallengeCode(orderIndex: number): string {
  return `CH-${String(orderIndex).padStart(2, "0")}`;
}

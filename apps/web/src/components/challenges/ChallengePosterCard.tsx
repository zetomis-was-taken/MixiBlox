import { Link } from "react-router";
import {
  DIFFICULTY_ACCENT_BAR,
  DIFFICULTY_BADGE,
  formatChallengeCode,
  formatChallengeMode,
} from "../../lib/challengeMeta";
import { cn } from "../../lib/cn";
import type { ChallengeCardProps } from "../../types/challenge";
import { Badge } from "../ui";
import { ChallengePosterArt } from "./ChallengePosterArt";

export function ChallengePosterCard({
  challenge,
  isPassed,
  artworkUrl,
}: ChallengeCardProps) {
  const code = formatChallengeCode(challenge.orderIndex);
  const mode = formatChallengeMode(challenge.isAnimated);

  return (
    <Link
      to={`/challenges/${challenge.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-none border-2 border-vh-border-strong bg-vh-ink-surface text-vh-ink-inverse",
        "transition-colors duration-100 ease-vh hover:border-vh-teal",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal",
      )}
    >
      <div className="flex items-center justify-between gap-2 bg-vh-ink-surface px-2.5 py-1.5 border-b border-vh-ink-surface-border">
        <span className="font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-vh-teal-bright tabular-nums">
          {code}
        </span>
        {isPassed && (
          <Badge variant="amber" chamfer className="py-0">
            PASSED
          </Badge>
        )}
      </div>

      <div className="relative aspect-square w-full shrink-0 overflow-hidden bg-vh-ink-surface">
        <ChallengePosterArt
          challenge={challenge}
          artworkUrl={artworkUrl}
          size="poster"
        />

        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-vh-teal px-3 py-2 text-vh-ink-inverse opacity-0 transition-opacity duration-100 ease-vh group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="font-hud text-[11px] font-bold uppercase tracking-[0.12em]">
            {isPassed ? "RETRY" : "SOLVE"}
          </span>
          <span className="font-hud text-xs font-bold" aria-hidden="true">
            &gt;&gt;
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2 bg-vh-ink-surface px-3 pt-2.5 pb-3 border-t-2 border-vh-ink-surface-border">
        <h2 className="font-display text-2xl sm:text-[1.65rem] font-extrabold uppercase leading-[0.92] tracking-[-0.01em] text-vh-ink-inverse line-clamp-2">
          {challenge.title}
        </h2>

        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-vh-ink-inverse tabular-nums">
            {mode}
          </span>
          <Badge variant={DIFFICULTY_BADGE[challenge.difficulty]}>
            {challenge.difficulty}
          </Badge>
        </div>
      </div>

      <span
        aria-hidden="true"
        className={cn(
          "h-1.5 w-full shrink-0",
          DIFFICULTY_ACCENT_BAR[challenge.difficulty],
        )}
      />
    </Link>
  );
}

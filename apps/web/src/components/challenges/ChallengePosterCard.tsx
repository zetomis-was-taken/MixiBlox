import { Link } from "react-router";
import {
  DIFFICULTY_BADGE,
  DIFFICULTY_LABELS,
  formatChallengeMode,
} from "../../lib/challengeMeta";
import { cn } from "../../lib/cn";
import type { ChallengeCardProps } from "../../types/challenge";
import { Badge } from "../ui";
import { ChallengePosterArt } from "./ChallengePosterArt";

export function ChallengePosterCard({
  challenge,
  isPassed,
  artworkFrame,
}: ChallengeCardProps) {
  const mode = formatChallengeMode(challenge.isAnimated);

  return (
    <Link
      to={`/challenges/${challenge.slug}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-none border border-vh-border bg-vh-canvas text-vh-ink",
        "transition-colors duration-100 ease-vh hover:border-vh-teal",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal",
      )}
    >
      <div className="relative aspect-square w-full shrink-0 overflow-hidden border-b border-vh-border bg-vh-surface-alt">
        <ChallengePosterArt
          challenge={challenge}
          artworkFrame={artworkFrame}
          size="poster"
        />

        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-vh-teal px-3 py-2 text-vh-ink-inverse opacity-0 transition-opacity duration-100 ease-vh group-hover:opacity-100 group-focus-visible:opacity-100">
          <span className="font-hud text-[11px] font-bold uppercase tracking-[0.08em]">
            {isPassed ? "Retry Challenge" : "Solve Challenge"}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3 p-3.5">
        <div className="flex flex-col gap-1">
          <h2 className="font-sans text-base font-bold leading-snug tracking-tight text-vh-ink line-clamp-2 transition-colors duration-100 group-hover:text-vh-teal-text">
            {challenge.title}
          </h2>
          <span className="font-mono text-xs text-vh-ink-muted">{mode}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-vh-border">
          <Badge variant={DIFFICULTY_BADGE[challenge.difficulty]}>
            {DIFFICULTY_LABELS[challenge.difficulty]}
          </Badge>
          {isPassed && <Badge variant="success">Passed</Badge>}
        </div>
      </div>
    </Link>
  );
}

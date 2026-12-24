import { Link } from "react-router";
import {
  DIFFICULTY_ACCENT_BAR,
  DIFFICULTY_BADGE,
  formatChallengeCode,
  formatChallengeIndex,
  formatChallengeMode,
} from "../../lib/challengeMeta";
import { cn } from "../../lib/cn";
import type { ChallengeCardProps } from "../../types/challenge";
import { Badge } from "../ui";
import { ChallengePosterArt } from "./ChallengePosterArt";

export function ChallengeListRow({
  challenge,
  isPassed,
  artworkUrl,
}: ChallengeCardProps) {
  const index = formatChallengeIndex(challenge.orderIndex);
  const code = formatChallengeCode(challenge.orderIndex);
  const mode = formatChallengeMode(challenge.isAnimated);

  return (
    <Link
      to={`/challenges/${challenge.slug}`}
      className={cn(
        "group relative grid grid-cols-[4px_64px_1fr_auto] sm:grid-cols-[4px_64px_56px_1fr_auto_auto] items-center gap-3 sm:gap-5 border-2 border-vh-border-strong bg-vh-canvas pr-4 transition-colors duration-100 ease-vh",
        "hover:bg-vh-surface hover:border-vh-teal",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal",
      )}
    >
      {/* Flat Difficulty Edge Bar */}
      <span
        aria-hidden="true"
        className={cn("h-full w-full", DIFFICULTY_ACCENT_BAR[challenge.difficulty])}
      />

      {/* Square Pixelated Thumbnail */}
      <div className="h-16 w-16 my-2 border border-vh-border-strong overflow-hidden shrink-0">
        <ChallengePosterArt
          challenge={challenge}
          artworkUrl={artworkUrl}
          size="thumb"
        />
      </div>

      {/* Oversized Catalog Index */}
      <span className="hidden sm:block font-display text-4xl font-extrabold leading-none tabular-nums text-vh-ink">
        {index}
      </span>

      {/* Title & Metadata */}
      <div className="min-w-0 flex flex-col gap-1 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted tabular-nums">
            {code}
          </span>
          {isPassed && <Badge variant="amber">PASSED</Badge>}
        </div>
        <h2 className="font-display text-2xl font-extrabold uppercase leading-none tracking-[-0.01em] text-vh-ink truncate">
          {challenge.title}
        </h2>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-vh-ink-muted tabular-nums">
          {mode}
        </span>
      </div>

      {/* Rating Badge */}
      <div className="hidden sm:flex items-center">
        <Badge variant={DIFFICULTY_BADGE[challenge.difficulty]}>
          {challenge.difficulty}
        </Badge>
      </div>

      {/* Launch Action */}
      <div className="flex items-center justify-end">
        <span
          className={cn(
            "inline-flex min-h-9 items-center gap-1.5 border-2 border-vh-border-strong px-3 font-hud text-[11px] font-bold uppercase tracking-[0.1em] transition-colors duration-100 ease-vh",
            "bg-vh-canvas text-vh-ink group-hover:bg-vh-teal group-hover:border-vh-teal group-hover:text-vh-ink-inverse",
          )}
        >
          <span>{isPassed ? "RETRY" : "SOLVE"}</span>
          <span aria-hidden="true">&gt;&gt;</span>
        </span>
      </div>
    </Link>
  );
}

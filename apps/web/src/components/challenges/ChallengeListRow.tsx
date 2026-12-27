import { Link } from "react-router";
import { buttonClassName } from "../../lib/buttonStyles";
import {
  DIFFICULTY_BADGE,
  DIFFICULTY_LABELS,
  formatChallengeMode,
} from "../../lib/challengeMeta";
import { cn } from "../../lib/cn";
import type { ChallengeCardProps } from "../../types/challenge";
import { Badge } from "../ui";
import { ChallengePosterArt } from "./ChallengePosterArt";

export function ChallengeListRow({
  challenge,
  isPassed,
  artworkFrame,
}: ChallengeCardProps) {
  const mode = formatChallengeMode(challenge.isAnimated);

  return (
    <Link
      to={`/challenges/${challenge.slug}`}
      className={cn(
        "group grid grid-cols-[56px_1fr_auto] sm:grid-cols-[56px_1fr_auto_auto_auto] items-center gap-4 border border-vh-border bg-vh-canvas p-3 transition-colors duration-100 ease-vh",
        "hover:border-vh-teal hover:bg-vh-surface",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal",
      )}
    >
      <div className="h-14 w-14 shrink-0 border border-vh-border bg-vh-surface-alt overflow-hidden">
        <ChallengePosterArt
          challenge={challenge}
          artworkFrame={artworkFrame}
          size="thumb"
        />
      </div>

      <div className="min-w-0 flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="font-sans text-base font-bold leading-snug tracking-tight text-vh-ink truncate transition-colors duration-100 group-hover:text-vh-teal-text">
            {challenge.title}
          </h2>
          {isPassed && (
            <Badge variant="success" className="sm:hidden">
              Passed
            </Badge>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-vh-ink-muted">{mode}</span>
          <Badge
            variant={DIFFICULTY_BADGE[challenge.difficulty]}
            className="sm:hidden"
          >
            {DIFFICULTY_LABELS[challenge.difficulty]}
          </Badge>
        </div>
      </div>

      <div className="hidden sm:flex items-center">
        {isPassed && <Badge variant="success">Passed</Badge>}
      </div>

      <div className="hidden sm:flex items-center">
        <Badge variant={DIFFICULTY_BADGE[challenge.difficulty]}>
          {DIFFICULTY_LABELS[challenge.difficulty]}
        </Badge>
      </div>

      <div className="flex items-center justify-end">
        <span
          className={buttonClassName({
            variant: "secondary",
            size: "sm",
            className:
              "group-hover:border-vh-teal group-hover:text-vh-teal-text",
          })}
        >
          {isPassed ? "Retry" : "Solve"}
        </span>
      </div>
    </Link>
  );
}

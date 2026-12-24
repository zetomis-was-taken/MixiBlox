import { formatChallengeIndex } from "../../lib/challengeMeta";
import { getPosterFallbackStyle } from "../../lib/challengesData";
import { cn } from "../../lib/cn";
import type { ChallengePosterArtProps } from "../../types/challenge";

export function ChallengePosterArt({
  challenge,
  artworkUrl,
  size = "poster",
  className,
}: ChallengePosterArtProps) {
  const fallback = getPosterFallbackStyle(challenge.orderIndex);
  const indexLabel = formatChallengeIndex(challenge.orderIndex);

  if (artworkUrl) {
    return (
      <div
        className={cn(
          "relative w-full h-full overflow-hidden bg-vh-ink-surface",
          className,
        )}
      >
        <img
          src={artworkUrl}
          alt={`${challenge.title} preview`}
          draggable={false}
          className="h-full w-full object-contain object-center"
          style={{ imageRendering: "pixelated" }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex h-full w-full items-center justify-center overflow-hidden select-none",
        fallback.bgClass,
        fallback.textClass,
        className,
      )}
    >
      <span
        className={cn(
          "absolute top-0 right-0 h-full w-2",
          fallback.accentClass,
        )}
      />
      <span
        className={cn(
          "font-display font-extrabold leading-none tracking-[-0.04em] tabular-nums",
          size === "poster" ? "text-[7rem] sm:text-[8rem]" : "text-3xl",
        )}
      >
        {indexLabel}
      </span>
    </div>
  );
}

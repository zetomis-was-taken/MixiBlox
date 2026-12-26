import { getPosterFallbackStyle } from "../../lib/challengesData";
import { cn } from "../../lib/cn";
import type { ChallengePosterArtProps } from "../../types/challenge";

export function ChallengePosterArt({
  challenge,
  artworkUrl,
  size = "poster",
  className,
}: ChallengePosterArtProps) {
  if (artworkUrl) {
    return (
      <div
        className={cn(
          "relative h-full w-full overflow-hidden bg-vh-surface-alt",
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

  const fallback = getPosterFallbackStyle(challenge.orderIndex);
  const initial = challenge.title.trim().slice(0, 1).toUpperCase();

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
          "absolute top-0 right-0 h-full w-1.5",
          fallback.accentClass,
        )}
      />
      <span
        className={cn(
          "font-display font-extrabold leading-none",
          size === "poster" ? "text-6xl" : "text-2xl",
        )}
      >
        {initial}
      </span>
    </div>
  );
}

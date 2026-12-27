import { getPosterFallbackStyle } from "../../lib/challengesData";
import { cn } from "../../lib/cn";
import type { ChallengePosterArtProps } from "../../types/challenge";
import { ShaderCanvas } from "../shader";

export function ChallengePosterArt({
  challenge,
  artworkFrame,
  size = "poster",
  className,
}: ChallengePosterArtProps) {
  if (artworkFrame) {
    return (
      <ShaderCanvas
        mode="static"
        frame={artworkFrame}
        bare
        className={cn("h-full w-full overflow-hidden", className)}
      />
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

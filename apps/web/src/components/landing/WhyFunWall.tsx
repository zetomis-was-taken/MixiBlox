import "@fontsource/dela-gothic-one/400.css";
import "@fontsource/noto-sans-arabic/700.css";
import "@fontsource/noto-sans-devanagari/700.css";
import "@fontsource/noto-sans-kr/700.css";
import "@fontsource/noto-sans-sc/700.css";
import "@fontsource/noto-sans-thai/700.css";
import "@fontsource/playfair-display/700-italic.css";
import "@fontsource/syne/700.css";
import "@fontsource/syne/800.css";
import "@fontsource/unbounded/700.css";
import { useEffect, useState } from "react";
import {
  FUN_WALL_TILES,
  WHY_TILE_WIPE_DURATION_MS,
  createWhyTileMotions,
} from "../../lib/landingData";
import { cn } from "../../lib/cn";
import type { WhyFunWallProps } from "../../types/landing";

export function WhyFunWall({
  hasPlayed,
  canStart,
  onAnimationComplete,
}: WhyFunWallProps) {
  const [fontsReady, setFontsReady] = useState(hasPlayed);
  const [tileMotions] = useState(() =>
    createWhyTileMotions(FUN_WALL_TILES.length),
  );

  useEffect(() => {
    if (fontsReady) return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (!cancelled) setFontsReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [fontsReady]);

  const shouldAnimate = !hasPlayed && canStart && fontsReady;

  useEffect(() => {
    if (!shouldAnimate) return;
    const lastDelayMs = Math.max(...tileMotions.map((m) => m.delayMs));
    const timer = window.setTimeout(
      onAnimationComplete,
      lastDelayMs + WHY_TILE_WIPE_DURATION_MS,
    );
    return () => window.clearTimeout(timer);
  }, [shouldAnimate, onAnimationComplete, tileMotions]);

  return (
    <div className="relative z-10 h-full w-full overflow-y-auto">
      <div className="flex w-full flex-wrap items-stretch gap-1.5 p-1.5">
        {FUN_WALL_TILES.map((tile, index) => {
          const motion = tileMotions[index];
          return (
            <span
              key={tile.lang}
              lang={tile.lang}
              className={cn(
                "inline-flex flex-auto items-center justify-center leading-none select-none",
                tile.fontClass,
                tile.sizeClass,
                tile.toneClass,
                shouldAnimate && `vh-wipe-${motion.direction}`,
              )}
              style={
                hasPlayed
                  ? undefined
                  : shouldAnimate
                    ? { animationDelay: `${motion.delayMs}ms` }
                    : { clipPath: "inset(0 100% 0 0)" }
              }
            >
              {tile.text}
            </span>
          );
        })}
      </div>
    </div>
  );
}

import { lazy, Suspense, useEffect, useState } from "react";
import {
  WHY_INTRO_INITIAL_DELAY_MS,
  WHY_INTRO_STEP_MS,
  WHY_INTRO_WORDS,
  WHY_TILES_START_MS,
} from "../../lib/landingData";
import { cn } from "../../lib/cn";
import type { WhySectionProps } from "../../types/landing";

const WhyFunWall = lazy(() =>
  import("./WhyFunWall").then((m) => ({
    default: m.WhyFunWall,
  })),
);

export function WhySection({
  hasPlayed,
  onAnimationComplete,
}: WhySectionProps) {
  const [introDone, setIntroDone] = useState(hasPlayed);

  useEffect(() => {
    if (hasPlayed || introDone) return;
    const timer = window.setTimeout(
      () => setIntroDone(true),
      WHY_TILES_START_MS,
    );
    return () => window.clearTimeout(timer);
  }, [hasPlayed, introDone]);

  return (
    <section
      aria-label="Why MixiBlox — Fun in many languages"
      className="relative h-full w-full overflow-hidden bg-vh-canvas"
    >
      <h1 className="sr-only">Why MixiBlox — Fun</h1>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex flex-col items-center justify-center gap-1 px-4 text-center select-none"
      >
        {WHY_INTRO_WORDS.map((word, index) => (
          <span
            key={word}
            className={cn(
              "font-display font-extrabold uppercase leading-[0.88] tracking-tight text-vh-ink text-[clamp(4.5rem,14vw,11rem)]",
              !hasPlayed && "vh-why-word-in",
            )}
            style={
              hasPlayed
                ? undefined
                : {
                    animationDelay: `${WHY_INTRO_INITIAL_DELAY_MS + index * WHY_INTRO_STEP_MS}ms`,
                  }
            }
          >
            {word}
          </span>
        ))}
      </div>

      <Suspense fallback={null}>
        <WhyFunWall
          hasPlayed={hasPlayed}
          canStart={introDone}
          onAnimationComplete={onAnimationComplete}
        />
      </Suspense>
    </section>
  );
}

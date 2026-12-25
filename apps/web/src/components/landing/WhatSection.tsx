import { useEffect } from "react";
import { cn } from "../../lib/cn";
import {
  WHAT_REVEAL_STEP_MS,
  WHAT_REVEAL_TOTAL_MS,
} from "../../lib/landingData";
import type { WhatSectionProps } from "../../types/landing";
import { Heading } from "../ui";

export function WhatSection({
  canStart,
  hasPlayed,
  onAnimationComplete,
}: WhatSectionProps) {
  const shouldAnimate = !hasPlayed && canStart;
  const isHidden = !hasPlayed && !canStart;

  useEffect(() => {
    if (!shouldAnimate) return;
    const timer = window.setTimeout(onAnimationComplete, WHAT_REVEAL_TOTAL_MS);
    return () => window.clearTimeout(timer);
  }, [shouldAnimate, onAnimationComplete]);

  const itemClass = cn(isHidden && "opacity-0", shouldAnimate && "vh-what-in");

  return (
    <section
      aria-label="What is MixiBlox"
      className="flex h-full w-full flex-col justify-center overflow-y-auto bg-vh-canvas p-8 sm:p-14 text-vh-ink"
    >
      <div className="flex max-w-3xl flex-col gap-8">
        <Heading
          as="h1"
          variant="display"
          tone="light"
          size="hero"
          className={itemClass}
          style={shouldAnimate ? { animationDelay: "0ms" } : undefined}
        >
          WHAT?
        </Heading>

        <div
          className={cn(
            "bg-vh-surface border-2 border-vh-border-strong p-6 sm:p-8 text-vh-ink",
            itemClass,
          )}
          style={
            shouldAnimate
              ? { animationDelay: `${WHAT_REVEAL_STEP_MS}ms` }
              : undefined
          }
        >
          <p className="font-sans text-lg sm:text-xl font-medium leading-relaxed">
            MixiBlox is an interactive sandbox and challenge platform for learning{" "}
            <strong className="font-bold underline decoration-vh-teal decoration-2 underline-offset-4">
              fragment shader
            </strong>{" "}
            thinking through{" "}
            <strong className="font-bold underline decoration-vh-ink decoration-2 underline-offset-4">
              pixel art
            </strong>{" "}
            written in Lua.
          </p>
        </div>

        <p
          className={cn(
            "font-sans text-base sm:text-lg leading-relaxed text-vh-ink-secondary",
            itemClass,
          )}
          style={
            shouldAnimate
              ? { animationDelay: `${WHAT_REVEAL_STEP_MS * 2}ms` }
              : undefined
          }
        >
          Write a single function{" "}
          <code className="bg-vh-ink-surface px-2 py-0.5 font-mono text-sm font-bold text-vh-ink-inverse">
            main(x, y, t)
          </code>{" "}
          evaluated for every pixel on the grid. Paint static or animated frames
          with the 16-color Sweetie 16 palette, preview live in the
          browser via Lua WASM, and chase cleaner solutions on every challenge.
        </p>
      </div>
    </section>
  );
}

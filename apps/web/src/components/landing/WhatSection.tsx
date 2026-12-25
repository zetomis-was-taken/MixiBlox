import { COLOR_NAMES, PALETTE_HEX } from "@mixiblox/lua-runtime";
import { useEffect, useState } from "react";
import { cn } from "../../lib/cn";
import {
  WHAT_ANIMATION_TOTAL_MS,
  WHAT_PALETTE_START_MS,
  WHAT_PARAGRAPH_START_MS,
  WHAT_PARAGRAPH_WORD_STEP_MS,
  WHAT_PARAGRAPH_WORDS,
  WHAT_TAGLINES_START_MS,
  WHAT_TAGLINE_LINES,
  WHAT_TAGLINE_STEP_MS,
  WHAT_WANT_START_MS,
  WHAT_WORDMARK_LETTERS,
  WHAT_WORDMARK_START_MS,
  createWhatPaletteDelays,
} from "../../lib/landingData";
import type { WhatSectionProps } from "../../types/landing";
import { Logo } from "../ui/Logo";

export function WhatSection({
  canStart,
  hasPlayed,
  onAnimationComplete,
}: WhatSectionProps) {
  const [paletteDelays] = useState(() =>
    createWhatPaletteDelays(PALETTE_HEX.length),
  );
  const shouldAnimate = !hasPlayed && canStart;
  const isHidden = !hasPlayed && !canStart;

  useEffect(() => {
    if (!shouldAnimate) return;
    const timer = window.setTimeout(
      onAnimationComplete,
      WHAT_ANIMATION_TOTAL_MS,
    );
    return () => window.clearTimeout(timer);
  }, [shouldAnimate, onAnimationComplete]);

  return (
    <section
      aria-label="What is MixiBlox"
      className="relative h-full w-full overflow-x-hidden overflow-y-auto bg-vh-canvas p-6 sm:p-10 lg:p-12 xl:p-16 text-vh-ink"
    >
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute bottom-4 left-4 sm:bottom-8 sm:left-8 z-0 select-none",
          isHidden && "opacity-0",
          shouldAnimate && "vh-why-word-in",
        )}
        style={shouldAnimate ? { animationDelay: "0ms" } : undefined}
      >
        <Logo
          width={480}
          height={320}
          className="h-auto w-60 sm:w-80 lg:w-[26rem] xl:w-[32rem] text-vh-ink opacity-10"
        />
      </div>

      <div className="relative z-10 flex min-h-full w-full flex-col justify-center">
        <div className="flex w-full max-w-[38rem] flex-col gap-6 sm:gap-8 lg:ml-auto">
          <div className="flex flex-col gap-3 sm:gap-4">
            <h1
              aria-label="MIXIBLOX"
              className={cn(
                "flex flex-wrap items-baseline gap-x-[0.03em] text-[clamp(3.75rem,9vw,7.25rem)] leading-[0.85] text-vh-ink lg:justify-end",
                isHidden && "opacity-0",
                shouldAnimate && "vh-what-wordmark-wipe",
              )}
              style={
                shouldAnimate
                  ? { animationDelay: `${WHAT_WORDMARK_START_MS}ms` }
                  : undefined
              }
            >
              {WHAT_WORDMARK_LETTERS.map((letter, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  className={letter.className}
                >
                  {letter.char}
                </span>
              ))}
            </h1>

            <div
              aria-label="Sweetie 16 color palette"
              className={cn(
                "grid h-8 sm:h-10 w-full grid-cols-16 gap-px bg-vh-border-strong p-[2px]",
                isHidden && "opacity-0",
                shouldAnimate && "vh-why-word-in",
              )}
              style={
                shouldAnimate
                  ? { animationDelay: `${WHAT_PALETTE_START_MS}ms` }
                  : undefined
              }
            >
              {PALETTE_HEX.map((hex, index) => (
                <span
                  key={hex}
                  title={`${index}: ${COLOR_NAMES[index]} (${hex})`}
                  className={cn(
                    "h-full w-full",
                    isHidden && "opacity-0",
                    shouldAnimate && "vh-why-word-in",
                  )}
                  style={{
                    backgroundColor: hex,
                    ...(shouldAnimate
                      ? { animationDelay: `${paletteDelays[index]}ms` }
                      : undefined),
                  }}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[1fr_auto] items-stretch gap-4 sm:gap-6">
            <div className="flex flex-col justify-between gap-3 sm:gap-4 py-1 text-right">
              {WHAT_TAGLINE_LINES.map((line, index) => (
                <p
                  key={line.verb}
                  className={cn(
                    "font-sans text-lg sm:text-2xl xl:text-3xl font-medium leading-none tracking-tight text-vh-ink-secondary",
                    isHidden && "opacity-0",
                    shouldAnimate && "vh-what-in",
                  )}
                  style={
                    shouldAnimate
                      ? {
                          animationDelay: `${WHAT_TAGLINES_START_MS + index * WHAT_TAGLINE_STEP_MS}ms`,
                        }
                      : undefined
                  }
                >
                  <strong className="font-bold text-vh-ink">{line.verb}</strong>{" "}
                  {line.rest}
                </p>
              ))}
            </div>

            <div
              className={cn(
                "flex items-center justify-center border-2 border-vh-border-strong bg-vh-amber px-5 py-4 sm:px-8 sm:py-6 text-vh-on-amber",
                isHidden && "opacity-0",
                shouldAnimate && "vh-what-in",
              )}
              style={
                shouldAnimate
                  ? { animationDelay: `${WHAT_WANT_START_MS}ms` }
                  : undefined
              }
            >
              <span className="font-display text-5xl sm:text-7xl font-extrabold uppercase leading-[0.85] tracking-[-0.02em]">
                WANT
              </span>
            </div>
          </div>

          <p className="font-sans text-sm sm:text-base leading-relaxed text-vh-ink-secondary">
            {WHAT_PARAGRAPH_WORDS.map((word, index) => (
              <span key={index}>
                <span
                  className={cn(
                    isHidden && "opacity-0",
                    shouldAnimate && "vh-why-word-in",
                  )}
                  style={
                    shouldAnimate
                      ? {
                          animationDelay: `${WHAT_PARAGRAPH_START_MS + index * WHAT_PARAGRAPH_WORD_STEP_MS}ms`,
                        }
                      : undefined
                  }
                >
                  {word}
                </span>
                {index < WHAT_PARAGRAPH_WORDS.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}

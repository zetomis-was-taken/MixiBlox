import { useEffect, useState } from "react";
import { cn } from "../../lib/cn";
import {
  LANDING_INTRO_FADE_OUT_MS,
  LANDING_INTRO_HOLD_MS,
} from "../../lib/landingData";
import type { LandingIntroOverlayProps } from "../../types/landing";

export function LandingIntroOverlay({
  ready,
  onFinish,
}: LandingIntroOverlayProps) {
  const [holdDone, setHoldDone] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setHoldDone(true),
      LANDING_INTRO_HOLD_MS,
    );
    return () => window.clearTimeout(timer);
  }, []);

  const isFadingOut = ready && holdDone;

  useEffect(() => {
    if (!isFadingOut) return;
    const timer = window.setTimeout(onFinish, LANDING_INTRO_FADE_OUT_MS);
    return () => window.clearTimeout(timer);
  }, [isFadingOut, onFinish]);

  return (
    <div
      data-theme="light"
      aria-hidden={isFadingOut}
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-vh-canvas px-8 py-12 text-center text-vh-ink transition-opacity duration-[600ms] ease-in-out will-change-[opacity]",
        isFadingOut ? "opacity-0 pointer-events-none" : "opacity-100",
      )}
    >
      <p className="vh-fade-in max-w-4xl font-editorial text-[clamp(2rem,5vw,4.25rem)] font-medium italic leading-[1.2] tracking-[-0.01em] select-none will-change-[opacity]">
        you deserve a life, a glamor I could never give
      </p>
    </div>
  );
}

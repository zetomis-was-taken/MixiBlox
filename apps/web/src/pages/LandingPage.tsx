import "@fontsource/dotgothic16/400.css";
import { useCallback, useState } from "react";
import { useOutletContext } from "react-router";
import {
  InspirationSection,
  LandingSidebar,
  WhatSection,
  WhySection,
} from "../components/landing";
import type { LandingOutletContext, LandingSectionId } from "../types/landing";

export function LandingPage() {
  const outletContext = useOutletContext<LandingOutletContext | null>();
  const landingIntroDone = outletContext?.landingIntroDone ?? true;
  const [activeSection, setActiveSection] = useState<LandingSectionId>("what");
  const [hasPlayedWhatAnimation, setHasPlayedWhatAnimation] = useState(false);
  const [hasPlayedWhyAnimation, setHasPlayedWhyAnimation] = useState(false);

  const handleWhatAnimationComplete = useCallback(() => {
    setHasPlayedWhatAnimation(true);
  }, []);

  const handleWhyAnimationComplete = useCallback(() => {
    setHasPlayedWhyAnimation(true);
  }, []);

  return (
    <div
      data-theme="light"
      className="min-h-screen lg:h-screen lg:overflow-hidden grid grid-cols-1 lg:grid-cols-[340px_1fr] bg-vh-ink-surface text-vh-ink-inverse"
    >
      <LandingSidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />
      <main className="h-full min-h-[60vh] lg:min-h-0 lg:overflow-hidden bg-vh-canvas text-vh-ink">
        {activeSection === "what" && (
          <WhatSection
            canStart={landingIntroDone}
            hasPlayed={hasPlayedWhatAnimation}
            onAnimationComplete={handleWhatAnimationComplete}
          />
        )}
        {activeSection === "why" && (
          <WhySection
            hasPlayed={hasPlayedWhyAnimation}
            onAnimationComplete={handleWhyAnimationComplete}
          />
        )}
        {activeSection === "inspiration" && <InspirationSection />}
      </main>
    </div>
  );
}

import "@fontsource/dotgothic16/400.css";
import { useCallback, useState } from "react";
import {
  InspirationSection,
  LandingSidebar,
  WhatSection,
  WhySection,
} from "../components/landing";
import type { LandingSectionId } from "../types/landing";

export function LandingPage() {
  const [activeSection, setActiveSection] = useState<LandingSectionId>("what");
  const [hasPlayedWhyAnimation, setHasPlayedWhyAnimation] = useState(false);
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
        {activeSection === "what" && <WhatSection />}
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

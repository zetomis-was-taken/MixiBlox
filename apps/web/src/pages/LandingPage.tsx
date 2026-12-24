import "@fontsource/dotgothic16/400.css";
import { lazy, Suspense, useState } from "react";
import {
  InspirationSection,
  LandingSidebar,
  LetsGoSection,
  WhatSection,
} from "../components/landing";
import { LoadingState } from "../components/ui";
import type { LandingSectionId } from "../types/landing";

const WhySection = lazy(() =>
  import("../components/landing/WhySection").then((m) => ({
    default: m.WhySection,
  })),
);

export function LandingPage() {
  const [activeSection, setActiveSection] =
    useState<LandingSectionId>("lets-go");

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden grid grid-cols-1 lg:grid-cols-[340px_1fr] bg-vh-ink-surface text-vh-ink-inverse">
      <LandingSidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
      />
      <main className="h-full min-h-[60vh] lg:min-h-0 lg:overflow-hidden bg-vh-canvas text-vh-ink">
        {activeSection === "lets-go" && <LetsGoSection />}
        {activeSection === "what" && <WhatSection />}
        {activeSection === "why" && (
          <Suspense fallback={<LoadingState tone="light" className="h-full" />}>
            <WhySection />
          </Suspense>
        )}
        {activeSection === "inspiration" && <InspirationSection />}
      </main>
    </div>
  );
}

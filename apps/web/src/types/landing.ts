export type LandingSectionId = "what" | "why" | "inspiration";

export interface LandingNavItem {
  id: LandingSectionId;
  label: string;
  subheading?: string;
  subheadingFontClass?: string;
  featured?: boolean;
}

export interface FunWordSeed {
  text: string;
  lang: string;
  fontClass: string;
}

export interface FunWordTile {
  text: string;
  lang: string;
  fontClass: string;
  sizeClass: string;
  toneClass: string;
}

export interface InspirationItem {
  tag: string;
  title: string;
  summary: string;
  accent: "amber" | "teal";
}

export interface LandingSidebarProps {
  activeSection: LandingSectionId;
  onSelectSection: (section: LandingSectionId) => void;
}

export type WipeDirection = "ltr" | "rtl" | "ttb" | "btt";

export interface WhyTileMotion {
  delayMs: number;
  direction: WipeDirection;
}

export interface WhySectionProps {
  hasPlayed: boolean;
  onAnimationComplete: () => void;
}

export interface WhyFunWallProps {
  hasPlayed: boolean;
  canStart: boolean;
  onAnimationComplete: () => void;
}

export interface LandingIntroOverlayProps {
  ready: boolean;
  onFinish: () => void;
}

export interface WhatWordmarkLetter {
  char: string;
  className: string;
}

export interface LandingOutletContext {
  landingIntroDone: boolean;
}

export interface WhatSectionProps {
  canStart: boolean;
  hasPlayed: boolean;
  onAnimationComplete: () => void;
}

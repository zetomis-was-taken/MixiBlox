export type LandingSectionId = "what" | "why";

export interface LandingNavItem {
  id: LandingSectionId;
  label: string;
  subheading?: string;
  subheadingFontClass?: string;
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

export interface LandingOutletContext {
  landingIntroDone: boolean;
}

export interface WhatSectionProps {
  canStart: boolean;
  hasPlayed: boolean;
  onAnimationComplete: () => void;
}

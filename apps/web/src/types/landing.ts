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

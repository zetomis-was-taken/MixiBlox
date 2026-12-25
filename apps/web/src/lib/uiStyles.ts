import type {
  BadgeVariant,
  HeadingLevel,
  HeadingTone,
  HeadingVariant,
  PanelVariant,
  RankBadgeSize,
} from "../types/ui";

export const BADGE_VARIANT_CLASSES: Record<BadgeVariant, string> = {
  teal: "bg-vh-teal-tint text-vh-teal-text",
  amber: "bg-vh-amber text-vh-on-amber",
  "amber-tint": "bg-vh-amber-tint text-vh-amber-deep",
  success: "bg-vh-success-tint text-vh-success",
  danger: "bg-vh-danger-tint text-vh-danger",
  ink: "bg-vh-ink-surface text-vh-ink-inverse",
  neutral: "bg-vh-surface-alt text-vh-ink",
};

export const BADGE_VARIANT_BORDER_CLASSES: Partial<Record<BadgeVariant, string>> = {
  teal: "border border-vh-teal",
  "amber-tint": "border border-vh-amber",
  success: "border border-vh-success",
  danger: "border border-vh-danger",
  neutral: "border border-vh-border",
};

export const HEADING_VARIANT_CLASSES: Record<HeadingVariant, string> = {
  display: "font-display font-extrabold uppercase tracking-[-0.02em]",
  section: "font-display font-bold uppercase tracking-[-0.01em]",
  card: "font-sans font-bold tracking-tight",
  hud: "font-hud font-bold uppercase tracking-[0.12em]",
  editorial: "font-editorial font-medium",
};

export const HEADING_DEFAULT_LEADING: Record<HeadingVariant, string> = {
  display: "leading-[0.95]",
  section: "leading-none",
  card: "leading-snug",
  hud: "leading-tight",
  editorial: "leading-snug",
};

export const HEADING_LEVEL_SIZES: Record<HeadingLevel, string> = {
  h1: "text-4xl sm:text-5xl",
  h2: "text-2xl sm:text-3xl",
  h3: "text-xl",
  h4: "text-base",
};

export const HEADING_TONE_CLASSES: Record<HeadingTone, string | undefined> = {
  light: "text-vh-ink",
  dark: "text-vh-ink-inverse",
  inherit: undefined,
};

export const PANEL_VARIANT_STYLES: Record<
  PanelVariant,
  {
    surface: string;
    rectBorder: string;
    chamferFrame: string;
    chamferBg: string;
  }
> = {
  canvas: {
    surface: "bg-vh-canvas text-vh-ink",
    rectBorder: "border border-vh-border",
    chamferFrame: "vh-chamfer-frame-1",
    chamferBg: "bg-vh-border",
  },
  surface: {
    surface: "bg-vh-surface text-vh-ink",
    rectBorder: "border border-vh-border",
    chamferFrame: "vh-chamfer-frame-1",
    chamferBg: "bg-vh-border",
  },
  active: {
    surface: "bg-vh-canvas text-vh-ink",
    rectBorder: "border-2 border-vh-teal",
    chamferFrame: "vh-chamfer-frame",
    chamferBg: "bg-vh-teal",
  },
  strong: {
    surface: "bg-vh-canvas text-vh-ink",
    rectBorder: "border-2 border-vh-border-strong",
    chamferFrame: "vh-chamfer-frame",
    chamferBg: "bg-vh-border-strong",
  },
  obsidian: {
    surface: "bg-vh-ink-surface text-vh-ink-inverse",
    rectBorder: "border-2 border-vh-border-strong",
    chamferFrame: "vh-chamfer-frame",
    chamferBg: "bg-vh-border-strong",
  },
};

export const RANK_BADGE_SIZE_CLASSES: Record<RankBadgeSize, string> = {
  sm: "h-6 w-6 text-sm",
  md: "h-7 w-7 text-base",
};

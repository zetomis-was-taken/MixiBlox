import type {
  BadgeVariant,
  HeadingLevel,
  HeadingVariant,
  PanelVariant,
  RankBadgeSize,
} from "../types/ui";

export const BADGE_VARIANT_STYLES: Record<
  BadgeVariant,
  { dot: string; text: string }
> = {
  neutral: { dot: "bg-vh-ink-muted", text: "text-vh-ink-secondary" },
  teal: { dot: "bg-vh-teal", text: "text-vh-teal-text" },
  amber: { dot: "bg-vh-amber", text: "text-vh-amber-deep" },
  success: { dot: "bg-vh-success", text: "text-vh-success" },
  danger: { dot: "bg-vh-danger", text: "text-vh-danger" },
};

export const HEADING_VARIANT_CLASSES: Record<HeadingVariant, string> = {
  display: "font-display font-extrabold uppercase tracking-[-0.02em]",
  section: "font-display font-bold uppercase tracking-[-0.01em]",
  card: "font-sans font-bold tracking-tight",
  hud: "font-hud font-bold uppercase tracking-[0.08em]",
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

export const PANEL_VARIANT_CLASSES: Record<PanelVariant, string> = {
  canvas: "bg-vh-canvas text-vh-ink border border-vh-border",
  surface: "bg-vh-surface text-vh-ink border border-vh-border",
  active: "bg-vh-canvas text-vh-ink border-2 border-vh-teal",
  strong: "bg-vh-canvas text-vh-ink border-2 border-vh-border-strong",
};

export const RANK_BADGE_SIZE_CLASSES: Record<
  RankBadgeSize,
  { bar: string; text: string }
> = {
  sm: { bar: "h-3.5", text: "text-xs" },
  md: { bar: "h-4", text: "text-sm" },
};

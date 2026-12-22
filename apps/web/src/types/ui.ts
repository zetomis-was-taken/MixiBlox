import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "accent" | "ghost";
export type ButtonSize = "md" | "sm";

export interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  chamfer?: boolean;
  chevron?: boolean;
}

export type InputEmphasis = "default" | "strong";

export interface InputProps extends ComponentPropsWithoutRef<"input"> {
  label?: string;
  error?: string;
  emphasis?: InputEmphasis;
  mono?: boolean;
}

export type HeadingLevel = "h1" | "h2" | "h3" | "h4";
export type HeadingVariant = "display" | "section" | "card" | "hud" | "editorial";

export interface HeadingProps extends ComponentPropsWithoutRef<"h1"> {
  as?: HeadingLevel;
  variant?: HeadingVariant;
  index?: string;
  meta?: string;
}

export type BadgeVariant =
  | "teal"
  | "amber"
  | "amber-tint"
  | "success"
  | "danger"
  | "ink"
  | "neutral";

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  variant?: BadgeVariant;
  chamfer?: boolean;
}

export type RankBadgeSize = "sm" | "md";

export interface RankBadgeProps extends ComponentPropsWithoutRef<"span"> {
  rank: number | string;
  highlight?: boolean;
  size?: RankBadgeSize;
}

export type PanelVariant = "canvas" | "surface" | "active" | "strong" | "obsidian";

export interface PanelProps extends ComponentPropsWithoutRef<"div"> {
  variant?: PanelVariant;
  chamfer?: boolean;
  code?: string;
  headerRight?: ReactNode;
}

export type DividerVariant = "hairline" | "strong" | "hazard";

export interface DividerProps extends ComponentPropsWithoutRef<"div"> {
  variant?: DividerVariant;
  label?: string;
}

export interface ErrorBoundaryProps {
  children: ReactNode;
}

export interface ErrorBoundaryState {
  error: Error | null;
}

export interface LoadingStateProps extends ComponentPropsWithoutRef<"div"> {
  label?: string;
}

export interface ErrorStateProps extends ComponentPropsWithoutRef<"div"> {
  title?: string;
  message: string;
  onRetry?: () => void;
}

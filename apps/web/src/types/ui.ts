import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type UiTone = "light" | "dark";

type BorderlessButtonVariant = "primary" | "ghost" | "inverse";
type BorderedButtonVariant = "secondary" | "accent";
export type ButtonVariant = BorderlessButtonVariant | BorderedButtonVariant;
export type ButtonSize = "sm" | "md" | "lg";

type ButtonVariantProps =
  | {
      variant?: BorderlessButtonVariant;
      chamfer?: boolean;
    }
  | {
      variant: BorderedButtonVariant;
      chamfer?: never;
    };

interface ButtonStyleBase {
  size?: ButtonSize;
  tone?: UiTone;
  className?: string;
}

export type ButtonStyleOptions = ButtonStyleBase & ButtonVariantProps;

interface ButtonBaseProps extends ComponentPropsWithoutRef<"button"> {
  size?: ButtonSize;
  tone?: UiTone;
  chevron?: boolean;
}

export type ButtonProps = ButtonBaseProps & ButtonVariantProps;

type InputEmphasis = "default" | "strong";

export interface InputProps extends ComponentPropsWithoutRef<"input"> {
  label?: string;
  error?: string;
  emphasis?: InputEmphasis;
  mono?: boolean;
}

export type HeadingLevel = "h1" | "h2" | "h3" | "h4";
export type HeadingVariant = "display" | "section" | "card" | "hud" | "editorial";
export type HeadingTone = UiTone | "inherit";
type HeadingSize = "default" | "lg" | "hero";

export interface HeadingProps extends ComponentPropsWithoutRef<"h1"> {
  as?: HeadingLevel;
  variant?: HeadingVariant;
  tone?: HeadingTone;
  size?: HeadingSize;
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
  bodyClassName?: string;
}

type DividerVariant = "hairline" | "strong" | "hazard";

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
  tone?: UiTone;
}

export interface ErrorStateProps extends ComponentPropsWithoutRef<"div"> {
  code?: string;
  headingAs?: HeadingLevel;
  title?: string;
  message: string;
  actionLabel?: string;
  onRetry?: () => void;
}

export type SvgProps = ComponentPropsWithoutRef<"svg">;

export interface BrandMarkProps {
  to?: string | null;
  tone?: UiTone;
  onClick?: () => void;
  className?: string;
  logoHeight?: number;
}

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  ariaLabel: string;
  className?: string;
}

export interface SegmentedFilterOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedFilterProps<T extends string> {
  label: string;
  options: readonly SegmentedFilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

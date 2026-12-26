import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type UiTone = "light" | "dark";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "ghost"
  | "inverse";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  tone?: UiTone;
  className?: string;
}

export interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  tone?: UiTone;
}

type InputEmphasis = "default" | "strong";

export interface InputProps extends ComponentPropsWithoutRef<"input"> {
  label?: string;
  error?: string;
  emphasis?: InputEmphasis;
  mono?: boolean;
}

export type HeadingLevel = "h1" | "h2" | "h3" | "h4";
export type HeadingVariant =
  | "display"
  | "section"
  | "card"
  | "hud"
  | "editorial";
type HeadingSize = "default" | "lg" | "hero";

export interface HeadingProps extends ComponentPropsWithoutRef<"h1"> {
  as?: HeadingLevel;
  variant?: HeadingVariant;
  size?: HeadingSize;
  meta?: string;
}

export type BadgeVariant = "neutral" | "teal" | "amber" | "success" | "danger";

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  variant?: BadgeVariant;
}

export type RankBadgeSize = "sm" | "md";

export interface RankBadgeProps extends ComponentPropsWithoutRef<"span"> {
  rank: number | string;
  highlight?: boolean;
  size?: RankBadgeSize;
}

export type PanelVariant = "canvas" | "surface" | "active" | "strong";

export interface PanelProps
  extends Omit<ComponentPropsWithoutRef<"div">, "title"> {
  variant?: PanelVariant;
  title?: ReactNode;
  headerRight?: ReactNode;
  bodyClassName?: string;
}

type DividerVariant = "hairline" | "strong";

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
  hideLabel?: boolean;
  options: readonly SegmentedFilterOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

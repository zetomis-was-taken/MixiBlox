import { cn } from "./cn";
import type { ButtonSize, ButtonStyleOptions, ButtonVariant } from "../types/ui";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-vh-teal text-vh-ink-inverse",
  secondary:
    "bg-vh-canvas text-vh-ink border border-vh-border-strong hover:bg-vh-ink hover:text-vh-on-ink",
  accent: "bg-vh-amber text-vh-on-amber hover:opacity-90",
  ghost: "bg-transparent",
  inverse:
    "bg-vh-ink-inverse text-vh-on-amber hover:bg-vh-amber hover:text-vh-on-amber",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 font-hud text-[11px] font-bold tracking-[0.08em]",
  md: "min-h-10 px-5 font-hud text-xs font-bold tracking-[0.08em]",
  lg: "min-h-14 px-8 font-display text-2xl font-extrabold tracking-wide",
};

export function buttonClassName({
  variant = "primary",
  size = "md",
  tone = "light",
  className,
}: ButtonStyleOptions = {}): string {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-none uppercase transition-colors duration-100 ease-vh cursor-pointer",
    "focus-visible:outline-2 focus-visible:outline-offset-2",
    tone === "dark"
      ? "focus-visible:outline-vh-amber"
      : "focus-visible:outline-vh-teal",
    "disabled:opacity-50 disabled:cursor-not-allowed",
    VARIANT_CLASSES[variant],
    variant === "primary" &&
      (tone === "dark"
        ? "hover:bg-vh-ink-inverse hover:text-vh-on-amber"
        : "hover:bg-vh-teal-deep"),
    variant === "ghost" &&
      (tone === "dark"
        ? "text-vh-ink-inverse hover:bg-vh-ink-surface-border"
        : "text-vh-ink-secondary hover:text-vh-ink hover:bg-vh-surface-alt"),
    SIZE_CLASSES[size],
    className,
  );
}

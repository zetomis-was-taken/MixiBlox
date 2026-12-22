import { cn } from "../../lib/cn";
import type { ButtonProps, ButtonSize, ButtonVariant } from "../../types/ui";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-vh-teal text-vh-ink-inverse hover:bg-vh-teal-deep",
  secondary:
    "bg-vh-canvas text-vh-ink border-2 border-vh-border-strong hover:bg-vh-ink hover:text-vh-ink-inverse",
  accent:
    "bg-vh-amber text-vh-ink border-2 border-vh-border-strong shadow-vh-hard hover:bg-vh-ink hover:text-vh-amber",
  ghost: "bg-transparent text-vh-ink hover:bg-vh-surface-alt",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: "min-h-10 px-5 text-xs",
  sm: "min-h-9 px-3.5 text-[11px]",
};

export function Button({
  variant = "primary",
  size = "md",
  chamfer = false,
  chevron = false,
  type = "button",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-none font-hud font-bold uppercase tracking-[0.1em] transition-colors duration-100 ease-vh cursor-pointer",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        chamfer && variant === "primary" && "vh-chamfer-tr",
        className,
      )}
      {...props}
    >
      {children}
      {chevron && <span aria-hidden="true">&gt;&gt;</span>}
    </button>
  );
}

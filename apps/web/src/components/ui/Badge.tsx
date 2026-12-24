import { cn } from "../../lib/cn";
import type { BadgeProps, BadgeVariant } from "../../types/ui";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  teal: "bg-vh-teal-tint text-vh-teal-text",
  amber: "bg-vh-amber text-vh-on-amber",
  "amber-tint": "bg-vh-amber-tint text-vh-amber-deep",
  success: "bg-vh-success-tint text-vh-success",
  danger: "bg-vh-danger-tint text-vh-danger",
  ink: "bg-vh-ink-surface text-vh-ink-inverse",
  neutral: "bg-vh-surface-alt text-vh-ink",
};

const VARIANT_BORDER_CLASSES: Partial<Record<BadgeVariant, string>> = {
  teal: "border border-vh-teal",
  "amber-tint": "border border-vh-amber",
  success: "border border-vh-success",
  danger: "border border-vh-danger",
  neutral: "border border-vh-border",
};

export function Badge({
  variant = "neutral",
  chamfer = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-none px-2 py-0.5 font-hud text-[11px] font-bold uppercase tracking-[0.1em] leading-tight",
        VARIANT_CLASSES[variant],
        chamfer ? "vh-chamfer-sm" : VARIANT_BORDER_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

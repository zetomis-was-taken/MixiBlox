import { cn } from "../../lib/cn";
import type { BadgeProps, BadgeVariant } from "../../types/ui";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  teal: "bg-vh-teal-tint text-vh-teal-deep border border-vh-teal",
  amber: "bg-vh-amber text-vh-ink",
  "amber-tint": "bg-vh-amber-tint text-vh-amber-deep border border-vh-amber",
  success: "bg-vh-success-tint text-vh-success border border-vh-success",
  danger: "bg-vh-danger-tint text-vh-danger border border-vh-danger",
  ink: "bg-vh-ink-surface text-vh-ink-inverse",
  neutral: "bg-vh-surface-alt text-vh-ink border border-vh-border",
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
        chamfer && "vh-chamfer-sm border-0",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

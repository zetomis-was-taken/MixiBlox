import { cn } from "../../lib/cn";
import {
  BADGE_VARIANT_BORDER_CLASSES,
  BADGE_VARIANT_CLASSES,
} from "../../lib/uiStyles";
import type { BadgeProps } from "../../types/ui";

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
        BADGE_VARIANT_CLASSES[variant],
        chamfer ? "vh-chamfer-sm" : BADGE_VARIANT_BORDER_CLASSES[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

import { cn } from "../../lib/cn";
import { BADGE_VARIANT_STYLES } from "../../lib/uiStyles";
import type { BadgeProps } from "../../types/ui";

export function Badge({
  variant = "neutral",
  className,
  children,
  ...props
}: BadgeProps) {
  const styles = BADGE_VARIANT_STYLES[variant];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.08em] leading-none whitespace-nowrap",
        styles.text,
        className,
      )}
      {...props}
    >
      <span
        className={cn("h-1.5 w-1.5 shrink-0", styles.dot)}
        aria-hidden="true"
      />
      {children}
    </span>
  );
}

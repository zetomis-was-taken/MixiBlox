import { cn } from "../../lib/cn";
import { RANK_BADGE_SIZE_CLASSES } from "../../lib/uiStyles";
import type { RankBadgeProps } from "../../types/ui";

export function RankBadge({
  rank,
  highlight = false,
  size = "sm",
  className,
  ...props
}: RankBadgeProps) {
  const sizeStyles = RANK_BADGE_SIZE_CLASSES[size];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-mono font-bold leading-none tabular-nums whitespace-nowrap",
        highlight ? "text-vh-amber-deep" : "text-vh-ink-secondary",
        sizeStyles.text,
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          "w-0.5 shrink-0",
          sizeStyles.bar,
          highlight ? "bg-vh-amber" : "bg-vh-border",
        )}
        aria-hidden="true"
      />
      #{rank}
    </span>
  );
}

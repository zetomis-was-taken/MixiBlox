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
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full border border-vh-ink-surface-border bg-vh-ink-surface font-display font-extrabold leading-none tabular-nums",
        highlight ? "text-vh-amber" : "text-vh-ink-inverse",
        RANK_BADGE_SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      {rank}
    </span>
  );
}

import { cn } from "../../lib/cn";
import type { RankBadgeProps, RankBadgeSize } from "../../types/ui";

const SIZE_CLASSES: Record<RankBadgeSize, string> = {
  sm: "h-6 w-6 text-sm",
  md: "h-7 w-7 text-base",
};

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
        SIZE_CLASSES[size],
        className,
      )}
      {...props}
    >
      {rank}
    </span>
  );
}

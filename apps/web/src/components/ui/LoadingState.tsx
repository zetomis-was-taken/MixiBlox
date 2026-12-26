import { cn } from "../../lib/cn";
import type { LoadingStateProps } from "../../types/ui";

export function LoadingState({
  label = "Loading...",
  className,
  ...props
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-12 text-center",
        className,
      )}
      {...props}
    >
      <span className="flex items-center gap-1.5" aria-hidden="true">
        <span className="h-2 w-2 bg-vh-teal" />
        <span className="h-2 w-2 bg-vh-border" />
        <span className="h-2 w-2 bg-vh-amber" />
      </span>
      <p className="font-hud text-xs font-semibold uppercase tracking-[0.08em] text-vh-ink-muted">
        {label}
      </p>
    </div>
  );
}

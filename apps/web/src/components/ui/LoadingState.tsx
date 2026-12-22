import { cn } from "../../lib/cn";
import type { LoadingStateProps } from "../../types/ui";
import { Divider } from "./Divider";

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
      <Divider variant="hazard" className="w-32" />
      <p className="font-hud text-xs font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
        {label}
      </p>
    </div>
  );
}

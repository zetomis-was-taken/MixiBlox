import { cn } from "../../lib/cn";
import { PANEL_VARIANT_CLASSES } from "../../lib/uiStyles";
import type { PanelProps } from "../../types/ui";

export function Panel({
  variant = "canvas",
  title,
  headerRight,
  bodyClassName,
  className,
  children,
  ...props
}: PanelProps) {
  const hasHeader = Boolean(title || headerRight);

  return (
    <div
      className={cn("rounded-none", PANEL_VARIANT_CLASSES[variant], className)}
      {...props}
    >
      {hasHeader && (
        <div className="flex items-center justify-between gap-3 border-b border-vh-border bg-vh-surface px-4 py-2.5">
          {title ? (
            <span className="font-hud text-xs font-bold uppercase tracking-[0.08em] text-vh-ink-secondary">
              {title}
            </span>
          ) : (
            <span />
          )}
          {headerRight}
        </div>
      )}
      <div className={bodyClassName ?? "p-4"}>{children}</div>
    </div>
  );
}

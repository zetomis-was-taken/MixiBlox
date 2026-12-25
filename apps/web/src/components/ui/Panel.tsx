import { cn } from "../../lib/cn";
import { PANEL_VARIANT_STYLES } from "../../lib/uiStyles";
import type { PanelProps } from "../../types/ui";

export function Panel({
  variant = "canvas",
  chamfer = false,
  code,
  headerRight,
  bodyClassName,
  className,
  children,
  ...props
}: PanelProps) {
  const isDark = variant === "obsidian";
  const hasHeader = Boolean(code || headerRight);
  const styles = PANEL_VARIANT_STYLES[variant];

  const content = (
    <>
      {hasHeader && (
        <div
          className={cn(
            "flex items-center justify-between gap-2 px-4 py-2 border-b",
            isDark ? "border-vh-ink-surface-border" : "border-vh-border",
          )}
        >
          <span
            className={cn(
              "font-hud text-xs font-bold uppercase tracking-[0.12em]",
              isDark ? "text-vh-teal-bright" : "text-vh-ink-muted",
            )}
          >
            {code}
          </span>
          {headerRight}
        </div>
      )}
      <div className={bodyClassName ?? "p-4"}>{children}</div>
    </>
  );

  if (chamfer) {
    return (
      <div
        className={cn(styles.chamferFrame, styles.chamferBg, className)}
        {...props}
      >
        <div className={cn("vh-chamfer-inner h-full w-full", styles.surface)}>
          {content}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("rounded-none", styles.surface, styles.rectBorder, className)}
      {...props}
    >
      {content}
    </div>
  );
}

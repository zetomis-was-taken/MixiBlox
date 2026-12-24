import { cn } from "../../lib/cn";
import type { PanelProps, PanelVariant } from "../../types/ui";

const VARIANT_STYLES: Record<
  PanelVariant,
  {
    surface: string;
    rectBorder: string;
    chamferFrame: string;
    chamferBg: string;
  }
> = {
  canvas: {
    surface: "bg-vh-canvas text-vh-ink",
    rectBorder: "border border-vh-border",
    chamferFrame: "vh-chamfer-frame-1",
    chamferBg: "bg-vh-border",
  },
  surface: {
    surface: "bg-vh-surface text-vh-ink",
    rectBorder: "border border-vh-border",
    chamferFrame: "vh-chamfer-frame-1",
    chamferBg: "bg-vh-border",
  },
  active: {
    surface: "bg-vh-canvas text-vh-ink",
    rectBorder: "border-2 border-vh-teal",
    chamferFrame: "vh-chamfer-frame",
    chamferBg: "bg-vh-teal",
  },
  strong: {
    surface: "bg-vh-canvas text-vh-ink",
    rectBorder: "border-2 border-vh-border-strong",
    chamferFrame: "vh-chamfer-frame",
    chamferBg: "bg-vh-border-strong",
  },
  obsidian: {
    surface: "bg-vh-ink-surface text-vh-ink-inverse",
    rectBorder: "border-2 border-vh-border-strong",
    chamferFrame: "vh-chamfer-frame",
    chamferBg: "bg-vh-border-strong",
  },
};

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
  const styles = VARIANT_STYLES[variant];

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

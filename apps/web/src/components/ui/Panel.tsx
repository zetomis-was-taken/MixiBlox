import { cn } from "../../lib/cn";
import type { PanelProps, PanelVariant } from "../../types/ui";

const RECT_VARIANT_CLASSES: Record<PanelVariant, string> = {
  canvas: "bg-vh-canvas border border-vh-border text-vh-ink",
  surface: "bg-vh-surface border border-vh-border text-vh-ink",
  active: "bg-vh-canvas border-2 border-vh-teal text-vh-ink",
  strong: "bg-vh-canvas border-2 border-vh-border-strong text-vh-ink",
  obsidian: "bg-vh-ink-surface border-2 border-vh-border-strong text-vh-ink-inverse",
};

const CHAMFER_FRAME_CLASS: Record<PanelVariant, string> = {
  canvas: "vh-chamfer-frame-1",
  surface: "vh-chamfer-frame-1",
  active: "vh-chamfer-frame",
  strong: "vh-chamfer-frame",
  obsidian: "vh-chamfer-frame",
};

const CHAMFER_FRAME_BG: Record<PanelVariant, string> = {
  canvas: "bg-vh-border",
  surface: "bg-vh-border",
  active: "bg-vh-teal",
  strong: "bg-vh-border-strong",
  obsidian: "bg-vh-border-strong",
};

const CHAMFER_INNER_BG: Record<PanelVariant, string> = {
  canvas: "bg-vh-canvas text-vh-ink",
  surface: "bg-vh-surface text-vh-ink",
  active: "bg-vh-canvas text-vh-ink",
  strong: "bg-vh-canvas text-vh-ink",
  obsidian: "bg-vh-ink-surface text-vh-ink-inverse",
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

  const content = (
    <>
      {hasHeader && (
        <div
          className={cn(
            "flex items-center justify-between gap-2 px-4 py-2 border-b",
            isDark ? "border-vh-ink-secondary" : "border-vh-border",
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
        className={cn(CHAMFER_FRAME_CLASS[variant], CHAMFER_FRAME_BG[variant], className)}
        {...props}
      >
        <div className={cn("vh-chamfer-inner h-full w-full", CHAMFER_INNER_BG[variant])}>
          {content}
        </div>
      </div>
    );
  }

  return (
    <div className={cn("rounded-none", RECT_VARIANT_CLASSES[variant], className)} {...props}>
      {content}
    </div>
  );
}

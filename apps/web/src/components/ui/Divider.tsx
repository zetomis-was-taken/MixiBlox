import { Separator } from "@base-ui/react/separator";
import { cn } from "../../lib/cn";
import type { DividerProps } from "../../types/ui";

export function Divider({
  variant = "hairline",
  label,
  className,
  ...props
}: DividerProps) {
  if (variant === "strong") {
    return (
      <Separator
        className={cn("h-[2px] w-full bg-vh-border-strong", className)}
        {...props}
      />
    );
  }

  if (!label) {
    return (
      <Separator className={cn("h-px w-full bg-vh-border", className)} {...props} />
    );
  }

  return (
    <Separator className={cn("flex items-center gap-3", className)} {...props}>
      <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.08em] text-vh-ink-muted shrink-0">
        {label}
      </span>
      <span className="h-px flex-1 bg-vh-border" aria-hidden="true" />
    </Separator>
  );
}

import { Separator } from "@base-ui/react/separator";
import { cn } from "../../lib/cn";
import type { DividerProps } from "../../types/ui";

export function Divider({ variant = "hairline", label, className, ...props }: DividerProps) {
  if (variant === "hazard") {
    return <Separator className={cn("h-1.5 w-full vh-hazard-stripe", className)} {...props} />;
  }

  if (variant === "strong") {
    return <Separator className={cn("h-[2px] w-full bg-vh-border-strong", className)} {...props} />;
  }

  return (
    <Separator className={cn("flex items-center gap-2", className)} {...props}>
      <span className="h-[2px] w-2 shrink-0 bg-vh-ink" aria-hidden="true" />
      {label && (
        <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.12em] text-vh-ink-muted shrink-0">
          {label}
        </span>
      )}
      <span className="h-px flex-1 bg-vh-border" aria-hidden="true" />
      <span className="h-[2px] w-2 shrink-0 bg-vh-ink" aria-hidden="true" />
    </Separator>
  );
}

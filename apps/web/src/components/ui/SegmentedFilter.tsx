import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { cn } from "../../lib/cn";
import type { SegmentedFilterProps } from "../../types/ui";

export function SegmentedFilter<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedFilterProps<T>) {
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <span className="font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
        {label}
      </span>
      <ToggleGroup
        value={[value]}
        onValueChange={(next) => {
          if (next[0]) onChange(next[0]);
        }}
        aria-label={label}
        className="inline-flex flex-wrap border border-vh-border-strong bg-vh-canvas"
      >
        {options.map((opt, idx) => {
          const isActive = opt.value === value;
          return (
            <Toggle
              key={opt.value}
              value={opt.value}
              className={cn(
                "min-h-10 px-3 font-hud text-[11px] font-bold uppercase tracking-[0.08em] rounded-none transition-colors duration-100 ease-vh cursor-pointer",
                "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vh-teal",
                idx > 0 && "border-l border-vh-border-strong",
                isActive
                  ? "bg-vh-ink text-vh-on-ink"
                  : "bg-vh-canvas text-vh-ink hover:bg-vh-surface-alt",
              )}
            >
              {opt.label}
            </Toggle>
          );
        })}
      </ToggleGroup>
    </div>
  );
}

import { Field } from "@base-ui/react/field";
import { Input as BaseInput } from "@base-ui/react/input";
import { cn } from "../../lib/cn";
import type { InputProps } from "../../types/ui";

export function Input({
  label,
  error,
  emphasis = "default",
  mono = false,
  id,
  className,
  ...props
}: InputProps) {
  return (
    <Field.Root
      invalid={error ? true : undefined}
      className="flex flex-col gap-1.5"
    >
      {label && (
        <Field.Label className="font-hud text-[11px] font-semibold uppercase tracking-[0.08em] text-vh-ink-secondary">
          {label}
        </Field.Label>
      )}
      <BaseInput
        id={id}
        className={cn(
          "w-full min-h-10 rounded-none bg-vh-canvas px-3 text-sm text-vh-ink placeholder:text-vh-ink-muted",
          "transition-colors duration-100 ease-vh",
          "focus:outline-none focus:border-vh-teal focus:shadow-vh-focus",
          "disabled:bg-vh-surface disabled:text-vh-ink-muted disabled:cursor-not-allowed",
          error
            ? "border border-vh-danger"
            : emphasis === "strong"
              ? "border-2 border-vh-border-strong"
              : "border border-vh-border",
          mono && "font-mono tabular-nums",
          className,
        )}
        {...props}
      />
      {error && (
        <Field.Error match className="font-mono text-xs text-vh-danger">
          {error}
        </Field.Error>
      )}
    </Field.Root>
  );
}

import { useId } from "react";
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
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="font-hud text-xs font-semibold uppercase tracking-[0.1em] text-vh-ink-secondary"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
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
        <p id={errorId} className="font-mono text-xs text-vh-danger">
          {error}
        </p>
      )}
    </div>
  );
}

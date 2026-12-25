import { cn } from "../../lib/cn";
import type { PrintConsoleProps } from "../../types/shader";
import { Button, Panel } from "../ui";

export function PrintConsole({
  prints,
  onClear,
  variant = "canvas",
  emptyMessage,
  clearTone = "light",
  clearLabel = "Clear",
  className,
}: PrintConsoleProps) {
  const isObsidian = variant === "obsidian";

  return (
    <Panel
      variant={variant}
      code="CONSOLE // PRINT"
      className={className}
      headerRight={
        <Button
          size="sm"
          variant="ghost"
          tone={clearTone}
          disabled={prints.length === 0}
          onClick={onClear}
          className="min-h-6 px-2 text-[10px]"
        >
          {clearLabel}
        </Button>
      }
      bodyClassName={cn(
        "p-3 font-mono text-xs text-vh-ink-inverse overflow-y-auto",
        isObsidian ? "max-h-40" : "bg-vh-ink-surface max-h-48",
      )}
    >
      {prints.length === 0 ? (
        emptyMessage ? (
          <p className="text-vh-ink-muted">{emptyMessage}</p>
        ) : null
      ) : (
        <ul className="flex flex-col gap-1">
          {prints.map((entry) => (
            <li key={entry.id} className="whitespace-pre-wrap break-words">
              {entry.message}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

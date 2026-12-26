import type { PrintConsoleProps } from "../../types/shader";
import { Button, Panel } from "../ui";

export function PrintConsole({
  prints,
  onClear,
  emptyMessage,
  clearLabel = "Clear",
  className,
}: PrintConsoleProps) {
  return (
    <Panel
      variant="canvas"
      title="Console"
      className={className}
      headerRight={
        <Button
          size="sm"
          variant="ghost"
          disabled={prints.length === 0}
          onClick={onClear}
          className="min-h-7 px-2 text-[11px]"
        >
          {clearLabel}
        </Button>
      }
      bodyClassName="p-3 font-mono text-xs text-vh-ink bg-vh-canvas overflow-y-auto max-h-44"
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

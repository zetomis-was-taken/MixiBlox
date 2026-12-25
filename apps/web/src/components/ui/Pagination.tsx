import { cn } from "../../lib/cn";
import type { PaginationProps } from "../../types/ui";
import { Button } from "./Button";

export function Pagination({
  page,
  totalPages,
  onPageChange,
  ariaLabel,
  className,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "flex items-center justify-between gap-4 border-t-2 border-vh-border-strong pt-4",
        className,
      )}
    >
      <Button
        variant="secondary"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        &lt;&lt; PREV
      </Button>
      <span className="font-mono text-xs font-bold uppercase tracking-[0.1em] tabular-nums text-vh-ink">
        PAGE {String(page).padStart(2, "0")} /{" "}
        {String(totalPages).padStart(2, "0")}
      </span>
      <Button
        variant="secondary"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        NEXT &gt;&gt;
      </Button>
    </nav>
  );
}

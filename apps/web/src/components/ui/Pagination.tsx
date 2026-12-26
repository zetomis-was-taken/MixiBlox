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
        "flex items-center justify-between gap-4 border-t border-vh-border pt-4",
        className,
      )}
    >
      <Button
        variant="secondary"
        size="sm"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
      >
        Previous
      </Button>
      <span className="font-mono text-xs font-medium tabular-nums text-vh-ink-secondary">
        Page {page} of {totalPages}
      </span>
      <Button
        variant="secondary"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  );
}

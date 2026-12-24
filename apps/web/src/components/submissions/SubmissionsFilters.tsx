import type { SubmissionSortBy } from "@mixiblox/shared";
import { getNextSortOrder } from "../../lib/challengesData";
import { cn } from "../../lib/cn";
import {
  SUBMISSION_SORT_FIELD_OPTIONS,
  SUBMISSION_STATUS_FILTER_OPTIONS,
} from "../../lib/submissionMeta";
import type { SubmissionsFiltersProps } from "../../types/submission";
import { Button } from "../ui";

export function SubmissionsFilters({
  filters,
  hasActiveFilters,
  resultCount,
  onUpdate,
  onReset,
}: SubmissionsFiltersProps) {
  return (
    <section
      aria-label="Submission filters"
      className="flex flex-col gap-4 border-2 border-vh-border-strong bg-vh-surface p-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
            STATUS
          </span>
          <div
            role="group"
            aria-label="Status"
            className="inline-flex flex-wrap border border-vh-border-strong bg-vh-canvas"
          >
            {SUBMISSION_STATUS_FILTER_OPTIONS.map((opt, idx) => {
              const isActive = opt.value === filters.status;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onUpdate({ status: opt.value, page: 1 })}
                  className={cn(
                    "min-h-10 px-3 font-hud text-[11px] font-bold uppercase tracking-[0.08em] rounded-none transition-colors duration-100 ease-vh cursor-pointer",
                    "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vh-teal",
                    idx > 0 && "border-l border-vh-border-strong",
                    isActive
                      ? "bg-vh-ink text-vh-ink-inverse"
                      : "bg-vh-canvas text-vh-ink hover:bg-vh-surface-alt",
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1">
            <span className="font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
              SORT BY
            </span>
            <select
              value={filters.sortBy}
              onChange={(event) =>
                onUpdate({
                  sortBy: event.target.value as SubmissionSortBy,
                  page: 1,
                })
              }
              className="min-h-10 border border-vh-border-strong bg-vh-canvas px-3 font-hud text-[11px] font-bold uppercase tracking-[0.08em] text-vh-ink rounded-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vh-teal"
            >
              {SUBMISSION_SORT_FIELD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-col gap-1">
            <span className="font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
              ORDER
            </span>
            <Button
              variant="secondary"
              size="sm"
              className="min-h-10 border"
              onClick={() =>
                onUpdate({ order: getNextSortOrder(filters.order), page: 1 })
              }
              aria-label={`Sort direction ${filters.order === "asc" ? "ascending" : "descending"}`}
            >
              {filters.order === "asc" ? "ASC ↑" : "DESC ↓"}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-vh-border pt-3">
        <span className="font-mono text-xs uppercase tracking-[0.08em] tabular-nums text-vh-ink-muted">
          {String(resultCount).padStart(2, "0")} SUBMISSION
          {resultCount === 1 ? "" : "S"}
        </span>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            RESET
          </Button>
        )}
      </div>
    </section>
  );
}

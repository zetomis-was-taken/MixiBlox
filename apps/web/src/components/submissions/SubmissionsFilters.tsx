import type { SubmissionSortBy } from "@mixiblox/shared";
import { getNextSortOrder } from "../../lib/challengesData";
import {
  SUBMISSION_SORT_FIELD_OPTIONS,
  SUBMISSION_STATUS_FILTER_OPTIONS,
} from "../../lib/submissionMeta";
import type { SubmissionsFiltersProps } from "../../types/submission";
import { Button, SegmentedFilter } from "../ui";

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
        <SegmentedFilter
          label="STATUS"
          options={SUBMISSION_STATUS_FILTER_OPTIONS}
          value={filters.status}
          onChange={(status) => onUpdate({ status, page: 1 })}
        />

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

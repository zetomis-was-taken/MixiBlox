import {
  DIFFICULTY_FILTER_OPTIONS,
  MODE_FILTER_OPTIONS,
  SORT_FIELD_OPTIONS,
  STATUS_FILTER_OPTIONS,
  getNextSortOrder,
} from "../../lib/challengesData";
import { cn } from "../../lib/cn";
import type {
  ChallengeFilterOption,
  ChallengesToolbarProps,
  ChallengeViewMode,
} from "../../types/challenge";
import { Button, Input } from "../ui";

function SegmentedFilter<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly ChallengeFilterOption<T>[];
  value: T;
  onChange: (next: T) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
        {label}
      </span>
      <div
        role="group"
        aria-label={label}
        className="inline-flex border border-vh-border-strong bg-vh-canvas"
      >
        {options.map((opt, idx) => {
          const isActive = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={isActive}
              onClick={() => onChange(opt.value)}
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
  );
}

function GridViewIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="1" y="1" width="6" height="6" />
      <rect x="9" y="1" width="6" height="6" />
      <rect x="1" y="9" width="6" height="6" />
      <rect x="9" y="9" width="6" height="6" />
    </svg>
  );
}

function ListViewIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="1" y="2" width="14" height="2.5" />
      <rect x="1" y="6.75" width="14" height="2.5" />
      <rect x="1" y="11.5" width="14" height="2.5" />
    </svg>
  );
}

export function ChallengesToolbar({
  filters,
  isAuthenticated,
  hasActiveFilters,
  resultCount,
  onUpdate,
  onReset,
}: ChallengesToolbarProps) {
  const handleViewChange = (view: ChallengeViewMode) => {
    onUpdate({ view });
  };

  return (
    <section
      aria-label="Catalog controls"
      className="flex flex-col gap-4 border-2 border-vh-border-strong bg-vh-surface p-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="w-full lg:max-w-sm">
          <Input
            label="SEARCH"
            emphasis="strong"
            placeholder="Search..."
            value={filters.q}
            onChange={(event) => onUpdate({ q: event.target.value, page: 1 })}
          />
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <SegmentedFilter
            label="SORT BY"
            options={SORT_FIELD_OPTIONS}
            value={filters.sortBy}
            onChange={(sortBy) => onUpdate({ sortBy, page: 1 })}
          />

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

          <div className="flex flex-col gap-1">
            <span className="font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
              VIEW
            </span>
            <div
              role="group"
              aria-label="View mode"
              className="inline-flex border-2 border-vh-border-strong bg-vh-canvas"
            >
              <button
                type="button"
                aria-pressed={filters.view === "grid"}
                aria-label="Poster grid view"
                onClick={() => handleViewChange("grid")}
                className={cn(
                  "inline-flex min-h-10 items-center gap-1.5 px-3 font-hud text-[11px] font-bold uppercase tracking-[0.08em] rounded-none transition-colors duration-100 ease-vh cursor-pointer",
                  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vh-teal",
                  filters.view === "grid"
                    ? "bg-vh-teal text-vh-ink-inverse"
                    : "bg-vh-canvas text-vh-ink hover:bg-vh-surface-alt",
                )}
              >
                <GridViewIcon />
                <span>POSTERS</span>
              </button>
              <button
                type="button"
                aria-pressed={filters.view === "list"}
                aria-label="Index list view"
                onClick={() => handleViewChange("list")}
                className={cn(
                  "inline-flex min-h-10 items-center gap-1.5 border-l-2 border-vh-border-strong px-3 font-hud text-[11px] font-bold uppercase tracking-[0.08em] rounded-none transition-colors duration-100 ease-vh cursor-pointer",
                  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vh-teal",
                  filters.view === "list"
                    ? "bg-vh-teal text-vh-ink-inverse"
                    : "bg-vh-canvas text-vh-ink hover:bg-vh-surface-alt",
                )}
              >
                <ListViewIcon />
                <span>INDEX</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-vh-border pt-3">
        <div className="flex flex-wrap items-end gap-3">
          <SegmentedFilter
            label="RATING"
            options={DIFFICULTY_FILTER_OPTIONS}
            value={filters.difficulty}
            onChange={(difficulty) => onUpdate({ difficulty, page: 1 })}
          />
          <SegmentedFilter
            label="FORMAT"
            options={MODE_FILTER_OPTIONS}
            value={filters.mode}
            onChange={(mode) => onUpdate({ mode, page: 1 })}
          />
          {isAuthenticated && (
            <SegmentedFilter
              label="STATUS"
              options={STATUS_FILTER_OPTIONS}
              value={filters.status}
              onChange={(status) => onUpdate({ status, page: 1 })}
            />
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs uppercase tracking-[0.08em] tabular-nums text-vh-ink-muted">
            {String(resultCount).padStart(2, "0")} CHALLENGE
            {resultCount === 1 ? "" : "S"}
          </span>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onReset}>
              RESET
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

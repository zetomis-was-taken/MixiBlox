import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import {
  DIFFICULTY_FILTER_OPTIONS,
  MODE_FILTER_OPTIONS,
  SORT_FIELD_OPTIONS,
  STATUS_FILTER_OPTIONS,
  getNextSortOrder,
} from "../../lib/challengesData";
import { cn } from "../../lib/cn";
import type { ChallengesToolbarProps } from "../../types/challenge";
import { Button, Input, Panel, SegmentedFilter } from "../ui";

function GridViewIcon() {
  return (
    <svg
      width="14"
      height="14"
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
      width="14"
      height="14"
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
  return (
    <Panel
      variant="surface"
      aria-label="Catalog controls"
      bodyClassName="p-4 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div className="w-full lg:max-w-sm">
          <Input
            label="Search"
            placeholder="Search challenges..."
            value={filters.q}
            onChange={(event) => onUpdate({ q: event.target.value, page: 1 })}
          />
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <SegmentedFilter
            label="Sort by"
            options={SORT_FIELD_OPTIONS}
            value={filters.sortBy}
            onChange={(sortBy) => onUpdate({ sortBy, page: 1 })}
          />

          <div className="flex flex-col gap-1.5">
            <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.08em] text-vh-ink-muted">
              Order
            </span>
            <Button
              variant="secondary"
              size="sm"
              className="min-h-9"
              onClick={() =>
                onUpdate({ order: getNextSortOrder(filters.order), page: 1 })
              }
              aria-label={`Sort direction ${filters.order === "asc" ? "ascending" : "descending"}`}
            >
              {filters.order === "asc" ? "Asc ↑" : "Desc ↓"}
            </Button>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.08em] text-vh-ink-muted">
              View
            </span>
            <ToggleGroup
              multiple={false}
              aria-label="View mode"
              value={[filters.view]}
              onValueChange={(next) => {
                if (next[0]) onUpdate({ view: next[0] });
              }}
              className="inline-flex border border-vh-border bg-vh-canvas"
            >
              <Toggle
                value="grid"
                aria-label="Grid view"
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 px-3 font-hud text-[11px] font-bold uppercase tracking-[0.08em] rounded-none transition-colors duration-100 ease-vh cursor-pointer",
                  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vh-teal",
                  filters.view === "grid"
                    ? "bg-vh-ink text-vh-on-ink"
                    : "bg-vh-canvas text-vh-ink-secondary hover:bg-vh-surface hover:text-vh-ink",
                )}
              >
                <GridViewIcon />
                <span>Grid</span>
              </Toggle>
              <Toggle
                value="list"
                aria-label="List view"
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 border-l border-vh-border px-3 font-hud text-[11px] font-bold uppercase tracking-[0.08em] rounded-none transition-colors duration-100 ease-vh cursor-pointer",
                  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vh-teal",
                  filters.view === "list"
                    ? "bg-vh-ink text-vh-on-ink"
                    : "bg-vh-canvas text-vh-ink-secondary hover:bg-vh-surface hover:text-vh-ink",
                )}
              >
                <ListViewIcon />
                <span>List</span>
              </Toggle>
            </ToggleGroup>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3 border-t border-vh-border pt-3">
        <div className="flex flex-wrap items-end gap-3">
          <SegmentedFilter
            label="Difficulty"
            options={DIFFICULTY_FILTER_OPTIONS}
            value={filters.difficulty}
            onChange={(difficulty) => onUpdate({ difficulty, page: 1 })}
          />
          <SegmentedFilter
            label="Format"
            options={MODE_FILTER_OPTIONS}
            value={filters.mode}
            onChange={(mode) => onUpdate({ mode, page: 1 })}
          />
          {isAuthenticated && (
            <SegmentedFilter
              label="Status"
              options={STATUS_FILTER_OPTIONS}
              value={filters.status}
              onChange={(status) => onUpdate({ status, page: 1 })}
            />
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs tabular-nums text-vh-ink-muted">
            {resultCount} {resultCount === 1 ? "challenge" : "challenges"}
          </span>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={onReset}>
              Reset
            </Button>
          )}
        </div>
      </div>
    </Panel>
  );
}

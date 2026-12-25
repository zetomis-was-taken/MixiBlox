import { Select } from "@base-ui/react/select";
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
          <div className="flex flex-col gap-1">
            <Select.Root
              items={SUBMISSION_SORT_FIELD_OPTIONS}
              value={filters.sortBy}
              onValueChange={(value) => {
                if (value) onUpdate({ sortBy: value, page: 1 });
              }}
            >
              <Select.Label className="font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
                SORT BY
              </Select.Label>
              <Select.Trigger className="inline-flex min-h-10 min-w-[7rem] cursor-pointer items-center justify-between gap-2 rounded-none border border-vh-border-strong bg-vh-canvas px-3 font-hud text-[11px] font-bold uppercase tracking-[0.08em] text-vh-ink transition-colors duration-100 ease-vh hover:bg-vh-surface-alt focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vh-teal data-[popup-open]:bg-vh-surface-alt">
                <Select.Value />
                <Select.Icon
                  aria-hidden="true"
                  className="text-[10px] leading-none text-vh-ink-muted"
                >
                  ▾
                </Select.Icon>
              </Select.Trigger>
              <Select.Portal>
                <Select.Positioner
                  sideOffset={2}
                  align="start"
                  alignItemWithTrigger={false}
                  className="z-50"
                >
                  <Select.Popup className="min-w-[var(--anchor-width)] rounded-none border-2 border-vh-border-strong bg-vh-canvas text-vh-ink">
                    <Select.List className="flex flex-col">
                      {SUBMISSION_SORT_FIELD_OPTIONS.map((opt) => (
                        <Select.Item
                          key={opt.value}
                          value={opt.value}
                          className="flex cursor-pointer items-center justify-between gap-3 rounded-none px-3 py-2 font-hud text-[11px] font-bold uppercase tracking-[0.08em] text-vh-ink outline-none data-[highlighted]:bg-vh-surface-alt data-[selected]:bg-vh-teal data-[selected]:text-vh-ink-inverse data-[selected]:data-[highlighted]:bg-vh-teal-deep"
                        >
                          <Select.ItemText>{opt.label}</Select.ItemText>
                          <Select.ItemIndicator className="text-[10px] leading-none">
                            ✓
                          </Select.ItemIndicator>
                        </Select.Item>
                      ))}
                    </Select.List>
                  </Select.Popup>
                </Select.Positioner>
              </Select.Portal>
            </Select.Root>
          </div>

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

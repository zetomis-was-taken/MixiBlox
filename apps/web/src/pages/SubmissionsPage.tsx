import { useCallback, useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { SubmissionsFilters } from "../components/submissions/SubmissionsFilters";
import { SubmissionsTable } from "../components/submissions/SubmissionsTable";
import {
  Button,
  ErrorState,
  Heading,
  LoadingState,
  Pagination,
  Panel,
} from "../components/ui";
import { useSubmissionsData } from "../hooks/useSubmissionsData";
import { buttonClassName } from "../lib/buttonStyles";
import {
  DEFAULT_SUBMISSION_FILTERS,
  hasSubmissionFilters,
  parseSubmissionFilters,
  serializeSubmissionFilters,
} from "../lib/submissionMeta";
import type { SubmissionFilters } from "../types/submission";

export function SubmissionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(
    () => parseSubmissionFilters(searchParams),
    [searchParams],
  );

  const hasActiveFilters = hasSubmissionFilters(filters);

  const { loading, error, items, total, totalPages, page, retry } =
    useSubmissionsData(filters);

  const updateFilters = useCallback(
    (patch: Partial<SubmissionFilters>) => {
      const next = { ...filters, ...patch };
      setSearchParams(serializeSubmissionFilters(next), { replace: true });
    },
    [filters, setSearchParams],
  );

  const resetFilters = useCallback(() => {
    setSearchParams(serializeSubmissionFilters(DEFAULT_SUBMISSION_FILTERS), {
      replace: true,
    });
  }, [setSearchParams]);

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header className="flex flex-col gap-2 border-b-2 border-vh-border-strong pb-4">
        <Heading as="h1" variant="section" index="01" meta="SUBMISSIONS">
          Submission History
        </Heading>
      </header>

      <SubmissionsFilters
        filters={filters}
        hasActiveFilters={hasActiveFilters}
        resultCount={total}
        onUpdate={updateFilters}
        onReset={resetFilters}
      />

      {loading ? (
        <LoadingState label="Loading..." />
      ) : error ? (
        <ErrorState
          code="SYS // SUBMISSIONS"
          message={error}
          onRetry={retry}
          className="mx-0"
        />
      ) : items.length === 0 ? (
        <Panel
          variant="strong"
          code="SYS // EMPTY"
          bodyClassName="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-vh-ink-secondary">
            {hasActiveFilters
              ? "No submissions match the current filters."
              : "No submissions yet."}
          </p>
          {hasActiveFilters ? (
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              RESET FILTERS
            </Button>
          ) : (
            <Link
              to="/challenges"
              className={buttonClassName({ variant: "primary", size: "sm" })}
            >
              BROWSE CHALLENGES &gt;&gt;
            </Link>
          )}
        </Panel>
      ) : (
        <>
          <SubmissionsTable items={items} />

          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={(nextPage) => updateFilters({ page: nextPage })}
            ariaLabel="Pagination"
          />
        </>
      )}
    </div>
  );
}

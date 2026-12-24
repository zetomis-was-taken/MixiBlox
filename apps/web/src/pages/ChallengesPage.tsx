import { useCallback, useMemo } from "react";
import { Link, useSearchParams } from "react-router";
import { ChallengeListRow } from "../components/challenges/ChallengeListRow";
import { ChallengePosterCard } from "../components/challenges/ChallengePosterCard";
import { ChallengesHero } from "../components/challenges/ChallengesHero";
import { ChallengesToolbar } from "../components/challenges/ChallengesToolbar";
import {
  Button,
  ErrorState,
  LoadingState,
  Panel,
} from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useChallengeArtwork } from "../hooks/useChallengeArtwork";
import { useChallengesData } from "../hooks/useChallengesData";
import { buttonClassName } from "../lib/buttonStyles";
import {
  DEFAULT_CHALLENGE_FILTERS,
  hasClientFilters,
  parseChallengeFilters,
  serializeChallengeFilters,
} from "../lib/challengesData";
import type { ChallengeFilters } from "../types/challenge";

export function ChallengesPage() {
  const { user } = useAuth();
  const isAuthenticated = Boolean(user);
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(
    () => parseChallengeFilters(searchParams, isAuthenticated),
    [searchParams, isAuthenticated],
  );

  const hasActiveFilters = hasClientFilters(filters);

  const {
    loading,
    error,
    items,
    total,
    totalCatalogCount,
    totalPages,
    page,
    passedIds,
    retry,
  } = useChallengesData(filters, isAuthenticated);

  const artworkMap = useChallengeArtwork(items);

  const updateFilters = useCallback(
    (patch: Partial<ChallengeFilters>) => {
      const next = { ...filters, ...patch };
      setSearchParams(serializeChallengeFilters(next), { replace: true });
    },
    [filters, setSearchParams],
  );

  const resetFilters = useCallback(() => {
    setSearchParams(
      serializeChallengeFilters({
        ...DEFAULT_CHALLENGE_FILTERS,
        view: filters.view,
      }),
      { replace: true },
    );
  }, [filters.view, setSearchParams]);

  return (
    <div className="w-full max-w-7xl px-5 py-6 sm:px-10 sm:py-10 flex flex-col gap-6 sm:gap-8">
      <ChallengesHero
        totalCatalogCount={totalCatalogCount}
        passedCount={passedIds.size}
        isAuthenticated={isAuthenticated}
      />

      <ChallengesToolbar
        filters={filters}
        isAuthenticated={isAuthenticated}
        hasActiveFilters={hasActiveFilters}
        resultCount={total}
        onUpdate={updateFilters}
        onReset={resetFilters}
      />

      {loading ? (
        <LoadingState label="Loading..." />
      ) : error ? (
        <ErrorState
          code="SYS // CATALOG_SYNC"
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
              ? "No challenges match the current filters."
              : "No challenges available yet."}
          </p>
          {hasActiveFilters ? (
            <Button variant="secondary" size="sm" onClick={resetFilters}>
              RESET FILTERS
            </Button>
          ) : (
            <Link
              to="/sandbox"
              className={buttonClassName({ variant: "primary", size: "sm" })}
            >
              OPEN SANDBOX &gt;&gt;
            </Link>
          )}
        </Panel>
      ) : (
        <>
          {filters.view === "grid" ? (
            <section
              aria-label="Challenge posters"
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 sm:gap-5"
            >
              {items.map((challenge) => (
                <ChallengePosterCard
                  key={challenge.id}
                  challenge={challenge}
                  isPassed={passedIds.has(challenge.id)}
                  artworkUrl={artworkMap[challenge.slug]}
                />
              ))}
            </section>
          ) : (
            <section
              aria-label="Challenge catalog list"
              className="flex flex-col gap-3"
            >
              {items.map((challenge) => (
                <ChallengeListRow
                  key={challenge.id}
                  challenge={challenge}
                  isPassed={passedIds.has(challenge.id)}
                  artworkUrl={artworkMap[challenge.slug]}
                />
              ))}
            </section>
          )}

          {totalPages > 1 && (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-between gap-4 border-t-2 border-vh-border-strong pt-4"
            >
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => updateFilters({ page: page - 1 })}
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
                onClick={() => updateFilters({ page: page + 1 })}
              >
                NEXT &gt;&gt;
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

import type { LeaderboardSortBy } from "@mixiblox/shared";
import { useLeaderboard } from "../../hooks/useLeaderboard";
import { LEADERBOARD_SORT_OPTIONS } from "../../lib/leaderboardData";
import {
  formatCodeBytes,
  formatExecutionMs,
  formatSubmissionDate,
} from "../../lib/submissionMeta";
import type { ChallengeLeaderboardProps } from "../../types/workspace";
import { Button, ErrorState, LoadingState, Panel, RankBadge } from "../ui";

export function ChallengeLeaderboard({
  slug,
  refreshKey = 0,
}: ChallengeLeaderboardProps) {
  const {
    loading,
    error,
    data,
    sortBy,
    order,
    page,
    setSortBy,
    toggleOrder,
    setPage,
    retry,
  } = useLeaderboard(slug, refreshKey);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-2 border-vh-border-strong bg-vh-canvas px-4 py-3">
        <span className="font-hud text-xs font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
          SYS // LEADERBOARD
        </span>
        <div className="flex items-center gap-2">
          <label
            htmlFor="leaderboard-sort"
            className="font-hud text-[11px] font-bold uppercase tracking-[0.1em] text-vh-ink-muted"
          >
            SORT
          </label>
          <select
            id="leaderboard-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as LeaderboardSortBy)}
            className="h-9 rounded-none border-2 border-vh-border-strong bg-vh-canvas px-2 font-mono text-xs uppercase text-vh-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal"
          >
            {LEADERBOARD_SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <Button variant="secondary" size="sm" onClick={toggleOrder}>
            {order.toUpperCase()}
          </Button>
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading leaderboard..." />
      ) : error ? (
        <ErrorState
          code="SYS // LEADERBOARD_SYNC"
          message={error}
          onRetry={retry}
          className="mx-0"
        />
      ) : !data || data.items.length === 0 ? (
        <Panel variant="strong" code="SYS // EMPTY" bodyClassName="p-6">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-vh-ink-secondary">
            No passing solutions yet. Be the first to solve this challenge.
          </p>
        </Panel>
      ) : (
        <>
          <div className="overflow-x-auto border-2 border-vh-border-strong bg-vh-canvas">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b-2 border-vh-border-strong bg-vh-surface font-hud text-[11px] font-bold uppercase tracking-[0.1em] text-vh-ink-muted">
                  <th className="px-3 py-2.5">RANK</th>
                  <th className="px-3 py-2.5">USER</th>
                  <th className="px-3 py-2.5">BYTES</th>
                  <th className="px-3 py-2.5">EXEC</th>
                  <th className="px-3 py-2.5">ACHIEVED</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((entry) => (
                  <tr
                    key={entry.userId}
                    className="border-b border-vh-border last:border-b-0 font-mono text-xs text-vh-ink"
                  >
                    <td className="px-3 py-2.5">
                      <RankBadge rank={entry.rank} highlight={entry.rank <= 3} />
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        {entry.avatarUrl ? (
                          <img
                            src={entry.avatarUrl}
                            alt=""
                            className="h-6 w-6 rounded-none border border-vh-border-strong object-cover"
                          />
                        ) : (
                          <span
                            aria-hidden="true"
                            className="inline-flex h-6 w-6 items-center justify-center border border-vh-border-strong bg-vh-surface-alt font-hud text-[10px] font-bold uppercase text-vh-ink"
                          >
                            {entry.username.slice(0, 1)}
                          </span>
                        )}
                        <span className="font-bold">{entry.username}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatCodeBytes(entry.bestCodeLength)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {formatExecutionMs(entry.bestExecutionMs)}
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-vh-ink-secondary">
                      {formatSubmissionDate(entry.achievedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {data.totalPages > 1 && (
            <nav
              aria-label="Leaderboard pagination"
              className="flex items-center justify-between gap-4 border-t-2 border-vh-border-strong pt-4"
            >
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                &lt;&lt; PREV
              </Button>
              <span className="font-mono text-xs font-bold uppercase tracking-[0.1em] tabular-nums text-vh-ink">
                PAGE {String(page).padStart(2, "0")} /{" "}
                {String(data.totalPages).padStart(2, "0")}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= data.totalPages}
                onClick={() => setPage(page + 1)}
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

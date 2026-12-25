import { Avatar } from "@base-ui/react/avatar";
import { Select } from "@base-ui/react/select";
import { useLeaderboard } from "../../hooks/useLeaderboard";
import { LEADERBOARD_SORT_OPTIONS } from "../../lib/leaderboardData";
import {
  formatCodeBytes,
  formatExecutionMs,
  formatSubmissionDate,
} from "../../lib/submissionMeta";
import type { ChallengeLeaderboardProps } from "../../types/workspace";
import {
  Button,
  ErrorState,
  LoadingState,
  Pagination,
  Panel,
  RankBadge,
} from "../ui";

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
          <Select.Root
            id="leaderboard-sort"
            items={LEADERBOARD_SORT_OPTIONS}
            value={sortBy}
            onValueChange={(value) => {
              if (value) setSortBy(value);
            }}
          >
            <Select.Label className="font-hud text-[11px] font-bold uppercase tracking-[0.1em] text-vh-ink-muted">
              SORT
            </Select.Label>
            <Select.Trigger className="inline-flex h-9 min-w-[7.5rem] cursor-pointer items-center justify-between gap-2 rounded-none border-2 border-vh-border-strong bg-vh-canvas px-2 font-mono text-xs uppercase text-vh-ink transition-colors duration-100 ease-vh hover:bg-vh-surface-alt focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal data-[popup-open]:bg-vh-surface-alt">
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
                    {LEADERBOARD_SORT_OPTIONS.map((opt) => (
                      <Select.Item
                        key={opt.value}
                        value={opt.value}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-none px-2.5 py-2 font-mono text-xs uppercase text-vh-ink outline-none data-[highlighted]:bg-vh-surface-alt data-[selected]:bg-vh-teal data-[selected]:text-vh-ink-inverse data-[selected]:data-[highlighted]:bg-vh-teal-deep"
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
                        <Avatar.Root className="inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-none border border-vh-border-strong bg-vh-surface-alt">
                          {entry.avatarUrl && (
                            <Avatar.Image
                              src={entry.avatarUrl}
                              alt=""
                              className="h-full w-full rounded-none object-cover"
                            />
                          )}
                          <Avatar.Fallback
                            aria-hidden="true"
                            className="inline-flex h-full w-full items-center justify-center font-hud text-[10px] font-bold uppercase text-vh-ink"
                          >
                            {entry.username.slice(0, 1)}
                          </Avatar.Fallback>
                        </Avatar.Root>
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

          <Pagination
            page={page}
            totalPages={data.totalPages}
            onPageChange={setPage}
            ariaLabel="Leaderboard pagination"
          />
        </>
      )}
    </div>
  );
}

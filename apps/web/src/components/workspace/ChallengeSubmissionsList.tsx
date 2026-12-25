import { Link, useLocation } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { useChallengeSubmissions } from "../../hooks/useChallengeSubmissions";
import { buttonClassName } from "../../lib/buttonStyles";
import {
  formatCodeBytes,
  formatExecutionMs,
  formatMatchPercent,
  formatSubmissionDate,
} from "../../lib/submissionMeta";
import type { ChallengeSubmissionsListProps } from "../../types/workspace";
import { SubmissionStatusBadge } from "../submissions/SubmissionStatusBadge";
import { ErrorState, LoadingState, Pagination, Panel } from "../ui";

export function ChallengeSubmissionsList({
  challengeId,
  refreshKey = 0,
}: ChallengeSubmissionsListProps) {
  const { user } = useAuth();
  const location = useLocation();
  const { loading, error, data, page, setPage, retry } =
    useChallengeSubmissions(challengeId, user?.id, refreshKey);

  if (!user) {
    return (
      <Panel
        variant="strong"
        code="AUTH // REQUIRED"
        bodyClassName="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-vh-ink-secondary">
          Sign in to view your submissions for this challenge.
        </p>
        <Link
          to="/login"
          state={{ from: location }}
          className={buttonClassName({ variant: "primary", size: "sm" })}
        >
          LOGIN &gt;&gt;
        </Link>
      </Panel>
    );
  }

  if (loading) {
    return <LoadingState label="Loading submissions..." />;
  }

  if (error) {
    return (
      <ErrorState
        code="SYS // SUBMISSIONS_SYNC"
        message={error}
        onRetry={retry}
        className="mx-0"
      />
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <Panel variant="strong" code="SYS // EMPTY" bodyClassName="p-6">
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-vh-ink-secondary">
          No submissions for this challenge yet.
        </p>
      </Panel>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-x-auto border-2 border-vh-border-strong bg-vh-canvas">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b-2 border-vh-border-strong bg-vh-surface font-hud text-[11px] font-bold uppercase tracking-[0.1em] text-vh-ink-muted">
              <th className="px-3 py-2.5">STATUS</th>
              <th className="px-3 py-2.5">MATCH</th>
              <th className="px-3 py-2.5">BYTES</th>
              <th className="px-3 py-2.5">EXEC</th>
              <th className="px-3 py-2.5">DATE</th>
              <th className="px-3 py-2.5 text-right">ACTION</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((sub) => (
              <tr
                key={sub.id}
                className="border-b border-vh-border last:border-b-0 font-mono text-xs text-vh-ink"
              >
                <td className="px-3 py-2.5">
                  <SubmissionStatusBadge status={sub.status} />
                </td>
                <td className="px-3 py-2.5 tabular-nums">
                  {formatMatchPercent(sub.matchPercent)}
                </td>
                <td className="px-3 py-2.5 tabular-nums">
                  {formatCodeBytes(sub.codeLength)}
                </td>
                <td className="px-3 py-2.5 tabular-nums">
                  {formatExecutionMs(sub.executionMs)}
                </td>
                <td className="px-3 py-2.5 tabular-nums text-vh-ink-secondary">
                  {formatSubmissionDate(sub.createdAt)}
                </td>
                <td className="px-3 py-2.5 text-right">
                  <Link
                    to={`/submissions/${sub.id}`}
                    className={buttonClassName({ variant: "secondary", size: "sm" })}
                  >
                    VIEW
                  </Link>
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
        ariaLabel="Submissions pagination"
      />
    </div>
  );
}

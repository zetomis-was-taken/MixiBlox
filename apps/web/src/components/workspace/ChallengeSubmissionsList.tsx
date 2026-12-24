import type { ListSubmissionsResponse, Submission } from "@mixiblox/shared";
import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { useSubmissionRealtime } from "../../hooks/useSubmissionRealtime";
import { isAbortError } from "../../lib/api";
import { buttonClassName } from "../../lib/buttonStyles";
import {
  formatCodeBytes,
  formatExecutionMs,
  formatMatchPercent,
  formatSubmissionDate,
  listSubmissions,
} from "../../lib/submissionMeta";
import type { ChallengeSubmissionsListProps } from "../../types/workspace";
import { SubmissionStatusBadge } from "../submissions/SubmissionStatusBadge";
import { Button, ErrorState, LoadingState, Panel } from "../ui";

export function ChallengeSubmissionsList({
  challengeId,
  refreshKey = 0,
}: ChallengeSubmissionsListProps) {
  const { user } = useAuth();
  const location = useLocation();
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ListSubmissionsResponse | null>(null);
  const [loading, setLoading] = useState(Boolean(user));
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  const retry = useCallback(() => {
    setRequestId((prev) => prev + 1);
  }, []);

  const handleRealtimeUpdate = useCallback(
    (submission: Submission) => {
      if (submission.challengeId === challengeId) {
        setRequestId((prev) => prev + 1);
      }
    },
    [challengeId],
  );

  useSubmissionRealtime({
    userId: user?.id,
    enabled: Boolean(user),
    onUpdate: handleRealtimeUpdate,
  });

  useEffect(() => {
    setPage(1);
  }, [challengeId]);

  useEffect(() => {
    if (!user) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await listSubmissions(
          { challengeId, limit: 10, page },
          controller.signal,
        );
        if (controller.signal.aborted) return;
        setData(result);
        setLoading(false);
      } catch (err) {
        if (controller.signal.aborted || isAbortError(err)) return;
        setError(
          err instanceof Error ? err.message : "Failed to load submissions",
        );
        setLoading(false);
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [user, challengeId, page, refreshKey, requestId]);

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

      {data.totalPages > 1 && (
        <nav
          aria-label="Submissions pagination"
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
    </div>
  );
}

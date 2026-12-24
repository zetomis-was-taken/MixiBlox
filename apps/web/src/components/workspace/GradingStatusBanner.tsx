import { Link } from "react-router";
import { buttonClassName } from "../../lib/buttonStyles";
import {
  formatExecutionMs,
  formatMatchPercent,
} from "../../lib/submissionMeta";
import type { GradingStatusBannerProps } from "../../types/workspace";
import { SubmissionStatusBadge } from "../submissions/SubmissionStatusBadge";
import { Panel } from "../ui";

export function GradingStatusBanner({ submission }: GradingStatusBannerProps) {
  const isPending = submission.status === "PENDING";

  return (
    <Panel
      variant={isPending ? "active" : "strong"}
      code="JUDGE // STATUS"
      headerRight={<SubmissionStatusBadge status={submission.status} />}
      bodyClassName="p-3 sm:p-4 flex flex-col gap-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 font-mono text-xs text-vh-ink tabular-nums">
          {isPending ? (
            <span className="inline-flex items-center gap-2 uppercase tracking-[0.08em] text-vh-ink-secondary">
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 bg-vh-teal animate-pulse"
              />
              Grading in progress...
            </span>
          ) : (
            <>
              <span>MATCH: {formatMatchPercent(submission.matchPercent)}</span>
              <span>EXEC: {formatExecutionMs(submission.executionMs)}</span>
            </>
          )}
        </div>

        <Link
          to={`/submissions/${submission.id}`}
          className={buttonClassName({ variant: "secondary", size: "sm" })}
        >
          DETAILS &gt;&gt;
        </Link>
      </div>

      {!isPending && submission.errorMessage && (
        <pre className="overflow-x-auto border border-vh-danger bg-vh-danger-tint px-3 py-2 font-mono text-xs text-vh-danger whitespace-pre-wrap">
          {submission.errorMessage}
        </pre>
      )}
    </Panel>
  );
}

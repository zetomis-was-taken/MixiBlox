import { Link } from "react-router";
import { buttonClassName } from "../../lib/buttonStyles";
import {
  formatCodeBytes,
  formatExecutionMs,
  formatMatchPercent,
  formatSubmissionDate,
} from "../../lib/submissionMeta";
import type { SubmissionsTableProps } from "../../types/submission";
import { SubmissionStatusBadge } from "./SubmissionStatusBadge";

export function SubmissionsTable({
  items,
  showChallenge = true,
}: SubmissionsTableProps) {
  return (
    <div className="overflow-x-auto border-2 border-vh-border-strong bg-vh-surface">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr className="border-b-2 border-vh-border-strong bg-vh-surface-alt font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
            <th className="px-4 py-3">Status</th>
            {showChallenge && <th className="px-4 py-3">Challenge</th>}
            <th className="px-4 py-3">Match</th>
            <th className="px-4 py-3">Size</th>
            <th className="px-4 py-3">Time</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={item.id}
              className="border-b border-vh-border last:border-b-0 hover:bg-vh-surface-alt/60"
            >
              <td className="px-4 py-3 whitespace-nowrap">
                <SubmissionStatusBadge status={item.status} />
              </td>
              {showChallenge && (
                <td className="px-4 py-3">
                  <Link
                    to={`/challenges/${item.challengeSlug}`}
                    className="font-hud text-xs font-bold uppercase tracking-[0.06em] text-vh-ink hover:text-vh-teal-text underline-offset-4 hover:underline"
                  >
                    {item.challengeTitle}
                  </Link>
                </td>
              )}
              <td className="px-4 py-3 font-mono text-xs tabular-nums text-vh-ink whitespace-nowrap">
                {formatMatchPercent(item.matchPercent)}
              </td>
              <td className="px-4 py-3 font-mono text-xs tabular-nums text-vh-ink whitespace-nowrap">
                {formatCodeBytes(item.codeLength)}
              </td>
              <td className="px-4 py-3 font-mono text-xs tabular-nums text-vh-ink whitespace-nowrap">
                {formatExecutionMs(item.executionMs)}
              </td>
              <td className="px-4 py-3 font-mono text-xs tabular-nums text-vh-ink-secondary whitespace-nowrap">
                {formatSubmissionDate(item.createdAt)}
              </td>
              <td className="px-4 py-3 text-right whitespace-nowrap">
                <Link
                  to={`/submissions/${item.id}`}
                  className={buttonClassName({
                    variant: "secondary",
                    size: "sm",
                  })}
                >
                  VIEW
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

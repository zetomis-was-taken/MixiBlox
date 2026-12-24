import { SUBMISSION_STATUS_BADGE } from "../../lib/submissionMeta";
import type { SubmissionStatusBadgeProps } from "../../types/submission";
import { Badge } from "../ui";

export function SubmissionStatusBadge({
  status,
  className,
}: SubmissionStatusBadgeProps) {
  return (
    <Badge variant={SUBMISSION_STATUS_BADGE[status]} className={className}>
      {status}
    </Badge>
  );
}

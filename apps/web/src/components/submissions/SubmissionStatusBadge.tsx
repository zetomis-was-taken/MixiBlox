import {
  SUBMISSION_STATUS_BADGE,
  SUBMISSION_STATUS_LABELS,
} from "../../lib/submissionMeta";
import type { SubmissionStatusBadgeProps } from "../../types/submission";
import { Badge } from "../ui";

export function SubmissionStatusBadge({
  status,
  className,
}: SubmissionStatusBadgeProps) {
  return (
    <Badge variant={SUBMISSION_STATUS_BADGE[status]} className={className}>
      {SUBMISSION_STATUS_LABELS[status]}
    </Badge>
  );
}

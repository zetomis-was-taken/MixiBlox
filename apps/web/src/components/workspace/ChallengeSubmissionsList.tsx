import { Link, useLocation } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { useChallengeSubmissions } from "../../hooks/useChallengeSubmissions";
import { buttonClassName } from "../../lib/buttonStyles";
import type { ChallengeSubmissionsListProps } from "../../types/workspace";
import { SubmissionsTable } from "../submissions/SubmissionsTable";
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
        variant="canvas"
        title="Sign in required"
        bodyClassName="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <p className="text-sm text-vh-ink-secondary">
          Sign in to view your submissions for this challenge.
        </p>
        <Link
          to="/login"
          state={{ from: location }}
          className={buttonClassName({ variant: "primary", size: "sm" })}
        >
          Log in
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
        title="Unable to load submissions"
        message={error}
        onRetry={retry}
        className="mx-0"
      />
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <Panel variant="canvas" title="My Submissions" bodyClassName="p-6">
        <p className="text-sm text-vh-ink-secondary">
          No submissions for this challenge yet.
        </p>
      </Panel>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <SubmissionsTable items={data.items} showChallenge={false} />

      <Pagination
        page={page}
        totalPages={data.totalPages}
        onPageChange={setPage}
        ariaLabel="Submissions pagination"
      />
    </div>
  );
}

import { Link } from "react-router";
import {
  Badge,
  ErrorState,
  Heading,
  LoadingState,
  Panel,
} from "../components/ui";
import { useHomeData } from "../hooks/useHomeData";
import { buttonClassName } from "../lib/buttonStyles";
import {
  DIFFICULTY_BADGE,
  DIFFICULTY_LABELS,
  formatChallengeMode,
} from "../lib/challengeMeta";

export function HomePage() {
  const { loading, error, stats, nextChallenges, retry } = useHomeData();

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-vh-border pb-5">
        <div className="flex flex-col gap-1">
          <Heading as="h1" variant="display">
            Home
          </Heading>
          <p className="text-sm text-vh-ink-secondary">
            Your progress and recommended next challenges.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/docs"
            className={buttonClassName({ variant: "secondary", size: "sm" })}
          >
            Docs
          </Link>
          <Link
            to="/sandbox"
            className={buttonClassName({ variant: "secondary", size: "sm" })}
          >
            Sandbox
          </Link>
          <Link
            to="/challenges"
            className={buttonClassName({ variant: "primary", size: "sm" })}
          >
            Challenges
          </Link>
        </div>
      </header>

      {loading ? (
        <LoadingState label="Loading overview..." />
      ) : error ? (
        <ErrorState message={error} onRetry={retry} className="mx-0" />
      ) : (
        <>
          <section
            aria-label="Progress summary"
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            <Panel
              variant="canvas"
              title="Challenges Passed"
              bodyClassName="p-5"
            >
              <p className="font-display text-4xl font-extrabold tabular-nums text-vh-ink">
                {stats.passedCount} / {stats.totalChallenges}
              </p>
            </Panel>

            <Panel
              variant="canvas"
              title="Total Submissions"
              bodyClassName="p-5"
            >
              <p className="font-display text-4xl font-extrabold tabular-nums text-vh-ink">
                {stats.totalSubmissions}
              </p>
            </Panel>

            <Panel
              variant="canvas"
              title="Average Pass Size"
              bodyClassName="p-5"
            >
              <p className="font-display text-4xl font-extrabold tabular-nums text-vh-ink">
                {stats.avgPassBytes !== null ? `${stats.avgPassBytes} B` : "—"}
              </p>
            </Panel>
          </section>

          <section
            aria-labelledby="next-challenges-heading"
            className="flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <Heading id="next-challenges-heading" as="h2" variant="section">
                Next Challenges
              </Heading>
              <Link
                to="/challenges"
                className={buttonClassName({ variant: "ghost", size: "sm" })}
              >
                All Challenges
              </Link>
            </div>

            {nextChallenges.length === 0 ? (
              <Panel
                variant="canvas"
                bodyClassName="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <p className="text-sm text-vh-ink-secondary">
                  No challenges are available yet.
                </p>
                <Link
                  to="/sandbox"
                  className={buttonClassName({
                    variant: "primary",
                    size: "sm",
                  })}
                >
                  Open Sandbox
                </Link>
              </Panel>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {nextChallenges.map((ch) => (
                  <Panel
                    key={ch.id}
                    variant="canvas"
                    title={formatChallengeMode(ch.isAnimated)}
                    headerRight={
                      <Badge variant={DIFFICULTY_BADGE[ch.difficulty]}>
                        {DIFFICULTY_LABELS[ch.difficulty]}
                      </Badge>
                    }
                    bodyClassName="p-4 flex flex-col justify-between gap-4"
                  >
                    <Heading as="h3" variant="card">
                      {ch.title}
                    </Heading>
                    <Link
                      to={`/challenges/${ch.slug}`}
                      className={buttonClassName({
                        variant: "primary",
                        size: "sm",
                        className: "w-full",
                      })}
                    >
                      Solve
                    </Link>
                  </Panel>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

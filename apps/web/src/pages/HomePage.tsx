import type { Difficulty } from "@mixiblox/shared";
import { Link } from "react-router";
import { WaveDivider } from "../components/home/WaveDivider";
import {
  Badge,
  ErrorState,
  Heading,
  LoadingState,
  Panel,
} from "../components/ui";
import { useHomeData } from "../hooks/useHomeData";
import { buttonClassName } from "../lib/buttonStyles";
import { formatChallengeCode } from "../lib/homeData";
import type { BadgeVariant } from "../types/ui";

const DIFFICULTY_BADGE: Record<Difficulty, BadgeVariant> = {
  easy: "success",
  medium: "amber-tint",
  hard: "danger",
};

export function HomePage() {
  const { loading, error, stats, nextChallenges, retry } = useHomeData();

  return (
    <div className="w-full max-w-5xl px-6 py-8 sm:px-12 sm:py-12 flex flex-col gap-10">
      <header className="flex flex-col gap-3">
        <span className="font-mono text-xs uppercase tracking-[0.14em] text-vh-ink-muted">
          You are in
        </span>
        <h1 className="font-display text-6xl sm:text-8xl font-extrabold uppercase tracking-[0.06em] leading-[0.9] text-vh-ink">
          HOME
        </h1>
        <p className="font-editorial italic text-xl sm:text-2xl text-vh-ink">
          think about what to do{" "}
          <span className="not-italic font-semibold underline decoration-vh-teal decoration-2 underline-offset-4">
            next
          </span>
        </p>
        <p className="font-mono text-xs sm:text-sm tracking-[0.08em] text-vh-ink-secondary">
          deliberate matters
        </p>
        <WaveDivider className="mt-2 w-48 sm:w-64 text-vh-ink" />
      </header>

      {loading ? (
        <LoadingState label="Syncing telemetry..." />
      ) : error ? (
        <ErrorState
          code="SYS // HOME_SYNC"
          message={error}
          onRetry={retry}
          className="mx-0"
        />
      ) : (
        <>
          <section
            aria-label="Telemetry"
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
          >
            <Panel
              variant="surface"
              code="STAT // 01"
              headerRight={<Badge variant="teal">PASS</Badge>}
            >
              <p className="font-display text-4xl font-extrabold tabular-nums text-vh-ink">
                {stats.passedCount} / {stats.totalChallenges}
              </p>
              <p className="mt-1 font-mono text-xs uppercase text-vh-ink-muted">
                Challenges Passed
              </p>
            </Panel>

            <Panel
              variant="surface"
              code="STAT // 02"
              headerRight={<Badge variant="neutral">TOTAL</Badge>}
            >
              <p className="font-display text-4xl font-extrabold tabular-nums text-vh-ink">
                {stats.totalSubmissions}
              </p>
              <p className="mt-1 font-mono text-xs uppercase text-vh-ink-muted">
                Total Submissions
              </p>
            </Panel>

            <Panel
              variant="surface"
              code="STAT // 03"
              headerRight={<Badge variant="amber">GOLF</Badge>}
            >
              <p className="font-display text-4xl font-extrabold tabular-nums text-vh-ink">
                {stats.avgPassBytes !== null ? `${stats.avgPassBytes} B` : "—"}
              </p>
              <p className="mt-1 font-mono text-xs uppercase text-vh-ink-muted">
                Avg Pass Bytes
              </p>
            </Panel>
          </section>

          <section
            aria-labelledby="next-challenges-heading"
            className="flex flex-col gap-4"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <Heading
                id="next-challenges-heading"
                as="h2"
                variant="section"
              >
                NEXT CHALLENGES
              </Heading>
              <Link
                to="/challenges"
                className={buttonClassName({ variant: "ghost", size: "sm" })}
              >
                ALL CHALLENGES &gt;&gt;
              </Link>
            </div>

            {nextChallenges.length === 0 ? (
              <Panel
                variant="canvas"
                bodyClassName="p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
              >
                <p className="font-mono text-xs uppercase tracking-[0.08em] text-vh-ink-muted">
                  No challenges are available yet.
                </p>
                <Link
                  to="/sandbox"
                  className={buttonClassName({ variant: "primary", size: "sm" })}
                >
                  OPEN SANDBOX &gt;&gt;
                </Link>
              </Panel>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {nextChallenges.map((ch) => (
                  <Panel
                    key={ch.id}
                    variant="strong"
                    code={formatChallengeCode(ch.orderIndex)}
                    headerRight={
                      <Badge variant={DIFFICULTY_BADGE[ch.difficulty]}>
                        {ch.difficulty}
                      </Badge>
                    }
                    bodyClassName="p-4 flex flex-col justify-between gap-4"
                  >
                    <div className="flex flex-col gap-1.5">
                      <Heading as="h3" variant="card">
                        {ch.title}
                      </Heading>
                      <p className="font-mono text-xs uppercase tracking-[0.08em] tabular-nums text-vh-ink-muted">
                        {ch.gridSize}×{ch.gridSize} ·{" "}
                        {ch.isAnimated ? "24 FPS" : "STATIC"}
                      </p>
                    </div>
                    <Link
                      to={`/challenges/${ch.slug}`}
                      className={buttonClassName({
                        variant: "primary",
                        size: "sm",
                        className: "w-full",
                      })}
                    >
                      SOLVE &gt;&gt;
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

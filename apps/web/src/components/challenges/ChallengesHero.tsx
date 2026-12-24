import { Link } from "react-router";
import { buttonClassName } from "../../lib/buttonStyles";
import type { ChallengesHeroProps } from "../../types/challenge";
import { WaveDivider } from "../home/WaveDivider";

export function ChallengesHero({
  totalCatalogCount,
  passedCount,
  isAuthenticated,
}: ChallengesHeroProps) {
  const catalogNum = String(totalCatalogCount).padStart(2, "0");
  const passedNum = String(passedCount).padStart(2, "0");

  return (
    <header className="flex flex-wrap items-end justify-between gap-6">
      <div className="flex flex-col gap-3">
        <span className="font-mono text-xs uppercase tracking-[0.14em] text-vh-ink-muted">
          You are in
        </span>
        <h1 className="font-display text-6xl sm:text-8xl font-extrabold uppercase tracking-[0.06em] leading-[0.9] text-vh-ink">
          CHALLENGES
        </h1>
        <WaveDivider className="mt-2 w-48 sm:w-64 text-vh-ink" />
      </div>

      <div className="flex items-end gap-6 pb-1">
        <div className="flex flex-col items-end">
          <p className="font-display text-4xl sm:text-5xl font-extrabold leading-none tabular-nums text-vh-ink">
            {isAuthenticated ? `${passedNum} / ${catalogNum}` : catalogNum}
          </p>
          <span className="mt-1 font-mono text-xs uppercase tracking-[0.1em] text-vh-ink-muted">
            {isAuthenticated ? "Passed" : "Challenges"}
          </span>
        </div>

        {!isAuthenticated && (
          <Link
            to="/login"
            className={buttonClassName({ variant: "primary", size: "sm" })}
          >
            SIGN IN &gt;&gt;
          </Link>
        )}
      </div>
    </header>
  );
}

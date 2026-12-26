import { Link } from "react-router";
import { buttonClassName } from "../../lib/buttonStyles";
import type { ChallengesHeroProps } from "../../types/challenge";
import { Heading } from "../ui";

export function ChallengesHero({
  totalCatalogCount,
  passedCount,
  isAuthenticated,
}: ChallengesHeroProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-vh-border pb-5">
      <div className="flex flex-col gap-1">
        <Heading as="h1" variant="display">
          Challenges
        </Heading>
        <p className="text-sm text-vh-ink-secondary tabular-nums">
          {isAuthenticated
            ? `${passedCount} of ${totalCatalogCount} challenges passed`
            : `${totalCatalogCount} shader challenges`}
        </p>
      </div>

      {!isAuthenticated && (
        <Link
          to="/login"
          className={buttonClassName({ variant: "primary", size: "sm" })}
        >
          Sign In
        </Link>
      )}
    </header>
  );
}

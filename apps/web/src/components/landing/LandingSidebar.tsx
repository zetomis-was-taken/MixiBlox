import { Button } from "@base-ui/react/button";
import { Link } from "react-router";
import { buttonClassName } from "../../lib/buttonStyles";
import { LANDING_NAV_ITEMS } from "../../lib/landingData";
import { cn } from "../../lib/cn";
import type { LandingSidebarProps } from "../../types/landing";
import { BrandMark } from "../ui";
import { PixelSpark } from "./art/PixelSpark";

export function LandingSidebar({
  activeSection,
  onSelectSection,
}: LandingSidebarProps) {
  return (
    <aside className="flex flex-col justify-between bg-vh-ink-surface text-vh-ink-inverse border-b-2 lg:border-b-0 lg:border-r-2 border-vh-ink-inverse lg:h-screen lg:overflow-y-auto">
      <div>
        <div className="border-b-2 border-vh-ink-inverse px-6 py-5">
          <BrandMark
            tone="dark"
            to={null}
            onClick={() => onSelectSection("what")}
          />
        </div>

        <nav aria-label="Landing sections" className="flex flex-col gap-2 px-4 py-5">
          {LANDING_NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <Button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => onSelectSection(item.id)}
                className={cn(
                  "flex min-h-14 w-full cursor-pointer px-4 py-3 text-left transition-colors duration-100 ease-vh",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-amber",
                  item.featured
                    ? "mt-2 items-center gap-3"
                    : "flex-col items-start gap-1",
                  isActive
                    ? "bg-vh-ink-inverse text-vh-on-amber"
                    : item.featured
                      ? "bg-vh-amber text-vh-on-amber hover:bg-vh-ink-inverse hover:text-vh-on-amber"
                      : "bg-transparent text-vh-ink-inverse hover:bg-vh-teal hover:text-vh-ink-inverse",
                )}
              >
                {item.featured ? (
                  <>
                    <PixelSpark className="shrink-0" />
                    <span className="font-pixel text-xl font-bold tracking-tight leading-none">
                      {item.label}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="font-display text-3xl font-extrabold uppercase tracking-[-0.01em] leading-none">
                      {item.label}
                    </span>
                    {item.subheading && (
                      <span
                        className={cn(
                          "text-xs leading-snug",
                          item.subheadingFontClass,
                          isActive
                            ? "text-vh-on-amber opacity-80"
                            : "text-vh-ink-inverse",
                        )}
                      >
                        {item.subheading}
                      </span>
                    )}
                  </>
                )}
              </Button>
            );
          })}
        </nav>
      </div>

      <div className="border-t-2 border-vh-ink-inverse px-4 py-5 flex flex-col gap-3">
        <Link
          to="/login"
          className={buttonClassName({
            variant: "inverse",
            size: "md",
            tone: "dark",
            className: "w-full",
          })}
        >
          Login
        </Link>
        <Link
          to="/register"
          className={buttonClassName({
            variant: "primary",
            size: "md",
            tone: "dark",
            className: "w-full",
          })}
        >
          Register
        </Link>
      </div>
    </aside>
  );
}

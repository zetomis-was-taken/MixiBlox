import { Button } from "@base-ui/react/button";
import { Link } from "react-router";
import { buttonClassName } from "../../lib/buttonStyles";
import { LANDING_NAV_ITEMS } from "../../lib/landingData";
import { cn } from "../../lib/cn";
import type { LandingSidebarProps } from "../../types/landing";
import { BrandMark } from "../ui";

export function LandingSidebar({
  activeSection,
  onSelectSection,
}: LandingSidebarProps) {
  return (
    <aside className="flex flex-col justify-between bg-vh-ink-surface text-vh-ink-inverse border-b-2 lg:border-b-0 lg:border-r-2 border-vh-ink-inverse lg:h-screen lg:overflow-y-auto">
      <div>
        <div className="px-6 py-5">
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
                  "flex min-h-14 w-full cursor-pointer flex-col items-start gap-1 px-4 py-3 text-left transition-colors duration-100 ease-vh",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-amber",
                  isActive
                    ? "bg-vh-ink-inverse text-vh-on-amber"
                    : "bg-transparent text-vh-ink-inverse hover:bg-vh-teal hover:text-vh-ink-inverse",
                )}
              >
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
              </Button>
            );
          })}
        </nav>
      </div>

      <div className="px-4 py-5 flex flex-col gap-3">
        <Link
          to="/docs"
          className={buttonClassName({
            variant: "ghost",
            size: "md",
            tone: "dark",
            className: "w-full",
          })}
        >
          Docs
        </Link>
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

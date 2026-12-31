import { Toggle } from "@base-ui/react/toggle";
import { Link, NavLink } from "react-router";
import { useTheme } from "../../hooks/useTheme";
import { cn } from "../../lib/cn";
import {
  APP_NAV_TOP_ITEMS,
  SIDEBAR_ITEM_BASE,
  getSidebarLinkClass,
} from "../../lib/homeData";
import type { AppNavIconProps } from "../../types/home";
import { Logo } from "../ui/Logo";

function NavIcon({ id }: AppNavIconProps) {
  switch (id) {
    case "sandbox":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="2.5"
            y="2.5"
            width="15"
            height="15"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <polygon points="8,6.5 14,10 8,13.5" fill="currentColor" />
        </svg>
      );
    case "home":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M2.5 9.5L10 3L17.5 9.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <path
            d="M4.5 8.5V17H8.5V12.5H11.5V17H15.5V8.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="miter"
          />
        </svg>
      );
    case "challenges":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="2.5"
            y="2.5"
            width="6"
            height="6"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <rect
            x="11.5"
            y="2.5"
            width="6"
            height="6"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <rect
            x="2.5"
            y="11.5"
            width="6"
            height="6"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <rect
            x="11.5"
            y="11.5"
            width="6"
            height="6"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      );
    case "history":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 10a6 6 0 1 0 1.76-4.24L3.5 8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <polyline
            points="3.5,4 3.5,8 7.5,8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
          <polyline
            points="10,6.5 10,10 12.5,11.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="square"
            strokeLinejoin="miter"
          />
        </svg>
      );
    case "docs":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 3h8l4 4v10H4V3Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="miter"
          />
          <path
            d="M12 3v4h4M7 11h6M7 14h4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="square"
          />
        </svg>
      );
    case "profile":
      return (
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="10"
            cy="10"
            r="7.5"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <circle
            cx="10"
            cy="7.8"
            r="2.3"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M5.5 15.2a5.2 5.2 0 0 1 9 0"
            stroke="currentColor"
            strokeWidth="1.7"
          />
        </svg>
      );
  }
}

function MoonIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M15.8 12.4A6.2 6.2 0 0 1 7.6 4.2a6.2 6.2 0 1 0 8.2 8.2Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="miter"
      />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="10" cy="10" r="3.5" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="square"
      />
    </svg>
  );
}

export function AppSidebar() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <aside className="sticky top-0 z-10 flex flex-row items-center justify-between border-b border-vh-border bg-vh-surface px-3 py-2 sm:w-16 sm:h-screen sm:self-start sm:flex-col sm:justify-between sm:border-r sm:border-b-0 sm:px-0 sm:py-3 shrink-0">
      <div className="flex flex-row items-center gap-2 sm:flex-col sm:gap-3">
        <Link
          to="/home"
          aria-label="MixiBlox"
          title="MixiBlox"
          className={cn(
            SIDEBAR_ITEM_BASE,
            "text-vh-ink hover:text-vh-teal-text",
          )}
        >
          <Logo width={21} height={14} />
        </Link>

        <span
          className="hidden sm:block h-px w-8 bg-vh-border"
          aria-hidden="true"
        />

        <nav
          aria-label="Primary"
          className="flex flex-row items-center gap-1 sm:flex-col sm:gap-1.5"
        >
          {APP_NAV_TOP_ITEMS.map((item) => (
            <NavLink
              key={item.id}
              to={item.to}
              aria-label={item.label}
              title={item.label}
              className={({ isActive }) => getSidebarLinkClass(isActive)}
            >
              <NavIcon id={item.id} />
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="flex flex-row items-center gap-1 sm:flex-col sm:gap-1.5">
        <Toggle
          type="button"
          pressed={isDark}
          onPressedChange={() => toggleTheme()}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Light mode" : "Dark mode"}
          className={cn(
            SIDEBAR_ITEM_BASE,
            "text-vh-ink-secondary hover:bg-vh-surface-alt hover:text-vh-ink cursor-pointer",
          )}
        >
          {isDark ? <SunIcon /> : <MoonIcon />}
        </Toggle>

        <NavLink
          to="/profile"
          aria-label="Profile"
          title="Profile"
          className={({ isActive }) => getSidebarLinkClass(isActive)}
        >
          <NavIcon id="profile" />
        </NavLink>
      </div>
    </aside>
  );
}

import { useEffect, useState } from "react";
import { Link, Outlet, useParams } from "react-router";
import { Code2, Menu, Moon, Sun, X } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../hooks/useTheme";
import { cn } from "../../lib/cn";
import { Badge, BrandMark } from "../ui";
import { DocsSearch } from "./DocsSearch";
import { DocsSidebar } from "./DocsSidebar";

const GITHUB_URL = "https://github.com/zetomis-was-taken/MixiBlox";

export function DocsLayout() {
  const { slug = "" } = useParams();
  const { theme, toggleTheme } = useTheme();
  const { user, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [slug]);

  const navLinkClass =
    "hidden text-sm font-medium text-vh-ink-secondary transition-colors duration-100 ease-vh hover:text-vh-ink md:inline-flex";

  return (
    <div className="flex min-h-screen flex-col bg-vh-canvas text-vh-ink">
      <header className="sticky top-0 z-30 h-14 border-b border-vh-border bg-vh-canvas">
        <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-3 px-4 lg:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close docs menu" : "Open docs menu"}
              aria-expanded={mobileOpen}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-vh-border bg-vh-surface text-vh-ink hover:border-vh-border-strong lg:hidden"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Menu className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <BrandMark to="/" logoHeight={14} className="shrink-0 text-xl" />
            <span className="hidden h-4 w-px bg-vh-border sm:inline-block" aria-hidden="true" />
            <Link to="/docs" className="hidden sm:inline-flex">
              <Badge variant="teal">DOCS</Badge>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <nav aria-label="Primary" className="flex items-center gap-5 pr-1">
              <Link to="/challenges" className={navLinkClass}>
                Challenges
              </Link>
              <Link to="/sandbox" className={navLinkClass}>
                Sandbox
              </Link>
              {!loading && (
                <Link to={user ? "/home" : "/login"} className={navLinkClass}>
                  {user ? "Home" : "Sign in"}
                </Link>
              )}
            </nav>

            <DocsSearch />

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className={cn(
                "inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center border border-vh-border bg-vh-surface text-vh-ink-secondary",
                "transition-colors duration-100 ease-vh hover:border-vh-border-strong hover:text-vh-ink",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal",
              )}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="MixiBlox on GitHub"
              title="GitHub"
              className={cn(
                "inline-flex h-8 w-8 shrink-0 items-center justify-center border border-vh-border bg-vh-surface text-vh-ink-secondary",
                "transition-colors duration-100 ease-vh hover:border-vh-border-strong hover:text-vh-ink",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal",
              )}
            >
              <Code2 className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="fixed inset-0 top-14 z-40 flex bg-vh-ink-surface/70 lg:hidden"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setMobileOpen(false);
            }
          }}
        >
          <div className="h-full w-72 max-w-[85vw] overflow-y-auto border-r border-vh-border bg-vh-canvas">
            <DocsSidebar
              activeSlug={slug}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="mx-auto flex w-full max-w-[1440px] flex-1">
        <aside className="hidden w-64 shrink-0 border-r border-vh-border lg:block">
          <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto">
            <DocsSidebar activeSlug={slug} />
          </div>
        </aside>

        <main className="flex min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

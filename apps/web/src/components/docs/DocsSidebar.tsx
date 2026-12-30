import { useState } from "react";
import { Link } from "react-router";
import { ChevronDown, ChevronRight, Cpu, Palette } from "lucide-react";
import { cn } from "../../lib/cn";
import { DOCS_SECTIONS, getDocsHref } from "../../lib/docsNav";

interface DocsSidebarProps {
  activeSlug: string;
  onNavigate?: () => void;
}

export function DocsSidebar({ activeSlug, onNavigate }: DocsSidebarProps) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const toggleSection = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <nav aria-label="Documentation" className="flex flex-col gap-6 px-4 py-6">
      <div className="flex flex-col border border-vh-border bg-vh-surface">
        <div className="flex items-center gap-2.5 border-b border-vh-border px-3 py-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-vh-border bg-vh-canvas text-vh-teal-text">
            <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate font-hud text-[11px] font-bold tracking-[0.06em] uppercase text-vh-ink">
              MixiBlox Lua
            </div>
            <div className="truncate font-mono text-[10px] text-vh-ink-muted tabular-nums">
              Lua 5.4 · 32×32
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2.5 px-3 py-2.5">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-vh-border bg-vh-canvas text-vh-amber-deep">
            <Palette className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="truncate font-hud text-[11px] font-bold tracking-[0.06em] uppercase text-vh-ink">
              Sweetie 16
            </div>
            <div className="truncate font-mono text-[10px] text-vh-ink-muted tabular-nums">
              Runtime v1.0
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        {DOCS_SECTIONS.map((section) => {
          const isCollapsed = Boolean(collapsed[section.id]);
          return (
            <div key={section.id} className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => toggleSection(section.id)}
                aria-expanded={!isCollapsed}
                className="flex min-h-9 cursor-pointer items-center justify-between px-2 py-1 text-left font-hud text-[11px] font-bold tracking-[0.08em] uppercase text-vh-ink transition-colors duration-100 ease-vh hover:text-vh-teal-text"
              >
                <span>{section.title}</span>
                {isCollapsed ? (
                  <ChevronRight className="h-3.5 w-3.5 text-vh-ink-muted" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5 text-vh-ink-muted" aria-hidden="true" />
                )}
              </button>

              {!isCollapsed && (
                <ul className="ml-2 flex flex-col border-l border-vh-border">
                  {section.items.map((item) => {
                    const isActive = item.slug === activeSlug;
                    return (
                      <li key={item.slug || "__index"}>
                        <Link
                          to={getDocsHref(item.slug)}
                          onClick={onNavigate}
                          aria-current={isActive ? "page" : undefined}
                          className={cn(
                            "-ml-px flex min-h-9 items-center border-l-2 py-1.5 pl-3 pr-2 text-sm leading-snug transition-colors duration-100 ease-vh",
                            "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vh-teal",
                            isActive
                              ? "border-vh-teal bg-vh-teal-tint font-medium text-vh-teal-text"
                              : "border-transparent text-vh-ink-secondary hover:border-vh-border-strong hover:text-vh-ink",
                          )}
                        >
                          {item.title}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </nav>
  );
}

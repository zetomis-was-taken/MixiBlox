import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowUpRight, Play, Trophy } from "lucide-react";
import { cn } from "../../lib/cn";
import type { DocsTocItem } from "../../types/docs";

const GITHUB_URL = "https://github.com/zetomis-was-taken/MixiBlox";

interface DocsTocProps {
  items: readonly DocsTocItem[];
}

export function DocsToc({ items }: DocsTocProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    setActiveId(items[0]?.id ?? "");
    if (items.length === 0 || typeof IntersectionObserver === "undefined") {
      return;
    }

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) {
      return;
    }

    const visibleIds = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleIds.add(entry.target.id);
          } else {
            visibleIds.delete(entry.target.id);
          }
        }

        const firstVisible = items.find((item) => visibleIds.has(item.id));
        if (firstVisible) {
          setActiveId(firstVisible.id);
        }
      },
      { rootMargin: "-72px 0px -65% 0px", threshold: 0 },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [items]);

  return (
    <aside className="hidden w-56 shrink-0 xl:block">
      <div className="sticky top-14 max-h-[calc(100vh-3.5rem)] overflow-y-auto px-4 py-8">
        {items.length > 0 && (
          <div>
            <div className="mb-3 font-hud text-[11px] font-bold tracking-[0.08em] uppercase text-vh-ink">
              On this page
            </div>
            <ul className="flex flex-col border-l border-vh-border">
              {items.map((item) => {
                const isActive = item.id === activeId;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={() => setActiveId(item.id)}
                      className={cn(
                        "-ml-px block border-l-2 py-1 pr-2 text-xs leading-snug transition-colors duration-100 ease-vh",
                        item.level === 3 ? "pl-5" : "pl-3",
                        isActive
                          ? "border-vh-teal font-medium text-vh-teal-text"
                          : "border-transparent text-vh-ink-muted hover:text-vh-ink",
                      )}
                    >
                      {item.text}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className={cn("flex flex-col gap-2.5", items.length > 0 && "mt-6 border-t border-vh-border pt-5")}>
          <Link
            to="/sandbox"
            className="inline-flex items-center gap-2 text-xs text-vh-ink-secondary transition-colors duration-100 ease-vh hover:text-vh-teal-text"
          >
            <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Open in Sandbox</span>
          </Link>
          <Link
            to="/challenges"
            className="inline-flex items-center gap-2 text-xs text-vh-ink-secondary transition-colors duration-100 ease-vh hover:text-vh-teal-text"
          >
            <Trophy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Browse Challenges</span>
          </Link>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-vh-ink-secondary transition-colors duration-100 ease-vh hover:text-vh-teal-text"
          >
            <span>View source on GitHub</span>
            <ArrowUpRight className="h-3 w-3 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </aside>
  );
}

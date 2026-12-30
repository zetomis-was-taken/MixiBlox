import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { CornerDownLeft, FileText, Search, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { DOCS_PAGES } from "../../lib/docsContent";
import { trapDialogTab } from "../../lib/docsFocus";
import {
  getDocsHref,
  getDocsSearchShortcutLabel,
  searchDocs,
} from "../../lib/docsNav";
import type { DocsSearchResult } from "../../types/docs";

const DEFAULT_RESULTS: DocsSearchResult[] = DOCS_PAGES.map((page) => ({
  slug: page.slug,
  href: getDocsHref(page.slug),
  title: page.title,
  sectionTitle: page.sectionTitle,
  description: page.description,
}));

export function DocsSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const optionRefs = useRef<(HTMLLIElement | null)[]>([]);
  const wasOpenRef = useRef(false);
  const listboxId = useId();
  const shortcutLabel = useMemo(() => getDocsSearchShortcutLabel(), []);
  const navigate = useNavigate();

  const results = useMemo(() => {
    const trimmed = query.trim();
    return trimmed ? searchDocs(DOCS_PAGES, trimmed) : DEFAULT_RESULTS;
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (open && event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
      } else if (open) {
        trapDialogTab(event, dialogRef.current);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    setSelectedIndex(0);
    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) {
      return;
    }
    optionRefs.current[selectedIndex]?.scrollIntoView({ block: "nearest" });
  }, [open, selectedIndex, results.length]);

  const activeOptionId =
    results.length > 0 && results[selectedIndex]
      ? `${listboxId}-option-${selectedIndex}`
      : undefined;

  const selectResult = (href: string) => {
    setOpen(false);
    setQuery("");
    navigate(href);
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) {
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const target = results[selectedIndex];
      if (target) {
        selectResult(target.href);
      }
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search documentation"
        className={cn(
          "inline-flex h-9 cursor-pointer items-center gap-2 border border-vh-border bg-vh-surface px-2.5 text-xs text-vh-ink-muted",
          "transition-colors duration-100 ease-vh hover:border-vh-border-strong hover:text-vh-ink",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal",
          "sm:w-52 sm:justify-between md:w-60",
        )}
      >
        <span className="inline-flex items-center gap-2 truncate">
          <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Search docs...</span>
        </span>
        <kbd className="hidden border border-vh-border bg-vh-canvas px-1.5 py-0.5 font-mono text-[10px] leading-none text-vh-ink-muted sm:inline">
          {shortcutLabel}
        </kbd>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search documentation"
          className="fixed inset-0 z-50 flex items-start justify-center bg-vh-ink-surface px-4 pt-[12vh]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setOpen(false);
            }
          }}
        >
          <div
            ref={dialogRef}
            className="flex max-h-[70vh] w-full max-w-xl flex-col border-2 border-vh-border-strong bg-vh-canvas"
          >
            <div className="flex items-center gap-2.5 border-b border-vh-border px-3.5 py-2.5">
              <Search className="h-4 w-4 shrink-0 text-vh-ink-muted" aria-hidden="true" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-label="Search documentation"
                aria-autocomplete="list"
                aria-expanded={open}
                aria-controls={listboxId}
                aria-activedescendant={activeOptionId}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder="Search pages, helpers, errors..."
                className="w-full bg-transparent text-sm text-vh-ink placeholder:text-vh-ink-muted focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center text-vh-ink-muted hover:text-vh-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close search"
                className="inline-flex min-h-9 shrink-0 cursor-pointer items-center border border-vh-border bg-vh-surface px-2 font-mono text-[10px] text-vh-ink-muted hover:border-vh-border-strong hover:text-vh-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal"
              >
                ESC
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-2">
              {results.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-vh-ink-muted">
                  No docs matched <span className="font-mono text-vh-ink">{query}</span>.
                </div>
              ) : (
                <ul id={listboxId} role="listbox" className="flex flex-col">
                  {results.map((item, idx) => {
                    const isSelected = idx === selectedIndex;
                    return (
                      <li
                        key={item.slug || "__index"}
                        id={`${listboxId}-option-${idx}`}
                        ref={(el) => {
                          optionRefs.current[idx] = el;
                        }}
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        onClick={() => selectResult(item.href)}
                        className={cn(
                          "flex w-full cursor-pointer items-start gap-3 px-3.5 py-2.5 text-left transition-colors duration-100 ease-vh",
                          isSelected ? "bg-vh-teal-tint" : "bg-transparent hover:bg-vh-surface",
                        )}
                      >
                        <FileText
                          className={cn(
                            "mt-0.5 h-4 w-4 shrink-0",
                            isSelected ? "text-vh-teal-text" : "text-vh-ink-muted",
                          )}
                          aria-hidden="true"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className={cn("truncate text-sm font-medium", isSelected ? "text-vh-teal-text" : "text-vh-ink")}>
                              {item.title}
                            </span>
                            <span className="shrink-0 font-hud text-[10px] tracking-[0.06em] uppercase text-vh-ink-muted">
                              {item.sectionTitle}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-vh-ink-secondary">
                            {item.matchedHeading ? `Section: ${item.matchedHeading}` : item.description}
                          </p>
                        </div>
                        {isSelected && (
                          <CornerDownLeft className="mt-1 h-3.5 w-3.5 shrink-0 text-vh-teal-text" aria-hidden="true" />
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-vh-border bg-vh-surface px-3.5 py-2 font-mono text-[10px] text-vh-ink-muted">
              <span>↑↓ navigate · ↵ open</span>
              <span className="tabular-nums">{results.length} pages</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Copy,
} from "lucide-react";
import { DocsBlockRenderer } from "../components/docs/DocsBlockRenderer";
import { DocsToc } from "../components/docs/DocsToc";
import { buttonClassName } from "../lib/buttonStyles";
import { getDocsPage } from "../lib/docsContent";
import {
  decodeDocsHash,
  getDocsHref,
  getPrevNextDocs,
  pageToMarkdown,
} from "../lib/docsNav";

export function DocsPage() {
  const { slug = "" } = useParams();
  const { hash } = useLocation();
  const page = getDocsPage(slug);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const prevTitle = document.title;
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    setCopied(false);
    document.title = page
      ? `${page.title} — MixiBlox Docs`
      : "Page Not Found — MixiBlox Docs";

    if (hash) {
      const targetId = decodeDocsHash(hash);
      const frame = window.requestAnimationFrame(() => {
        if (targetId) {
          document.getElementById(targetId)?.scrollIntoView();
        }
      });
      return () => window.cancelAnimationFrame(frame);
    }

    window.scrollTo({ top: 0 });
  }, [slug, hash, page]);

  if (!page) {
    return (
      <div className="mx-auto flex w-full max-w-[760px] flex-1 flex-col items-start justify-center gap-4 px-5 py-16 sm:px-8">
        <div className="font-mono text-xs text-vh-ink-muted tabular-nums">
          404 · DOCS
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-vh-ink">
          Page not found
        </h1>
        <p className="text-[15px] leading-7 text-vh-ink-secondary">
          No documentation page exists for{" "}
          <code className="border border-vh-border bg-vh-surface px-1.5 py-0.5 font-mono text-xs text-vh-ink">
            /docs/{slug}
          </code>
          .
        </p>
        <Link to="/docs" className={buttonClassName({ variant: "primary", size: "sm" })}>
          Back to Docs Introduction
        </Link>
      </div>
    );
  }

  const { prev, next } = getPrevNextDocs(page.slug);

  const handleCopyPage = async () => {
    try {
      await navigator.clipboard.writeText(pageToMarkdown(page));
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <>
      <article className="min-w-0 flex-1 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
        <div className="mx-auto w-full max-w-[760px]">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex items-center gap-1.5 text-xs text-vh-ink-muted"
          >
            <Link to="/docs" className="hover:text-vh-ink">
              Docs
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="text-vh-ink-secondary">{page.sectionTitle}</span>
          </nav>

          <header className="mb-8 border-b border-vh-border pb-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <h1 className="text-3xl font-semibold tracking-tight text-vh-ink sm:text-4xl">
                {page.title}
              </h1>
              <button
                type="button"
                onClick={handleCopyPage}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 border border-vh-border bg-vh-surface px-2.5 font-hud text-[11px] font-bold tracking-[0.06em] uppercase text-vh-ink-secondary transition-colors duration-100 ease-vh hover:border-vh-border-strong hover:text-vh-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-vh-success" aria-hidden="true" />
                    <span className="text-vh-success">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy page</span>
                  </>
                )}
              </button>
            </div>
            <p className="mt-3 text-base leading-7 text-vh-ink-secondary">
              {page.description}
            </p>
          </header>

          <DocsBlockRenderer key={page.slug} blocks={page.blocks} />

          {(prev || next) && (
            <nav
              aria-label="Pagination"
              className="mt-12 grid grid-cols-1 gap-3 border-t border-vh-border pt-6 sm:grid-cols-2"
            >
              {prev ? (
                <Link
                  to={getDocsHref(prev.slug)}
                  className="group flex flex-col gap-1 border border-vh-border bg-vh-surface p-4 text-left transition-colors duration-100 ease-vh hover:border-vh-border-strong hover:bg-vh-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal"
                >
                  <span className="inline-flex items-center gap-1 font-hud text-[10px] font-bold tracking-[0.08em] uppercase text-vh-ink-muted">
                    <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                    Previous
                  </span>
                  <span className="font-medium text-vh-ink group-hover:text-vh-teal-text">
                    {prev.title}
                  </span>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {next ? (
                <Link
                  to={getDocsHref(next.slug)}
                  className="group flex flex-col items-end gap-1 border border-vh-border bg-vh-surface p-4 text-right transition-colors duration-100 ease-vh hover:border-vh-border-strong hover:bg-vh-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal"
                >
                  <span className="inline-flex items-center gap-1 font-hud text-[10px] font-bold tracking-[0.08em] uppercase text-vh-ink-muted">
                    Next
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span className="font-medium text-vh-ink group-hover:text-vh-teal-text">
                    {next.title}
                  </span>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}
            </nav>
          )}
        </div>
      </article>

      <DocsToc items={page.toc} />
    </>
  );
}

import type { ReactNode } from "react";
import { Link } from "react-router";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Hash,
  Info,
  Lightbulb,
} from "lucide-react";
import { cn } from "../../lib/cn";
import {
  isExternalDocsHref,
  isSafeDocsHref,
  parseDocsInlineText,
} from "../../lib/docsInlineText";
import type { DocsInlineToken } from "../../lib/docsInlineText";
import type { DocsBlock, DocsCalloutTone } from "../../types/docs";
import { Badge } from "../ui";
import { DocsCodeBlock } from "./DocsCodeBlock";
import { DocsPaletteGrid } from "./DocsPaletteGrid";
import { DocsShaderDemo } from "./DocsShaderDemo";

const CALLOUT_STYLES: Record<
  DocsCalloutTone,
  { container: string; title: string; Icon: typeof Info }
> = {
  info: {
    container: "border-vh-border border-l-vh-teal bg-vh-teal-tint",
    title: "text-vh-teal-text",
    Icon: Info,
  },
  tip: {
    container: "border-vh-border border-l-vh-success bg-vh-success-tint",
    title: "text-vh-success",
    Icon: Lightbulb,
  },
  warning: {
    container: "border-vh-border border-l-vh-amber bg-vh-amber-tint",
    title: "text-vh-amber-deep",
    Icon: AlertTriangle,
  },
};

function renderInlineToken(token: DocsInlineToken, idx: number): ReactNode {
  switch (token.type) {
    case "code":
      return (
        <code
          key={idx}
          className="border border-vh-border bg-vh-surface px-1 py-0.5 font-mono text-[0.85em] text-vh-ink"
        >
          {token.value}
        </code>
      );
    case "strong":
      return (
        <strong key={idx} className="font-semibold text-vh-ink">
          {token.children.map(renderInlineToken)}
        </strong>
      );
    case "link":
      if (token.external) {
        return (
          <a
            key={idx}
            href={token.href}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-vh-teal-text underline underline-offset-4 transition-opacity duration-100 hover:opacity-80"
          >
            {token.label}
          </a>
        );
      }
      if (token.href.startsWith("#")) {
        return (
          <a
            key={idx}
            href={token.href}
            className="font-medium text-vh-teal-text underline underline-offset-4 transition-opacity duration-100 hover:opacity-80"
          >
            {token.label}
          </a>
        );
      }
      return (
        <Link
          key={idx}
          to={token.href}
          className="font-medium text-vh-teal-text underline underline-offset-4 transition-opacity duration-100 hover:opacity-80"
        >
          {token.label}
        </Link>
      );
    default:
      return token.value;
  }
}

function renderInline(text: string): ReactNode {
  return parseDocsInlineText(text).map(renderInlineToken);
}

function renderBlock(block: DocsBlock, index: number): ReactNode {
  switch (block.type) {
    case "heading": {
      const Tag = block.level === 2 ? "h2" : "h3";
      return (
        <Tag
          key={block.id}
          id={block.id}
          className={cn(
            "group scroll-mt-20 font-semibold tracking-tight text-vh-ink",
            block.level === 2
              ? "mt-10 border-t border-vh-border pt-8 text-xl first:mt-0 first:border-t-0 first:pt-0 sm:text-2xl"
              : "mt-7 text-lg",
          )}
        >
          <a
            href={`#${block.id}`}
            className="inline-flex items-center gap-1.5 hover:text-vh-teal-text"
          >
            <span>{block.text}</span>
            <Hash
              className="h-4 w-4 shrink-0 text-vh-ink-muted opacity-0 transition-opacity duration-100 group-hover:opacity-100"
              aria-hidden="true"
            />
          </a>
        </Tag>
      );
    }

    case "paragraph":
      return (
        <p key={index} className="text-[15px] leading-7 text-vh-ink-secondary">
          {renderInline(block.text)}
        </p>
      );

    case "list": {
      const ListTag = block.ordered ? "ol" : "ul";
      return (
        <ListTag
          key={index}
          className={cn(
            "flex flex-col gap-2 pl-5 text-[15px] leading-7 text-vh-ink-secondary",
            block.ordered ? "list-decimal" : "list-disc",
          )}
        >
          {block.items.map((item, itemIdx) => (
            <li key={itemIdx} className="pl-1 marker:text-vh-ink-muted">
              {renderInline(item)}
            </li>
          ))}
        </ListTag>
      );
    }

    case "table": {
      const monoSet = new Set(block.table.monoColumns ?? []);
      return (
        <div key={index} className="overflow-x-auto border border-vh-border">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-vh-border bg-vh-surface">
                {block.table.headers.map((header, colIdx) => (
                  <th
                    key={colIdx}
                    className="px-3.5 py-2.5 font-hud text-[11px] font-bold tracking-[0.06em] uppercase text-vh-ink"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-vh-border bg-vh-canvas">
              {block.table.rows.map((row, rowIdx) => (
                <tr key={rowIdx} className="hover:bg-vh-surface">
                  {row.map((cell, colIdx) => (
                    <td
                      key={colIdx}
                      className={cn(
                        "px-3.5 py-2.5 align-top leading-6 text-vh-ink-secondary",
                        monoSet.has(colIdx) &&
                          "whitespace-nowrap font-mono text-xs text-vh-ink tabular-nums",
                      )}
                    >
                      {monoSet.has(colIdx) ? cell : renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    case "callout": {
      const style = CALLOUT_STYLES[block.tone];
      const Icon = style.Icon;
      return (
        <div
          key={index}
          className={cn("border border-l-4 px-4 py-3.5", style.container)}
        >
          <div className={cn("flex items-center gap-2 font-hud text-xs font-bold tracking-[0.06em] uppercase", style.title)}>
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{block.title}</span>
          </div>
          <p className="mt-1.5 text-sm leading-6 text-vh-ink-secondary">
            {renderInline(block.body)}
          </p>
        </div>
      );
    }

    case "code":
      return (
        <DocsCodeBlock
          key={index}
          code={block.code}
          title={block.title}
          language={block.language}
          openInSandbox={block.openInSandbox}
          sandboxTitle={block.sandboxTitle}
        />
      );

    case "demo":
      return (
        <DocsShaderDemo
          key={index}
          title={block.title}
          description={block.description}
          code={block.code}
          autoLoad={block.autoLoad}
          defaultPlaying={block.defaultPlaying}
          staticOnly={block.staticOnly}
          showConsole={block.showConsole}
          sandboxTitle={block.sandboxTitle}
        />
      );

    case "palette":
      return <DocsPaletteGrid key={index} />;

    case "cards":
      return (
        <div
          key={index}
          className={cn(
            "grid grid-cols-1 gap-3",
            block.columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2",
          )}
        >
          {block.cards.map((card) => {
            const safe = isSafeDocsHref(card.to);
            const external = safe && isExternalDocsHref(card.to);
            const cardClass =
              "group flex flex-col justify-between gap-3 border border-vh-border bg-vh-surface p-4 transition-colors duration-100 ease-vh hover:border-vh-border-strong hover:bg-vh-canvas focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal";
            const content = (
              <>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-semibold text-vh-ink group-hover:text-vh-teal-text">
                      {card.title}
                    </span>
                    {card.badge ? (
                      <Badge variant="teal" className="shrink-0">
                        {card.badge}
                      </Badge>
                    ) : external ? (
                      <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-vh-ink-muted group-hover:text-vh-teal-text" aria-hidden="true" />
                    ) : safe ? (
                      <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-vh-ink-muted transition-transform duration-100 group-hover:translate-x-0.5 group-hover:text-vh-teal-text" aria-hidden="true" />
                    ) : null}
                  </div>
                  <p className="text-sm leading-6 text-vh-ink-secondary">
                    {card.description}
                  </p>
                </div>
              </>
            );

            if (!safe) {
              return (
                <div
                  key={`${card.title}-${card.to}`}
                  className="flex flex-col justify-between gap-3 border border-vh-border bg-vh-surface p-4"
                >
                  {content}
                </div>
              );
            }

            return external ? (
              <a
                key={card.to}
                href={card.to}
                target="_blank"
                rel="noreferrer"
                className={cardClass}
              >
                {content}
              </a>
            ) : (
              <Link key={card.to} to={card.to} className={cardClass}>
                {content}
              </Link>
            );
          })}
        </div>
      );
  }
}

interface DocsBlockRendererProps {
  blocks: readonly DocsBlock[];
}

export function DocsBlockRenderer({ blocks }: DocsBlockRendererProps) {
  return <div className="flex flex-col gap-5">{blocks.map(renderBlock)}</div>;
}

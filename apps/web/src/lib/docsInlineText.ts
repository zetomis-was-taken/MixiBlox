export type DocsInlineToken =
  | { type: "text"; value: string }
  | { type: "code"; value: string }
  | { type: "strong"; value: string }
  | { type: "link"; label: string; href: string; external: boolean };

const INLINE_PATTERN = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;
const LINK_PATTERN = /^\[([^\]]+)\]\(([^)]+)\)$/;

export function isExternalDocsHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

export function parseDocsInlineText(input: string): DocsInlineToken[] {
  const tokens: DocsInlineToken[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(INLINE_PATTERN)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      tokens.push({ type: "text", value: input.slice(lastIndex, start) });
    }

    const raw = match[0];
    if (raw.startsWith("`") && raw.endsWith("`")) {
      tokens.push({ type: "code", value: raw.slice(1, -1) });
    } else if (raw.startsWith("**") && raw.endsWith("**")) {
      tokens.push({ type: "strong", value: raw.slice(2, -2) });
    } else {
      const linkMatch = LINK_PATTERN.exec(raw);
      if (linkMatch) {
        const [, label, href] = linkMatch;
        tokens.push({
          type: "link",
          label,
          href,
          external: isExternalDocsHref(href),
        });
      } else {
        tokens.push({ type: "text", value: raw });
      }
    }

    lastIndex = start + raw.length;
  }

  if (lastIndex < input.length) {
    tokens.push({ type: "text", value: input.slice(lastIndex) });
  }

  return tokens;
}

import { COLOR_NAMES, PALETTE_HEX, PALETTE_RGB } from "@mixiblox/lua-runtime";
import type {
  DocsBlock,
  DocsNavItem,
  DocsNavSection,
  DocsPageData,
  DocsSearchResult,
  DocsSectionId,
  DocsTocItem,
} from "../types/docs";

export const DOCS_GITHUB_URL = "https://github.com/zetomis-was-taken/MixiBlox";

export const DOCS_SECTIONS: readonly DocsNavSection[] = [
  {
    id: "getting-started",
    title: "Getting Started",
    items: [
      {
        slug: "",
        title: "Introduction",
        section: "getting-started",
        description:
          "Write compact Lua 5.4 pixel shaders on a 32×32 Sweetie 16 grid.",
      },
      {
        slug: "quick-start",
        title: "Quick Start",
        section: "getting-started",
        description:
          "Write your first main(x, y, t) shader and run it live in the browser.",
      },
    ],
  },
  {
    id: "core-concepts",
    title: "Core Concepts",
    items: [
      {
        slug: "how-shaders-work",
        title: "How Shaders Work",
        section: "core-concepts",
        description:
          "Understand the init phase, per-pixel loop, and stateless frame contract.",
      },
      {
        slug: "coordinates-and-colors",
        title: "Coordinates & Return Values",
        section: "core-concepts",
        description:
          "Grid coordinates, normalized UVs, time t, built-in constants, and return normalization.",
      },
      {
        slug: "palette",
        title: "Sweetie 16 Palette",
        section: "core-concepts",
        description:
          "Canonical 16-color ordering, hex/RGB values, and built-in dark-to-light ramps.",
      },
    ],
  },
  {
    id: "lua-reference",
    title: "Lua Reference",
    items: [
      {
        slug: "helpers",
        title: "Built-in Helpers",
        section: "lua-reference",
        description:
          "Reference for clamp, mix, step, smoothstep, fract, sign, length, dist, dot, and hash.",
      },
      {
        slug: "lua-subset-and-math",
        title: "Allowed Lua & Math",
        section: "lua-reference",
        description:
          "Lua 5.4 essentials, allowed globals, math shortcuts, and forbidden APIs.",
      },
      {
        slug: "limits-and-errors",
        title: "Limits & Error Codes",
        section: "lua-reference",
        description:
          "Resource caps, preview vs judge print rules, and all 6 LuaErrorCode values.",
      },
    ],
  },
  {
    id: "guides",
    title: "Guides & Recipes",
    items: [
      {
        slug: "recipes",
        title: "Techniques & Recipes",
        section: "guides",
        description:
          "Copy-ready patterns for gradients, SDF shapes, tiling, plasma, noise, and ramps.",
      },
      {
        slug: "solving-challenges",
        title: "Solving Challenges & Debugging",
        section: "guides",
        description:
          "Workflow tips, Diff overlay & Pixel Inspector, print debugging, and code-golf tricks.",
      },
    ],
  },
];

export const DOCS_NAV_ITEMS: readonly DocsNavItem[] = DOCS_SECTIONS.flatMap(
  (section) => section.items,
);

const SECTION_TITLE_BY_ID: Record<DocsSectionId, string> = DOCS_SECTIONS.reduce(
  (acc, section) => {
    acc[section.id] = section.title;
    return acc;
  },
  {} as Record<DocsSectionId, string>,
);

const NAV_BY_SLUG: Record<string, DocsNavItem> = DOCS_NAV_ITEMS.reduce(
  (acc, item) => {
    acc[item.slug] = item;
    return acc;
  },
  {} as Record<string, DocsNavItem>,
);

export function getDocsHref(slug: string): string {
  return slug === "" ? "/docs" : `/docs/${slug}`;
}

export function getDocsSearchShortcutLabel(): string {
  if (typeof navigator === "undefined") {
    return "Ctrl K";
  }
  const platform = navigator.platform || navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform) ? "⌘K" : "Ctrl K";
}

export function decodeDocsHash(hash: string): string {
  const raw = hash.startsWith("#") ? hash.slice(1) : hash;
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

export function getPrevNextDocs(slug: string): {
  prev: DocsNavItem | null;
  next: DocsNavItem | null;
} {
  const index = DOCS_NAV_ITEMS.findIndex((item) => item.slug === slug);
  if (index === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: index > 0 ? DOCS_NAV_ITEMS[index - 1] : null,
    next: index < DOCS_NAV_ITEMS.length - 1 ? DOCS_NAV_ITEMS[index + 1] : null,
  };
}

export function getDocsToc(blocks: readonly DocsBlock[]): DocsTocItem[] {
  const toc: DocsTocItem[] = [];
  for (const block of blocks) {
    if (block.type === "heading") {
      toc.push({ id: block.id, text: block.text, level: block.level });
    }
  }
  return toc;
}

export function createDocsPage(
  slug: string,
  blocks: readonly DocsBlock[],
): DocsPageData {
  const item = NAV_BY_SLUG[slug];
  if (!item) {
    throw new Error(`Unknown docs slug: "${slug}"`);
  }
  return {
    slug: item.slug,
    title: item.title,
    section: item.section,
    sectionTitle: SECTION_TITLE_BY_ID[item.section],
    description: item.description,
    toc: getDocsToc(blocks),
    blocks,
  };
}

function escapeMarkdownCell(cell: string): string {
  return cell.replace(/\|/g, "\\|");
}

function tableToMarkdown(
  headers: readonly string[],
  rows: readonly (readonly string[])[],
): string {
  const headerLine = `| ${headers.map(escapeMarkdownCell).join(" | ")} |`;
  const sepLine = `| ${headers.map(() => "---").join(" | ")} |`;
  const bodyLines = rows.map((row) => `| ${row.map(escapeMarkdownCell).join(" | ")} |`);
  return [headerLine, sepLine, ...bodyLines].join("\n");
}

function blockToMarkdown(block: DocsBlock): string {
  switch (block.type) {
    case "heading":
      return `${"#".repeat(block.level)} ${block.text}`;
    case "paragraph":
      return block.text;
    case "list":
      return block.items
        .map((item, idx) => (block.ordered ? `${idx + 1}. ${item}` : `- ${item}`))
        .join("\n");
    case "table":
      return tableToMarkdown(block.table.headers, block.table.rows);
    case "callout":
      return `> **${block.title}** (${block.tone.toUpperCase()})\n> ${block.body}`;
    case "code": {
      const lang = block.language ?? "lua";
      const header = block.title ? `**${block.title}**\n\n` : "";
      return `${header}\`\`\`${lang}\n${block.code}\n\`\`\``;
    }
    case "demo": {
      const intro = block.description ? `${block.description}\n\n` : "";
      return `**Demo: ${block.title}**\n\n${intro}\`\`\`lua\n${block.code}\n\`\`\``;
    }
    case "palette": {
      const rows = COLOR_NAMES.map((name, idx) => {
        const [r, g, b] = PALETTE_RGB[idx];
        return [String(idx), name, PALETTE_HEX[idx], `(${r}, ${g}, ${b})`];
      });
      return tableToMarkdown(["Index", "Name", "Hex", "RGB"], rows);
    }
    case "cards":
      return block.cards
        .map((card) => `- [${card.title}](${card.to}) — ${card.description}`)
        .join("\n");
  }
}

export function pageToMarkdown(page: DocsPageData): string {
  const parts = [`# ${page.title}`, page.description, ...page.blocks.map(blockToMarkdown)];
  return parts.join("\n\n");
}

function blockSearchText(block: DocsBlock): string {
  switch (block.type) {
    case "heading":
      return block.text;
    case "paragraph":
      return block.text;
    case "list":
      return block.items.join(" ");
    case "table":
      return [...block.table.headers, ...block.table.rows.flat()].join(" ");
    case "callout":
      return `${block.title} ${block.body}`;
    case "code":
      return `${block.title ?? ""} ${block.code}`;
    case "demo":
      return `${block.title} ${block.description ?? ""} ${block.code}`;
    case "palette":
      return `${COLOR_NAMES.join(" ")} ${PALETTE_HEX.join(" ")}`;
    case "cards":
      return block.cards
        .map((card) => `${card.title} ${card.description}`)
        .join(" ");
  }
}

function findBodyMatchHeading(
  blocks: readonly DocsBlock[],
  normalized: string,
): { matched: boolean; heading?: string } {
  let currentHeading: string | undefined;
  for (const block of blocks) {
    if (block.type === "heading") {
      currentHeading = block.text;
    }
    if (blockSearchText(block).toLowerCase().includes(normalized)) {
      return { matched: true, heading: currentHeading };
    }
  }
  return { matched: false };
}

export function searchDocs(
  pages: readonly DocsPageData[],
  query: string,
): DocsSearchResult[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [];
  }

  const directResults: DocsSearchResult[] = [];
  const bodyResults: DocsSearchResult[] = [];
  for (const page of pages) {
    const titleMatch = page.title.toLowerCase().includes(normalized);
    const descMatch = page.description.toLowerCase().includes(normalized);
    const sectionMatch = page.sectionTitle.toLowerCase().includes(normalized);
    const headingMatch = page.toc.find((item) =>
      item.text.toLowerCase().includes(normalized),
    );

    if (titleMatch || descMatch || sectionMatch || headingMatch) {
      directResults.push({
        slug: page.slug,
        href: getDocsHref(page.slug),
        title: page.title,
        sectionTitle: page.sectionTitle,
        description: page.description,
        matchedHeading: !titleMatch ? headingMatch?.text : undefined,
      });
      continue;
    }

    const bodyMatch = findBodyMatchHeading(page.blocks, normalized);
    if (bodyMatch.matched) {
      bodyResults.push({
        slug: page.slug,
        href: getDocsHref(page.slug),
        title: page.title,
        sectionTitle: page.sectionTitle,
        description: page.description,
        matchedHeading: bodyMatch.heading,
      });
    }
  }

  return [...directResults, ...bodyResults];
}

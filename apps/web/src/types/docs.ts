export type DocsSectionId =
  | "getting-started"
  | "core-concepts"
  | "lua-reference"
  | "guides";

export interface DocsNavItem {
  slug: string;
  title: string;
  section: DocsSectionId;
  description: string;
}

export interface DocsNavSection {
  id: DocsSectionId;
  title: string;
  items: readonly DocsNavItem[];
}

export interface DocsTocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface DocsTableData {
  headers: readonly string[];
  rows: readonly (readonly string[])[];
  monoColumns?: readonly number[];
}

export type DocsCalloutTone = "info" | "tip" | "warning";

export type DocsPaletteCopyMode = "constant" | "index" | "hex";

export interface DocsLinkCard {
  title: string;
  description: string;
  to: string;
  badge?: string;
}

export type DocsBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; id: string; text: string; level: 2 | 3 }
  | { type: "list"; ordered?: boolean; items: readonly string[] }
  | { type: "table"; table: DocsTableData }
  | { type: "callout"; tone: DocsCalloutTone; title: string; body: string }
  | {
      type: "code";
      title?: string;
      code: string;
      language?: string;
      openInSandbox?: boolean;
      sandboxTitle?: string;
    }
  | {
      type: "demo";
      title: string;
      description?: string;
      code: string;
      autoLoad?: boolean;
      defaultPlaying?: boolean;
      staticOnly?: boolean;
      showConsole?: boolean;
      sandboxTitle?: string;
    }
  | { type: "palette" }
  | { type: "cards"; columns?: 2 | 3; cards: readonly DocsLinkCard[] };

export interface DocsPageData {
  slug: string;
  title: string;
  section: DocsSectionId;
  sectionTitle: string;
  description: string;
  toc: readonly DocsTocItem[];
  blocks: readonly DocsBlock[];
}

export interface DocsSearchResult {
  slug: string;
  href: string;
  title: string;
  sectionTitle: string;
  description: string;
  matchedHeading?: string;
}

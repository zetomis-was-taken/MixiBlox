import { COLORS } from "@mixiblox/lua-runtime";
import { DOCS_PAGES } from "./docsContent";
import { getDocsHref } from "./docsNav";
import type {
  DocsCalloutTone,
  DocsPaletteCopyMode,
  DocsSearchResult,
} from "../types/docs";

export const DOCS_CALLOUT_STYLES: Record<
  DocsCalloutTone,
  { container: string; title: string }
> = {
  info: {
    container: "border-vh-border border-l-vh-teal bg-vh-teal-tint",
    title: "text-vh-teal-text",
  },
  tip: {
    container: "border-vh-border border-l-vh-success bg-vh-success-tint",
    title: "text-vh-success",
  },
  warning: {
    container: "border-vh-border border-l-vh-amber bg-vh-amber-tint",
    title: "text-vh-amber-deep",
  },
};

export const DOCS_COPY_MODE_OPTIONS: readonly {
  value: DocsPaletteCopyMode;
  label: string;
}[] = [
  { value: "constant", label: "Constant" },
  { value: "index", label: "Index" },
  { value: "hex", label: "Hex" },
];

export const DOCS_PALETTE_RAMPS = [
  {
    name: "Grayscale",
    range: "0, 2..4, 1",
    indices: [
      COLORS.BLACK,
      COLORS.DARK_GRAY,
      COLORS.GRAY,
      COLORS.LIGHT_GRAY,
      COLORS.WHITE,
    ],
  },
  {
    name: "Warm / Fire",
    range: "5..8",
    indices: [COLORS.PURPLE, COLORS.RED, COLORS.ORANGE, COLORS.YELLOW],
  },
  {
    name: "Green / Foliage",
    range: "9..11",
    indices: [COLORS.DARK_TEAL, COLORS.GREEN, COLORS.LIME],
  },
  {
    name: "Blue / Water / Sky",
    range: "12..15",
    indices: [COLORS.DARK_BLUE, COLORS.BLUE, COLORS.SKY_BLUE, COLORS.CYAN],
  },
] as const;

export const DEFAULT_DOCS_SEARCH_RESULTS: DocsSearchResult[] = DOCS_PAGES.map(
  (page) => ({
    slug: page.slug,
    href: getDocsHref(page.slug),
    title: page.title,
    sectionTitle: page.sectionTitle,
    description: page.description,
  }),
);

export const DOCS_PREVIEW_GRID_STYLE = {
  backgroundImage:
    "linear-gradient(to right, var(--vh-border) 1px, transparent 1px), linear-gradient(to bottom, var(--vh-border) 1px, transparent 1px)",
  backgroundSize: "16px 16px",
};

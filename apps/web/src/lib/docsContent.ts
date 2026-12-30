import type { DocsPageData } from "../types/docs";
import {
  coordinatesAndColorsPage,
  howShadersWorkPage,
  introductionPage,
  palettePage,
  quickStartPage,
} from "./docsContentCore";
import {
  helpersPage,
  limitsAndErrorsPage,
  luaSubsetAndMathPage,
  recipesPage,
  solvingChallengesPage,
} from "./docsContentRef";

export const DOCS_PAGES: readonly DocsPageData[] = [
  introductionPage,
  quickStartPage,
  howShadersWorkPage,
  coordinatesAndColorsPage,
  palettePage,
  helpersPage,
  luaSubsetAndMathPage,
  limitsAndErrorsPage,
  recipesPage,
  solvingChallengesPage,
];

export const DOCS_PAGES_BY_SLUG: Record<string, DocsPageData> = DOCS_PAGES.reduce(
  (acc, page) => {
    acc[page.slug] = page;
    return acc;
  },
  {} as Record<string, DocsPageData>,
);

export function getDocsPage(slug = ""): DocsPageData | undefined {
  return DOCS_PAGES_BY_SLUG[slug];
}

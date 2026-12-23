import type { CSSProperties } from "react";
import type { WordmarkGlyph } from "../types/landing";

const LETTERS = ["M", "I", "X", "I", "B", "L", "O", "X"] as const;
const CENTER = 100;
const HALF_SIZE = 84;
const TOP_STEP = HALF_SIZE / 3;
const BOTTOM_STEP = HALF_SIZE / 4;

function getDiagonalOffset(index: number): number {
  const delta = index - 3;
  return delta < 0 ? delta * TOP_STEP : delta * BOTTOM_STEP;
}

export const CROSSED_WORDMARK_GLYPHS: readonly WordmarkGlyph[] = [
  ...LETTERS.map((char, index) => {
    const offset = getDiagonalOffset(index);
    return {
      key: `arm1-${index}`,
      char,
      x: CENTER + offset,
      y: CENTER + offset,
    };
  }),
  ...LETTERS.flatMap((char, index) => {
    if (index === 3) return [];
    const offset = getDiagonalOffset(index);
    return [
      {
        key: `arm2-${index}`,
        char,
        x: CENTER - offset,
        y: CENTER + offset,
        rotate: true,
      },
    ];
  }),
];

const PIXEL_EYES_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 11 3' shape-rendering='crispEdges'>" +
  "<path fill='#000' d='M1 0h2v1H1zM0 1h1v1H0zM2 1h2v1H2zM1 2h2v1H1zM6 0h2v1H6zM5 1h1v1H5zM7 1h2v1H7zM6 2h2v1H6z'/>" +
  "</svg>";

const PIXEL_EYES_MASK_URL = `url("data:image/svg+xml,${encodeURIComponent(PIXEL_EYES_SVG)}")`;

export const PIXEL_EYES_ROW_STYLE: CSSProperties = {
  maskImage: PIXEL_EYES_MASK_URL,
  WebkitMaskImage: PIXEL_EYES_MASK_URL,
  maskRepeat: "repeat-x",
  WebkitMaskRepeat: "repeat-x",
  maskSize: "132px 36px",
  WebkitMaskSize: "132px 36px",
};

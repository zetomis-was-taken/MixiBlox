import type { CSSProperties } from "react";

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

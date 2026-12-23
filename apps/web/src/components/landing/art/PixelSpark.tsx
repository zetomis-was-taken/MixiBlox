import type { SvgProps } from "../../../types/ui";

export function PixelSpark({ width = 20, height = 20, ...props }: SvgProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 5 5"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      {...props}
    >
      <rect x="0" y="0" width="1" height="1" />
      <rect x="2" y="0" width="1" height="5" />
      <rect x="4" y="0" width="1" height="1" />
      <rect x="1" y="1" width="1" height="3" />
      <rect x="3" y="1" width="1" height="3" />
      <rect x="0" y="2" width="1" height="1" />
      <rect x="4" y="2" width="1" height="1" />
      <rect x="0" y="4" width="1" height="1" />
      <rect x="4" y="4" width="1" height="1" />
    </svg>
  );
}

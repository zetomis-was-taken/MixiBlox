import type { SvgProps } from "../../types/ui";

export function Logo({ width = 24, height = 16, ...props }: SvgProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 6 4"
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      {...props}
    >
      <rect x="0" y="0" width="1" height="4" />
      <rect x="1" y="3" width="1" height="1" />
      <rect x="2" y="1" width="1" height="1" />
      <rect x="3" y="0" width="1" height="4" />
      <rect x="4" y="1" width="1" height="1" />
      <rect x="4" y="3" width="1" height="1" />
      <rect x="5" y="2" width="1" height="1" />
    </svg>
  );
}

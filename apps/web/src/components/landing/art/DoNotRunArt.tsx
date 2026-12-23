import {
  DO_NOT_RUN_GRID_SIZE,
  DO_NOT_RUN_PATH,
} from "../../../lib/doNotRunPixels";
import type { SvgProps } from "../../../types/ui";

export function DoNotRunArt({ className, ...props }: SvgProps) {
  return (
    <svg
      viewBox={`0 0 ${DO_NOT_RUN_GRID_SIZE} ${DO_NOT_RUN_GRID_SIZE}`}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d={DO_NOT_RUN_PATH} />
    </svg>
  );
}

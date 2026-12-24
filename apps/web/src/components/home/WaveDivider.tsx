import { cn } from "../../lib/cn";
import type { SvgProps } from "../../types/ui";

export function WaveDivider({ className, ...props }: SvgProps) {
  return (
    <svg
      viewBox="0 0 600 16"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={cn("block h-4 w-full text-vh-ink", className)}
      {...props}
    >
      <path
        d="M0 8 Q10 2 20 8 T40 8 T60 8 T80 8 T100 8 T120 8 T140 8 T160 8 T180 8 T200 8 T220 8 T240 8 T260 8 T280 8 T300 8 T320 8 T340 8 T360 8 T380 8 T400 8 T420 8 T440 8 T460 8 T480 8 T500 8 T520 8 T540 8 T560 8 T580 8 T600 8"
        stroke="currentColor"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

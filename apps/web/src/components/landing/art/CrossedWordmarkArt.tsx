import { cn } from "../../../lib/cn";
import { CROSSED_WORDMARK_GLYPHS } from "../../../lib/landingArt";
import type { SvgProps } from "../../../types/ui";

export function CrossedWordmarkArt({ className, style, ...props }: SvgProps) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="currentColor"
      aria-hidden="true"
      textAnchor="middle"
      dominantBaseline="central"
      className={cn("font-pixel text-[20px] font-bold", className)}
      style={style}
      {...props}
    >
      {CROSSED_WORDMARK_GLYPHS.map(({ key, char, x, y, rotate }) => (
        <text
          key={key}
          x={x}
          y={y}
          transform={rotate ? `rotate(90 ${x} ${y})` : undefined}
        >
          {char}
        </text>
      ))}
    </svg>
  );
}

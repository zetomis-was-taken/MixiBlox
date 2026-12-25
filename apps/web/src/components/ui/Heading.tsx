import { cn } from "../../lib/cn";
import {
  HEADING_DEFAULT_LEADING,
  HEADING_LEVEL_SIZES,
  HEADING_TONE_CLASSES,
  HEADING_VARIANT_CLASSES,
} from "../../lib/uiStyles";
import type { HeadingProps } from "../../types/ui";

export function Heading({
  as = "h2",
  variant = "section",
  tone = "light",
  size = "default",
  index,
  meta,
  className,
  children,
  ...props
}: HeadingProps) {
  const Tag = as;
  const metaToneClass = tone === "dark" ? "text-vh-teal-bright" : "text-vh-ink-muted";
  const sizeClass =
    size === "hero"
      ? "text-6xl sm:text-8xl leading-[0.9]"
      : size === "lg"
        ? "text-4xl sm:text-5xl leading-none"
        : cn(variant === "hud" ? "text-xs" : HEADING_LEVEL_SIZES[as], HEADING_DEFAULT_LEADING[variant]);

  const headingElement = (
    <Tag
      className={cn(
        HEADING_VARIANT_CLASSES[variant],
        HEADING_TONE_CLASSES[tone],
        sizeClass,
        className,
      )}
      {...props}
    >
      {index && (
        <span
          className={cn(
            "mr-2 font-mono text-xs font-medium tracking-[0.08em] align-middle",
            metaToneClass,
          )}
        >
          {index}
        </span>
      )}
      {children}
    </Tag>
  );

  if (!meta) {
    return headingElement;
  }

  return (
    <div className="flex flex-col gap-1">
      {headingElement}
      <p className={cn("font-mono text-xs uppercase tracking-[0.08em] tabular-nums", metaToneClass)}>
        {meta}
      </p>
    </div>
  );
}

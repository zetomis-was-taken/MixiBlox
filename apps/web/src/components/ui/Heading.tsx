import { cn } from "../../lib/cn";
import {
  HEADING_DEFAULT_LEADING,
  HEADING_LEVEL_SIZES,
  HEADING_VARIANT_CLASSES,
} from "../../lib/uiStyles";
import type { HeadingProps } from "../../types/ui";

export function Heading({
  as = "h2",
  variant = "section",
  size = "default",
  meta,
  className,
  children,
  ...props
}: HeadingProps) {
  const Tag = as;
  const sizeClass =
    size === "hero"
      ? "text-6xl sm:text-8xl leading-[0.9]"
      : size === "lg"
        ? "text-4xl sm:text-5xl leading-none"
        : cn(
            variant === "hud" ? "text-xs" : HEADING_LEVEL_SIZES[as],
            HEADING_DEFAULT_LEADING[variant],
          );

  const headingElement = (
    <Tag
      className={cn(
        "text-vh-ink",
        HEADING_VARIANT_CLASSES[variant],
        sizeClass,
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );

  if (!meta) {
    return headingElement;
  }

  return (
    <div className="flex flex-col gap-1">
      {headingElement}
      <p className="font-mono text-xs tracking-[0.04em] tabular-nums text-vh-ink-muted">
        {meta}
      </p>
    </div>
  );
}

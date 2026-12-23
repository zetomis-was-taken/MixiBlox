import { cn } from "../../lib/cn";
import type {
  HeadingLevel,
  HeadingProps,
  HeadingTone,
  HeadingVariant,
} from "../../types/ui";

const VARIANT_CLASSES: Record<HeadingVariant, string> = {
  display: "font-display font-extrabold uppercase tracking-[-0.02em]",
  section: "font-display font-bold uppercase tracking-[-0.01em]",
  card: "font-sans font-bold tracking-tight",
  hud: "font-hud font-bold uppercase tracking-[0.12em]",
  editorial: "font-editorial font-medium",
};

const VARIANT_DEFAULT_LEADING: Record<HeadingVariant, string> = {
  display: "leading-[0.95]",
  section: "leading-none",
  card: "leading-snug",
  hud: "leading-tight",
  editorial: "leading-snug",
};

const LEVEL_SIZES: Record<HeadingLevel, string> = {
  h1: "text-4xl sm:text-5xl",
  h2: "text-2xl sm:text-3xl",
  h3: "text-xl",
  h4: "text-base",
};

const TONE_CLASSES: Record<HeadingTone, string | undefined> = {
  light: "text-vh-ink",
  dark: "text-vh-ink-inverse",
  inherit: undefined,
};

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
        : cn(variant === "hud" ? "text-xs" : LEVEL_SIZES[as], VARIANT_DEFAULT_LEADING[variant]);

  const headingElement = (
    <Tag
      className={cn(
        VARIANT_CLASSES[variant],
        TONE_CLASSES[tone],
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

import { cn } from "../../lib/cn";
import type { HeadingLevel, HeadingProps, HeadingVariant } from "../../types/ui";

const VARIANT_CLASSES: Record<HeadingVariant, string> = {
  display: "font-display font-extrabold uppercase tracking-[-0.02em] leading-[0.95] text-vh-ink",
  section: "font-display font-bold uppercase tracking-[-0.01em] leading-none text-vh-ink",
  card: "font-sans font-bold tracking-tight leading-snug text-vh-ink",
  hud: "font-hud font-bold uppercase tracking-[0.12em] leading-tight text-xs text-vh-ink",
  editorial: "font-editorial font-medium leading-snug text-vh-ink",
};

const LEVEL_SIZES: Record<HeadingLevel, string> = {
  h1: "text-4xl sm:text-5xl",
  h2: "text-2xl sm:text-3xl",
  h3: "text-xl",
  h4: "text-base",
};

export function Heading({
  as = "h2",
  variant = "section",
  index,
  meta,
  className,
  children,
  ...props
}: HeadingProps) {
  const Tag = as;
  const headingElement = (
    <Tag
      className={cn(
        VARIANT_CLASSES[variant],
        variant !== "hud" && LEVEL_SIZES[as],
        className,
      )}
      {...props}
    >
      {index && (
        <span className="mr-2 font-mono text-xs font-medium tracking-[0.08em] text-vh-ink-muted align-middle">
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
      <p className="font-mono text-xs uppercase tracking-[0.08em] text-vh-ink-muted tabular-nums">
        {meta}
      </p>
    </div>
  );
}

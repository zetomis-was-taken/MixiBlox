import "@fontsource/dela-gothic-one/400.css";
import "@fontsource/noto-sans-arabic/700.css";
import "@fontsource/noto-sans-devanagari/700.css";
import "@fontsource/noto-sans-kr/700.css";
import "@fontsource/noto-sans-sc/700.css";
import "@fontsource/noto-sans-thai/700.css";
import "@fontsource/playfair-display/700-italic.css";
import "@fontsource/syne/700.css";
import "@fontsource/syne/800.css";
import "@fontsource/unbounded/700.css";
import { FUN_WALL_TILES } from "../../lib/landingData";
import { cn } from "../../lib/cn";

export function WhySection() {
  return (
    <section
      aria-label="Why MixiBlox — Fun in many languages"
      className="h-full w-full overflow-y-auto bg-vh-ink-surface"
    >
      <h1 className="sr-only">Why MixiBlox — Fun</h1>
      <div className="flex w-full flex-wrap items-stretch gap-1.5 bg-vh-ink-surface p-1.5">
        {FUN_WALL_TILES.map((tile) => (
          <span
            key={tile.lang}
            lang={tile.lang}
            className={cn(
              "inline-flex flex-auto items-center justify-center leading-none select-none",
              tile.fontClass,
              tile.sizeClass,
              tile.toneClass,
            )}
          >
            {tile.text}
          </span>
        ))}
      </div>
    </section>
  );
}

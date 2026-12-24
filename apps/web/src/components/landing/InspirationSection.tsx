import { PIXEL_EYES_ROW_STYLE } from "../../lib/landingArt";
import { INSPIRATION_ITEMS } from "../../lib/landingData";
import { cn } from "../../lib/cn";
import { Badge, Heading } from "../ui";

export function InspirationSection() {
  return (
    <section
      aria-label="Inspiration"
      className="flex h-full w-full flex-col justify-center overflow-x-hidden overflow-y-auto bg-vh-canvas p-8 sm:p-14 text-vh-ink"
    >
      <div className="flex flex-col gap-8">
        <div className="-mr-8 sm:-mr-14 flex items-center gap-6 overflow-hidden">
          <h1 className="shrink-0 font-pixel text-4xl sm:text-6xl font-bold tracking-tight leading-none text-vh-ink">
            LOOK
          </h1>
          <div
            aria-hidden="true"
            className="h-9 flex-1 bg-vh-amber"
            style={PIXEL_EYES_ROW_STYLE}
          />
        </div>

        <div className="grid max-w-4xl grid-cols-1 gap-6 md:grid-cols-2">
          {INSPIRATION_ITEMS.map((item) => {
            const isAmber = item.accent === "amber";
            return (
              <article
                key={item.title}
                className={cn(
                  "flex flex-col gap-4 p-6 sm:p-8",
                  isAmber
                    ? "bg-vh-surface border-2 border-vh-border-strong text-vh-ink"
                    : "bg-vh-teal text-vh-ink-inverse",
                )}
              >
                <Badge variant={isAmber ? "amber" : "ink"} className="w-fit">
                  {item.tag}
                </Badge>

                <Heading as="h2" variant="display" tone="inherit" size="lg">
                  {item.title}
                </Heading>

                <p className="font-sans text-sm sm:text-base leading-relaxed">
                  {item.summary}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

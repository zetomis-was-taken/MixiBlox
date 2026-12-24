import { Heading } from "../ui";

export function WhatSection() {
  return (
    <section
      aria-label="What is MixiBlox"
      className="flex h-full w-full flex-col justify-center overflow-y-auto bg-vh-canvas p-8 sm:p-14 text-vh-ink"
    >
      <div className="flex max-w-3xl flex-col gap-8">
        <Heading as="h1" variant="display" tone="light" size="hero">
          WHAT?
        </Heading>

        <div className="bg-vh-surface border-2 border-vh-border-strong p-6 sm:p-8 text-vh-ink">
          <p className="font-sans text-lg sm:text-xl font-medium leading-relaxed">
            MixiBlox is an interactive sandbox and challenge platform for learning{" "}
            <strong className="font-bold underline decoration-vh-teal decoration-2 underline-offset-4">
              fragment shader
            </strong>{" "}
            thinking through{" "}
            <strong className="font-bold underline decoration-vh-ink decoration-2 underline-offset-4">
              64×64 pixel art
            </strong>{" "}
            written in Lua.
          </p>
        </div>

        <p className="font-sans text-base sm:text-lg leading-relaxed text-vh-ink-secondary">
          Write a single function{" "}
          <code className="bg-vh-ink-surface px-2 py-0.5 font-mono text-sm font-bold text-vh-ink-inverse">
            main(x, y, t)
          </code>{" "}
          evaluated for every pixel on the grid. Paint static frames or 24 FPS
          animations with the 16-color Sweetie 16 palette, preview live in the
          browser via Lua WASM, and chase cleaner solutions on every challenge.
        </p>
      </div>
    </section>
  );
}

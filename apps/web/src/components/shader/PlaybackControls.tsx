import { Button as BaseButton } from "@base-ui/react/button";
import { Slider } from "@base-ui/react/slider";
import { cn } from "../../lib/cn";
import { formatFrameTime } from "../../lib/luaWorkerProtocol";
import type { PlaybackControlsProps } from "../../types/shader";
import { Button } from "../ui";

export function PlaybackControls({
  isPlaying,
  t,
  fps,
  lastFrameMs,
  isAnimated = true,
  maxTime = 10,
  onTogglePlay,
  onReset,
  onSeek,
  className,
}: PlaybackControlsProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-none border border-vh-border bg-vh-surface px-3 py-2",
        className,
      )}
    >
      {isAnimated && (
        <div className="flex items-center gap-2">
          <BaseButton
            type="button"
            onClick={onTogglePlay}
            className={cn(
              "inline-flex h-9 w-[82px] shrink-0 items-center justify-center rounded-none border-2 border-vh-border-strong font-hud text-[11px] font-bold uppercase tracking-[0.1em] transition-colors duration-100 ease-vh cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-teal",
              isPlaying
                ? "bg-vh-amber text-vh-on-amber hover:bg-vh-ink-surface hover:text-vh-amber"
                : "bg-vh-teal text-vh-ink-inverse hover:bg-vh-teal-deep",
            )}
          >
            {isPlaying ? "PAUSE" : "PLAY"}
          </BaseButton>
          <Button
            size="sm"
            variant="secondary"
            onClick={onReset}
            className="shrink-0"
          >
            RESET
          </Button>
          <Slider.Root
            min={0}
            max={maxTime}
            step={0.04}
            value={Math.min(maxTime, Math.max(0, t))}
            onValueChange={(value) => onSeek(value)}
            className="flex min-w-0 flex-1 items-center"
          >
            <Slider.Control className="flex w-full cursor-pointer touch-none items-center py-2 select-none">
              <Slider.Track className="relative box-content h-1 w-full rounded-none border border-vh-border-strong bg-vh-canvas">
                <Slider.Indicator className="rounded-none bg-vh-teal" />
                <Slider.Thumb
                  aria-label="Shader time"
                  className="h-3.5 w-2.5 rounded-none border-2 border-vh-border-strong bg-vh-teal has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-vh-teal"
                />
              </Slider.Track>
            </Slider.Control>
          </Slider.Root>
        </div>
      )}

      <div
        className={cn(
          "flex items-center justify-between gap-3 font-mono text-[11px] tabular-nums text-vh-ink-secondary whitespace-nowrap",
          isAnimated && "border-t border-vh-border pt-1.5",
        )}
      >
        <span className="min-w-16">t={formatFrameTime(t)}</span>
        <div className="flex items-center gap-3">
          {isAnimated && (
            <span className="min-w-12 text-right">{Math.round(fps)} FPS</span>
          )}
          <span className="min-w-14 text-right">
            {lastFrameMs === null ? "— ms" : `${lastFrameMs.toFixed(1)} ms`}
          </span>
        </div>
      </div>
    </div>
  );
}

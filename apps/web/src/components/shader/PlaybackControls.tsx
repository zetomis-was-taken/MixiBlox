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
  step = 0.04,
  embedded = false,
  onTogglePlay,
  onReset,
  onSeek,
  className,
}: PlaybackControlsProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2 rounded-none bg-vh-surface px-3 py-2.5",
        embedded
          ? "border-t border-vh-border"
          : "border border-vh-border",
        className,
      )}
    >
      {isAnimated && (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={isPlaying ? "accent" : "primary"}
            onClick={onTogglePlay}
            className="w-[76px] shrink-0"
          >
            {isPlaying ? "Pause" : "Play"}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={onReset}
            className="shrink-0"
          >
            Reset
          </Button>
          <Slider.Root
            min={0}
            max={maxTime}
            step={step}
            value={Math.min(maxTime, Math.max(0, t))}
            onValueChange={(value) => onSeek(value)}
            className="flex min-w-0 flex-1 items-center"
          >
            <Slider.Control className="flex w-full cursor-pointer touch-none items-center py-2 select-none">
              <Slider.Track className="relative box-content h-1 w-full rounded-none border border-vh-border bg-vh-canvas">
                <Slider.Indicator className="rounded-none bg-vh-teal" />
                <Slider.Thumb
                  aria-label="Shader time"
                  className="h-3.5 w-2.5 rounded-none border border-vh-border-strong bg-vh-teal has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-vh-teal"
                />
              </Slider.Track>
            </Slider.Control>
          </Slider.Root>
        </div>
      )}

      <div
        className={cn(
          "flex items-center justify-between gap-3 font-mono text-[11px] tabular-nums text-vh-ink-muted whitespace-nowrap",
          isAnimated && "border-t border-vh-border pt-2",
        )}
      >
        <span className="min-w-16 text-vh-ink-secondary">
          t={formatFrameTime(t)}
        </span>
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

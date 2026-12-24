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
        "flex flex-wrap items-center gap-3 rounded-none border border-vh-border bg-vh-surface px-3 py-2",
        className,
      )}
    >
      {isAnimated && (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant={isPlaying ? "accent" : "primary"}
            onClick={onTogglePlay}
          >
            {isPlaying ? "PAUSE" : "PLAY"}
          </Button>
          <Button size="sm" variant="secondary" onClick={onReset}>
            RESET
          </Button>
        </div>
      )}

      {isAnimated && (
        <input
          type="range"
          min={0}
          max={maxTime}
          step={0.04}
          value={Math.min(maxTime, Math.max(0, t))}
          onChange={(event) => onSeek(Number(event.target.value))}
          aria-label="Shader time"
          className="h-1.5 min-w-28 flex-1 cursor-pointer accent-vh-teal"
        />
      )}

      <div className="ml-auto flex items-center gap-3 font-mono text-[11px] tabular-nums text-vh-ink-secondary">
        <span>t={formatFrameTime(t)}</span>
        {isAnimated && <span>{Math.round(fps)} FPS</span>}
        <span>{lastFrameMs === null ? "— ms" : `${lastFrameMs.toFixed(1)} ms`}</span>
      </div>
    </div>
  );
}

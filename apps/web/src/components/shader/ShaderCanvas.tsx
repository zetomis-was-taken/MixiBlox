import { Fragment, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { GRID_HEIGHT, GRID_WIDTH } from "@mixiblox/lua-runtime";
import { cn } from "../../lib/cn";
import {
  buildPixelHoverInfo,
  getCanvasHoverPosition,
  getPixelHighlightStyle,
  getTooltipPositionStyle,
} from "../../lib/pixelInspector";
import { RULER_TICKS, exportFramePng } from "../../lib/shaderPreview";
import type { CanvasHoverPosition, ShaderCanvasProps } from "../../types/shader";
import { Button } from "../ui";

export function ShaderCanvas({
  frame,
  mode = "static",
  gridSize = null,
  showRulers = false,
  label,
  bare = false,
  showDownload = false,
  downloadFilename = "mixiblox-shader.png",
  emptyLabel = "No frame",
  inspectFrame,
  compareFrame,
  className,
}: ShaderCanvasProps) {
  const isInteractable = mode === "interactable";
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageDataRef = useRef<ImageData | null>(null);
  const [hoverPos, setHoverPos] = useState<CanvasHoverPosition | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    if (!frame) {
      ctx.clearRect(0, 0, GRID_WIDTH, GRID_HEIGHT);
      return;
    }

    if (!imageDataRef.current) {
      imageDataRef.current = ctx.createImageData(GRID_WIDTH, GRID_HEIGHT);
    }

    imageDataRef.current.data.set(frame.rgba);
    ctx.putImageData(imageDataRef.current, 0, 0);
  }, [frame]);

  const sourceFrame = frame ? (inspectFrame ?? frame) : null;

  const gridLines = useMemo(() => {
    if (!isInteractable || !gridSize || gridSize <= 0) return [];
    const positions: number[] = [];
    for (let i = gridSize; i < GRID_WIDTH; i += gridSize) {
      positions.push(i);
    }
    return positions;
  }, [isInteractable, gridSize]);

  const hoverInfo = useMemo(() => {
    if (!isInteractable || !hoverPos || !sourceFrame) return null;
    return buildPixelHoverInfo(hoverPos, sourceFrame, compareFrame);
  }, [isInteractable, hoverPos, sourceFrame, compareFrame]);

  const handleMouseMove = (event: MouseEvent<HTMLCanvasElement>) => {
    if (!isInteractable || !sourceFrame) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setHoverPos(getCanvasHoverPosition(event.clientX, event.clientY, rect));
  };

  const handleMouseLeave = () => {
    if (hoverPos !== null) {
      setHoverPos(null);
    }
  };

  const handleDownload = () => {
    if (!frame) return;
    exportFramePng(frame, downloadFilename);
  };

  const viewport = (
    <div
      className={cn(
        "relative w-full bg-vh-surface",
        bare && className,
      )}
    >
      <canvas
        ref={canvasRef}
        width={GRID_WIDTH}
        height={GRID_HEIGHT}
        onMouseMove={isInteractable ? handleMouseMove : undefined}
        onMouseLeave={isInteractable ? handleMouseLeave : undefined}
        className={cn(
          "block w-full aspect-square",
          isInteractable && sourceFrame && "cursor-crosshair",
        )}
        style={{ imageRendering: "pixelated" }}
      />
      {gridLines.map((pos) => (
        <Fragment key={pos}>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-[5] w-px"
            style={{
              left: `${(pos / GRID_WIDTH) * 100}%`,
              backgroundColor: "var(--vh-teal-bright)",
              opacity: 0.65,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 z-[5] h-px"
            style={{
              top: `${(pos / GRID_HEIGHT) * 100}%`,
              backgroundColor: "var(--vh-teal-bright)",
              opacity: 0.65,
            }}
          />
        </Fragment>
      ))}
      {hoverInfo && (
        <>
          <div
            aria-hidden="true"
            style={getPixelHighlightStyle(hoverInfo)}
            className="pointer-events-none absolute z-10 rounded-none"
          />
          <div
            role="tooltip"
            style={getTooltipPositionStyle(hoverInfo)}
            className="pointer-events-none absolute z-20 flex flex-col gap-1 whitespace-nowrap rounded-none border border-vh-ink-surface-border bg-vh-ink-surface px-2 py-1.5 font-mono text-[11px] leading-tight tabular-nums text-vh-ink-inverse"
          >
            <span className="text-vh-teal-bright">
              x:{hoverInfo.x} y:{hoverInfo.y}
            </span>
            {hoverInfo.isMismatch && hoverInfo.compareColor ? (
              <div className="flex flex-col gap-0.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-vh-amber">OUT</span>
                  <span
                    className="inline-block h-2.5 w-2.5 shrink-0 border border-vh-ink-surface-border"
                    style={{ backgroundColor: hoverInfo.color.hex }}
                  />
                  <span>
                    {hoverInfo.color.name} ({hoverInfo.color.index})
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-vh-teal-bright">REF</span>
                  <span
                    className="inline-block h-2.5 w-2.5 shrink-0 border border-vh-ink-surface-border"
                    style={{ backgroundColor: hoverInfo.compareColor.hex }}
                  />
                  <span>
                    {hoverInfo.compareColor.name} ({hoverInfo.compareColor.index})
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-1.5">
                <span
                  className="inline-block h-2.5 w-2.5 shrink-0 border border-vh-ink-surface-border"
                  style={{ backgroundColor: hoverInfo.color.hex }}
                />
                <span>
                  {hoverInfo.color.name} ({hoverInfo.color.index})
                </span>
              </div>
            )}
          </div>
        </>
      )}
      {!frame && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span className="font-hud text-xs font-semibold uppercase tracking-[0.08em] text-vh-ink-muted">
            {emptyLabel}
          </span>
        </div>
      )}
    </div>
  );

  const canvasContent = showRulers ? (
    <div
      className={cn(
        "grid w-full grid-cols-[24px_1fr] grid-rows-[16px_1fr]",
        !bare && "pt-2 pr-3 pb-2 pl-1",
      )}
    >
      <div aria-hidden="true" />
      <div
        aria-hidden="true"
        className="relative h-4 select-none font-mono text-[10px] leading-none tabular-nums text-vh-ink-muted"
      >
        {RULER_TICKS.map((tick) => {
          const isStart = tick === 0;
          const isEnd = tick === GRID_WIDTH - 1;
          return (
            <span
              key={tick}
              className={cn(
                "absolute bottom-1",
                isStart && "left-0",
                isEnd && "right-0",
                !isStart && !isEnd && "-translate-x-1/2",
              )}
              style={
                isStart || isEnd
                  ? undefined
                  : { left: `${((tick + 0.5) / GRID_WIDTH) * 100}%` }
              }
            >
              {tick}
            </span>
          );
        })}
      </div>
      <div
        aria-hidden="true"
        className="relative w-6 select-none font-mono text-[10px] leading-none tabular-nums text-vh-ink-muted"
      >
        {RULER_TICKS.map((tick) => {
          const isStart = tick === 0;
          const isEnd = tick === GRID_HEIGHT - 1;
          return (
            <span
              key={tick}
              className={cn(
                "absolute right-1.5",
                isStart && "top-0",
                isEnd && "bottom-0",
                !isStart && !isEnd && "-translate-y-1/2",
              )}
              style={
                isStart || isEnd
                  ? undefined
                  : { top: `${((tick + 0.5) / GRID_HEIGHT) * 100}%` }
              }
            >
              {tick}
            </span>
          );
        })}
      </div>
      {viewport}
    </div>
  ) : (
    viewport
  );

  if (bare) {
    return canvasContent;
  }

  return (
    <div
      className={cn(
        "flex w-full flex-col rounded-none border border-vh-border bg-vh-canvas",
        className,
      )}
    >
      {(label || showDownload) && (
        <div className="flex items-center justify-between gap-2 border-b border-vh-border bg-vh-surface px-3 py-2">
          <span className="truncate font-hud text-xs font-bold uppercase tracking-[0.08em] text-vh-ink-secondary">
            {label ?? "Preview"}
          </span>
          {showDownload && (
            <Button
              size="sm"
              variant="ghost"
              disabled={!frame}
              onClick={handleDownload}
              className="min-h-7 px-2 text-[11px]"
            >
              PNG
            </Button>
          )}
        </div>
      )}
      {canvasContent}
    </div>
  );
}

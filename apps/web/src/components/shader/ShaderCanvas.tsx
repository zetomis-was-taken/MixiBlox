import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";
import { GRID_HEIGHT, GRID_WIDTH } from "@mixiblox/lua-runtime";
import { cn } from "../../lib/cn";
import {
  buildPixelHoverInfo,
  getCanvasHoverPosition,
  getPixelHighlightStyle,
  getTooltipPositionStyle,
} from "../../lib/pixelInspector";
import { exportFramePng } from "../../lib/shaderPreview";
import type { CanvasHoverPosition, ShaderCanvasProps } from "../../types/shader";
import { Button } from "../ui";

export function ShaderCanvas({
  frame,
  label,
  bare = false,
  showDownload = false,
  downloadFilename = "mixiblox-shader.png",
  emptyLabel = "No frame",
  inspectPixel = false,
  inspectFrame,
  compareFrame,
  className,
}: ShaderCanvasProps) {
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

  const hoverInfo = useMemo(() => {
    if (!inspectPixel || !hoverPos || !sourceFrame) return null;
    return buildPixelHoverInfo(hoverPos, sourceFrame, compareFrame);
  }, [inspectPixel, hoverPos, sourceFrame, compareFrame]);

  const handleMouseMove = (event: MouseEvent<HTMLCanvasElement>) => {
    if (!inspectPixel || !sourceFrame) return;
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
        onMouseMove={inspectPixel ? handleMouseMove : undefined}
        onMouseLeave={inspectPixel ? handleMouseLeave : undefined}
        className={cn(
          "block w-full aspect-square",
          inspectPixel && sourceFrame && "cursor-crosshair",
        )}
        style={{ imageRendering: "pixelated" }}
      />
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

  if (bare) {
    return viewport;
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
      {viewport}
    </div>
  );
}

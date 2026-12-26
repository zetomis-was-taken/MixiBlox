import { useEffect, useRef } from "react";
import { GRID_HEIGHT, GRID_WIDTH } from "@mixiblox/lua-runtime";
import { cn } from "../../lib/cn";
import { exportFramePng } from "../../lib/shaderPreview";
import type { ShaderCanvasProps } from "../../types/shader";
import { Button } from "../ui";

export function ShaderCanvas({
  frame,
  label,
  bare = false,
  showDownload = false,
  downloadFilename = "mixiblox-shader.png",
  emptyLabel = "No frame",
  className,
}: ShaderCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageDataRef = useRef<ImageData | null>(null);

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
        className="block w-full aspect-square"
        style={{ imageRendering: "pixelated" }}
      />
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

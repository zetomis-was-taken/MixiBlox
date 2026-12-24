import { useEffect, useRef } from "react";
import { GRID_HEIGHT, GRID_WIDTH } from "@mixiblox/lua-runtime";
import { cn } from "../../lib/cn";
import type { ShaderCanvasProps } from "../../types/shader";

export function ShaderCanvas({
  frame,
  label,
  scale = 4,
  showDownload = false,
  downloadFilename = "mixiblox-shader.png",
  emptyLabel = "NO FRAME",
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

    if (
      !imageDataRef.current ||
      imageDataRef.current.width !== GRID_WIDTH ||
      imageDataRef.current.height !== GRID_HEIGHT
    ) {
      imageDataRef.current = ctx.createImageData(GRID_WIDTH, GRID_HEIGHT);
    }

    imageDataRef.current.data.set(frame.rgba);
    ctx.putImageData(imageDataRef.current, 0, 0);
  }, [frame]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas || !frame) return;
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/png");
    link.download = downloadFilename;
    link.click();
  };

  const displayWidth = GRID_WIDTH * scale;
  const displayHeight = GRID_HEIGHT * scale;

  return (
    <div
      className={cn(
        "inline-flex flex-col rounded-none border-2 border-vh-border-strong bg-vh-ink-surface",
        className,
      )}
    >
      {(label || showDownload) && (
        <div className="flex h-9 items-center justify-between gap-2 border-b border-vh-ink-secondary px-3">
          <span className="font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-vh-teal-bright">
            {label ?? "64×64"}
          </span>
          {showDownload && (
            <button
              type="button"
              disabled={!frame}
              onClick={handleDownload}
              className="inline-flex h-6 items-center justify-center rounded-none px-2 font-hud text-[10px] font-bold uppercase tracking-[0.1em] text-vh-ink-inverse transition-colors duration-100 ease-vh hover:bg-vh-ink-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-vh-amber disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              PNG
            </button>
          )}
        </div>
      )}
      <div
        className="relative flex items-center justify-center bg-vh-ink-surface"
        style={{ width: displayWidth, height: displayHeight }}
      >
        <canvas
          ref={canvasRef}
          width={GRID_WIDTH}
          height={GRID_HEIGHT}
          className="block max-h-full max-w-full"
          style={{
            width: displayWidth,
            height: displayHeight,
            imageRendering: "pixelated",
          }}
        />
        {!frame && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="font-hud text-xs font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
              {emptyLabel}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

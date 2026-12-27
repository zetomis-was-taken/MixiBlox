import {
  GRID_HEIGHT,
  GRID_WIDTH,
  PALETTE_RGB,
  PIXEL_COUNT,
  RGBA_BUFFER_SIZE,
  type FrameBuffer,
} from "@mixiblox/lua-runtime";
import type { SegmentedFilterOption } from "../types/ui";
import type { ShaderGridOption } from "../types/shader";
import type { PreviewViewMode } from "../types/workspace";

export const PREVIEW_FPS = 24;

export const RULER_TICKS = [0, 8, 16, 24, 31] as const;

export const SHADER_GRID_OPTIONS: readonly SegmentedFilterOption<ShaderGridOption>[] =
  [
    { value: "off", label: "OFF" },
    { value: "16", label: "16×16" },
    { value: "8", label: "8×8" },
    { value: "4", label: "4×4" },
    { value: "2", label: "2×2" },
    { value: "1", label: "1×1" },
  ];

export const PREVIEW_VIEW_OPTIONS: readonly SegmentedFilterOption<PreviewViewMode>[] =
  [
    { value: "output", label: "Output" },
    { value: "reference", label: "Reference" },
    { value: "diff", label: "Diff" },
  ];

const artworkCache = new Map<string, string>();

function rgbaToDataUrl(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
): string | null {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const imageData = new ImageData(new Uint8ClampedArray(rgba), width, height);
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL("image/png");
}

export function decodePreviewFrame(encoded: string): FrameBuffer {
  const binary = atob(encoded);
  const indices = new Uint8Array(PIXEL_COUNT);
  const rgba = new Uint8ClampedArray(RGBA_BUFFER_SIZE);

  for (let i = 0; i < binary.length && i * 2 + 1 < PIXEL_COUNT; i++) {
    const byte = binary.charCodeAt(i);
    const p0 = (byte >> 4) & 0x0f;
    const p1 = byte & 0x0f;

    const idx0 = i * 2;
    const idx1 = idx0 + 1;
    indices[idx0] = p0;
    indices[idx1] = p1;

    const rgb0 = PALETTE_RGB[p0] ?? PALETTE_RGB[0];
    const off0 = idx0 * 4;
    rgba[off0] = rgb0[0];
    rgba[off0 + 1] = rgb0[1];
    rgba[off0 + 2] = rgb0[2];
    rgba[off0 + 3] = 255;

    const rgb1 = PALETTE_RGB[p1] ?? PALETTE_RGB[0];
    const off1 = idx1 * 4;
    rgba[off1] = rgb1[0];
    rgba[off1 + 1] = rgb1[1];
    rgba[off1 + 2] = rgb1[2];
    rgba[off1 + 3] = 255;
  }

  return { indices, rgba, width: GRID_WIDTH, height: GRID_HEIGHT };
}

export function exportFramePng(frame: FrameBuffer, filename: string): void {
  const url = rgbaToDataUrl(frame.rgba, frame.width, frame.height);
  if (!url) return;
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
}

export function getPreviewFrameDataUrl(encoded: string): string | null {
  const cached = artworkCache.get(encoded);
  if (cached) return cached;

  const frame = decodePreviewFrame(encoded);
  const url = rgbaToDataUrl(frame.rgba, frame.width, frame.height);
  if (!url) return null;

  artworkCache.set(encoded, url);
  return url;
}

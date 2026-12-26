import { MixiLuaFactory, type FrameBuffer } from "@mixiblox/lua-runtime";
import wasmUri from "../../../../packages/lua-runtime/node_modules/wasmoon/dist/glue.wasm?url";
import type { SegmentedFilterOption } from "../types/ui";
import type { PreviewViewMode } from "../types/workspace";
import { fetchChallengeDetail } from "./challengeMeta";

export const PREVIEW_VIEW_OPTIONS: readonly SegmentedFilterOption<PreviewViewMode>[] =
  [
    { value: "output", label: "Output" },
    { value: "reference", label: "Reference" },
    { value: "diff", label: "Diff" },
  ];

const PREVIEW_ANIMATED_TIMESTAMP = 0.8;
const artworkCache = new Map<string, string>();
const inFlightListeners = new Map<string, Set<(slug: string, url: string) => void>>();
let sharedFactory: MixiLuaFactory | null = null;
let renderQueue: Promise<void> = Promise.resolve();

function getFactory(): MixiLuaFactory {
  if (!sharedFactory) {
    sharedFactory = new MixiLuaFactory(wasmUri);
  }
  return sharedFactory;
}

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

export function exportFramePng(frame: FrameBuffer, filename: string): void {
  const url = rgbaToDataUrl(frame.rgba, frame.width, frame.height);
  if (!url) return;
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
}

export function getCachedShaderArtwork(slug: string): string | undefined {
  return artworkCache.get(slug);
}

export function queueShaderArtwork(
  slug: string,
  isAnimated: boolean,
  onReady: (slug: string, url: string) => void,
): void {
  if (artworkCache.has(slug)) {
    return;
  }

  const existing = inFlightListeners.get(slug);
  if (existing) {
    existing.add(onReady);
    return;
  }

  const listeners = new Set([onReady]);
  inFlightListeners.set(slug, listeners);

  renderQueue = renderQueue.then(async () => {
    const cached = artworkCache.get(slug);
    if (cached) {
      inFlightListeners.delete(slug);
      for (const listener of listeners) {
        listener(slug, cached);
      }
      return;
    }

    let engine = null;
    try {
      const detail = await fetchChallengeDetail(slug);

      engine = await getFactory().createEngine({ mode: "preview" });
      const initResult = await engine.load(detail.referenceLua);
      if (!initResult.ok) return;

      const t = isAnimated ? PREVIEW_ANIMATED_TIMESTAMP : 0;
      const frameResult = await engine.renderFrame(t);
      if (!frameResult.ok) return;

      const url = rgbaToDataUrl(
        frameResult.frame.rgba,
        frameResult.frame.width,
        frameResult.frame.height,
      );
      if (!url) return;

      artworkCache.set(slug, url);
      for (const listener of listeners) {
        listener(slug, url);
      }
    } catch {
      // Fallback cover remains visible if preview rendering is unavailable.
    } finally {
      inFlightListeners.delete(slug);
      engine?.dispose();
    }
  });
}

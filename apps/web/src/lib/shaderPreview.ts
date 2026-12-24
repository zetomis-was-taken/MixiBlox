import { MixiLuaFactory } from "@mixiblox/lua-runtime";
import { ChallengeDetailSchema } from "@mixiblox/shared";
import { api } from "./api";

const PREVIEW_ANIMATED_TIMESTAMP = 0.8;
const artworkCache = new Map<string, string>();
let sharedFactory: MixiLuaFactory | null = null;
let renderQueue: Promise<void> = Promise.resolve();

function getFactory(): MixiLuaFactory {
  if (!sharedFactory) {
    sharedFactory = new MixiLuaFactory();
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

  renderQueue = renderQueue.then(async () => {
    if (artworkCache.has(slug)) {
      return;
    }

    let engine = null;
    try {
      const detail = await api.get(`/api/challenges/${encodeURIComponent(slug)}`, {
        schema: ChallengeDetailSchema,
      });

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
      onReady(slug, url);
    } catch {
      // Fallback cover remains visible if preview rendering is unavailable.
    } finally {
      engine?.dispose();
    }
  });
}

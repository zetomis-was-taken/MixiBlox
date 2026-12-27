import type { FrameBuffer } from "@mixiblox/lua-runtime";
import type { ChallengeSummary } from "@mixiblox/shared";
import { useMemo } from "react";
import { decodePreviewFrame } from "../lib/shaderPreview";

export function useChallengeArtwork(
  challenges: readonly ChallengeSummary[],
): Record<string, FrameBuffer> {
  return useMemo(() => {
    const map: Record<string, FrameBuffer> = {};
    for (const ch of challenges) {
      const firstFrame = ch.previewFrames[0];
      if (!firstFrame) continue;
      try {
        map[ch.slug] = decodePreviewFrame(firstFrame);
      } catch {
        // Fallback cover remains visible if preview decoding fails.
      }
    }
    return map;
  }, [challenges]);
}

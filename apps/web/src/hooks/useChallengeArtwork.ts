import type { ChallengeSummary } from "@mixiblox/shared";
import { useMemo } from "react";
import { getPreviewFrameDataUrl } from "../lib/shaderPreview";

export function useChallengeArtwork(
  challenges: readonly ChallengeSummary[],
): Record<string, string> {
  return useMemo(() => {
    const map: Record<string, string> = {};
    for (const ch of challenges) {
      const firstFrame = ch.previewFrames[0];
      if (!firstFrame) continue;
      try {
        const url = getPreviewFrameDataUrl(firstFrame);
        if (url) map[ch.slug] = url;
      } catch {
        // Fallback cover remains visible if preview decoding fails.
      }
    }
    return map;
  }, [challenges]);
}

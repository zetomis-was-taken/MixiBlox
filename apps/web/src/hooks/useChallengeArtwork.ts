import type { ChallengeSummary } from "@mixiblox/shared";
import { useEffect, useState } from "react";
import {
  getCachedShaderArtwork,
  queueShaderArtwork,
} from "../lib/shaderPreview";

export function useChallengeArtwork(
  challenges: readonly ChallengeSummary[],
): Record<string, string> {
  const [artworkMap, setArtworkMap] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const ch of challenges) {
      const cached = getCachedShaderArtwork(ch.slug);
      if (cached) initial[ch.slug] = cached;
    }
    return initial;
  });

  useEffect(() => {
    let active = true;
    const cachedUpdates: Record<string, string> = {};
    let hasCachedUpdates = false;

    for (const ch of challenges) {
      const cached = getCachedShaderArtwork(ch.slug);
      if (cached) {
        cachedUpdates[ch.slug] = cached;
        hasCachedUpdates = true;
        continue;
      }

      queueShaderArtwork(ch.slug, ch.isAnimated, (slug, url) => {
        if (!active) return;
        setArtworkMap((prev) =>
          prev[slug] === url ? prev : { ...prev, [slug]: url },
        );
      });
    }

    if (hasCachedUpdates) {
      setArtworkMap((prev) => {
        let changed = false;
        for (const slug in cachedUpdates) {
          if (prev[slug] !== cachedUpdates[slug]) {
            changed = true;
            break;
          }
        }
        return changed ? { ...prev, ...cachedUpdates } : prev;
      });
    }

    return () => {
      active = false;
    };
  }, [challenges]);

  return artworkMap;
}

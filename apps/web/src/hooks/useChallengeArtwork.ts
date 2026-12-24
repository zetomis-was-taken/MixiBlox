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

    for (const ch of challenges) {
      const cached = getCachedShaderArtwork(ch.slug);
      if (cached) {
        setArtworkMap((prev) =>
          prev[ch.slug] === cached ? prev : { ...prev, [ch.slug]: cached },
        );
        continue;
      }

      queueShaderArtwork(ch.slug, ch.isAnimated, (slug, url) => {
        if (!active) return;
        setArtworkMap((prev) =>
          prev[slug] === url ? prev : { ...prev, [slug]: url },
        );
      });
    }

    return () => {
      active = false;
    };
  }, [challenges]);

  return artworkMap;
}

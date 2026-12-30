export const CACHE_KEY_PREFIX = "mixiblox:v1";

export type CacheKeyPart = string | number | boolean | null | undefined;
export type CacheKeyParams = Record<string, CacheKeyPart>;

function normalizePart(part: CacheKeyPart): string | null {
  if (part === null || part === undefined) {
    return null;
  }
  const value = typeof part === "string" ? part.trim() : String(part);
  return value.length > 0 ? value : null;
}

export function buildCacheKey(
  parts: readonly CacheKeyPart[],
  params?: CacheKeyParams,
): string {
  const normalizedParts = parts
    .map(normalizePart)
    .filter((part): part is string => part !== null)
    .map(encodeURIComponent);

  const baseKey = [CACHE_KEY_PREFIX, ...normalizedParts].join(":");

  if (!params) {
    return baseKey;
  }

  const query = Object.keys(params)
    .sort()
    .map((key) => {
      const value = normalizePart(params[key]);
      return value === null
        ? null
        : `${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
    })
    .filter((entry): entry is string => entry !== null)
    .join("&");

  return query.length > 0 ? `${baseKey}:${query}` : baseKey;
}

import { getRedis, getRedisLogger, sanitizeRedisError } from "./client.js";

export interface WithCacheOptions<T> {
  key: string;
  ttlSeconds: number;
  fetcher: () => Promise<T>;
}

export async function getCache<T>(key: string): Promise<T | null> {
  const normalizedKey = key.trim();
  if (!normalizedKey) {
    return null;
  }

  const redis = getRedis();
  if (!redis) {
    return null;
  }

  try {
    const raw = await redis.get<string>(normalizedKey);
    return raw === null ? null : (JSON.parse(raw) as T);
  } catch (err) {
    getRedisLogger().warn(
      { err: sanitizeRedisError(err), key: normalizedKey },
      "Redis GET failed",
    );
    return null;
  }
}

export async function setCache<T>(
  key: string,
  value: T,
  ttlSeconds: number,
): Promise<void> {
  const normalizedKey = key.trim();
  if (
    !normalizedKey ||
    value === null ||
    value === undefined ||
    !Number.isInteger(ttlSeconds) ||
    ttlSeconds <= 0
  ) {
    return;
  }

  const redis = getRedis();
  if (!redis) {
    return;
  }

  try {
    await redis.set(normalizedKey, JSON.stringify(value), { ex: ttlSeconds });
  } catch (err) {
    getRedisLogger().warn(
      { err: sanitizeRedisError(err), key: normalizedKey },
      "Redis SET failed",
    );
  }
}

export async function deleteCache(...keys: string[]): Promise<void> {
  const validKeys = keys.map((key) => key.trim()).filter(Boolean);
  if (validKeys.length === 0) {
    return;
  }

  const redis = getRedis();
  if (!redis) {
    return;
  }

  try {
    await redis.del(...validKeys);
  } catch (err) {
    getRedisLogger().warn(
      { err: sanitizeRedisError(err), keys: validKeys },
      "Redis DEL failed",
    );
  }
}

export async function incrementCache(key: string): Promise<number | null> {
  const normalizedKey = key.trim();
  if (!normalizedKey) {
    return null;
  }

  const redis = getRedis();
  if (!redis) {
    return null;
  }

  try {
    return await redis.incr(normalizedKey);
  } catch (err) {
    getRedisLogger().warn(
      { err: sanitizeRedisError(err), key: normalizedKey },
      "Redis INCR failed",
    );
    return null;
  }
}

export async function withCache<T>({
  key,
  ttlSeconds,
  fetcher,
}: WithCacheOptions<T>): Promise<T> {
  const cached = await getCache<T>(key);
  if (cached !== null) {
    return cached;
  }

  const value = await fetcher();
  if (value !== null && value !== undefined) {
    await setCache(key, value, ttlSeconds);
  }

  return value;
}

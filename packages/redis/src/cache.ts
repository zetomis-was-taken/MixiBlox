import { getRedis, getRedisLogger } from "./client.js";

export interface WithCacheOptions<T> {
  key: string;
  ttlSeconds: number;
  fetcher: () => Promise<T>;
}

export async function getCache<T>(key: string): Promise<T | null> {
  const redis = getRedis();
  if (!redis) {
    return null;
  }

  try {
    return await redis.get<T>(key);
  } catch (err) {
    getRedisLogger().warn({ err, key }, "Redis GET failed");
    return null;
  }
}

export async function setCache<T>(
  key: string,
  value: T,
  ttlSeconds: number,
): Promise<void> {
  if (value === null || value === undefined || ttlSeconds <= 0) {
    return;
  }

  const redis = getRedis();
  if (!redis) {
    return;
  }

  try {
    await redis.set(key, value, { ex: ttlSeconds });
  } catch (err) {
    getRedisLogger().warn({ err, key }, "Redis SET failed");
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
    getRedisLogger().warn({ err, keys: validKeys }, "Redis DEL failed");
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

import { createLogger } from "@mixiblox/logger";
import { Redis } from "@upstash/redis";

type RedisLogger = ReturnType<typeof createLogger>;

let client: Redis | null | undefined;
let logger: RedisLogger | undefined;

export function getRedisLogger(): RedisLogger {
  if (!logger) {
    logger = createLogger("redis");
  }
  return logger;
}

export function getRedis(): Redis | null {
  if (client !== undefined) {
    return client;
  }

  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (!url || !token) {
    getRedisLogger().warn(
      "Upstash Redis disabled: missing UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN",
    );
    client = null;
    return null;
  }

  client = new Redis({ url, token });
  return client;
}

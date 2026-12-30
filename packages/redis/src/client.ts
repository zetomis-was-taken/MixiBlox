import { createLogger } from "@mixiblox/logger";
import { Redis } from "@upstash/redis";

type RedisLogger = ReturnType<typeof createLogger>;

const REDIS_TIMEOUT_MS = 2000;
const COMMAND_SUFFIX = ", command was: ";

let client: Redis | null | undefined;
let logger: RedisLogger | undefined;

export function getRedisLogger(): RedisLogger {
  if (!logger) {
    logger = createLogger("redis");
  }
  return logger;
}

export function sanitizeRedisError(err: unknown): {
  name: string;
  message: string;
} {
  if (err instanceof Error) {
    const idx = err.message.indexOf(COMMAND_SUFFIX);
    const message = idx === -1 ? err.message : err.message.slice(0, idx);
    return { name: err.name, message };
  }
  return { name: "Error", message: String(err) };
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

  try {
    client = new Redis({
      url,
      token,
      retry: { retries: 1, backoff: () => 50 },
      readYourWrites: false,
      automaticDeserialization: false,
      signal: () => AbortSignal.timeout(REDIS_TIMEOUT_MS),
    });
  } catch (err) {
    getRedisLogger().warn(
      { err: sanitizeRedisError(err) },
      "Upstash Redis disabled: failed to initialize client",
    );
    client = null;
  }

  return client;
}

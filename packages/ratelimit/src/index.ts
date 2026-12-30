import { createLogger } from "@mixiblox/logger";
import { getRedis, sanitizeRedisError } from "@mixiblox/redis";
import { Ratelimit } from "@upstash/ratelimit";

type RatelimitLogger = ReturnType<typeof createLogger>;

const MAX_EPHEMERAL_CACHE_SIZE = 10_000;

export type RateLimitDuration = Parameters<typeof Ratelimit.slidingWindow>[1];

export interface RateLimiterOptions {
  prefix: string;
  limit: number;
  window: RateLimitDuration;
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  check: (identifier: string) => Promise<RateLimitResult | null>;
}

class BoundedEphemeralCache extends Map<string, number> {
  constructor(private readonly maxSize = MAX_EPHEMERAL_CACHE_SIZE) {
    super();
  }

  override set(key: string, value: number): this {
    if (this.has(key)) {
      this.delete(key);
    } else if (this.size >= this.maxSize) {
      const now = Date.now();
      for (const [entryKey, resetAt] of this) {
        if (resetAt < now) {
          this.delete(entryKey);
        }
      }
      if (this.size >= this.maxSize) {
        const oldest = this.keys().next();
        if (!oldest.done) {
          this.delete(oldest.value);
        }
      }
    }
    return super.set(key, value);
  }
}

let logger: RatelimitLogger | undefined;

export function getRatelimitLogger(): RatelimitLogger {
  if (!logger) {
    logger = createLogger("ratelimit");
  }
  return logger;
}

export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  const prefix = options.prefix.trim();
  if (!prefix) {
    throw new Error("Rate limiter prefix must be a non-empty string");
  }
  if (!Number.isInteger(options.limit) || options.limit <= 0) {
    throw new Error("Rate limiter limit must be a positive integer");
  }
  const slidingWindowLimiter = Ratelimit.slidingWindow(
    options.limit,
    options.window,
  );

  let limiter: Ratelimit | null | undefined;
  const ephemeralCache = new BoundedEphemeralCache();

  function getLimiter(): Ratelimit | null {
    if (limiter !== undefined) {
      return limiter;
    }

    const redis = getRedis();
    if (!redis) {
      limiter = null;
      return null;
    }

    limiter = new Ratelimit({
      redis,
      limiter: slidingWindowLimiter,
      prefix,
      analytics: false,
      timeout: 0,
      ephemeralCache,
    });
    return limiter;
  }

  return {
    async check(identifier: string): Promise<RateLimitResult | null> {
      const normalized = identifier.trim();
      if (!normalized) {
        return null;
      }

      const instance = getLimiter();
      if (!instance) {
        return null;
      }

      try {
        const result = await instance.limit(normalized);
        if (result.reason === "timeout") {
          return null;
        }
        const retryAfterSeconds = result.success
          ? 0
          : Math.max(1, Math.ceil((result.reset - Date.now()) / 1000));

        return {
          success: result.success,
          limit: result.limit,
          remaining: result.remaining,
          reset: result.reset,
          retryAfterSeconds,
        };
      } catch (err) {
        const sanitized = sanitizeRedisError(err);
        getRatelimitLogger().warn(
          {
            err: { name: sanitized.name, message: sanitized.message.slice(0, 200) },
            prefix,
          },
          "Rate limit check failed; failing open",
        );
        return null;
      }
    },
  };
}

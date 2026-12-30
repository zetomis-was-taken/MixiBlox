import { createLogger } from "@mixiblox/logger";
import { getRedis } from "@mixiblox/redis";
import { Ratelimit } from "@upstash/ratelimit";

type RatelimitLogger = ReturnType<typeof createLogger>;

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

let logger: RatelimitLogger | undefined;

function getLogger(): RatelimitLogger {
  if (!logger) {
    logger = createLogger("ratelimit");
  }
  return logger;
}

function sanitizeError(err: unknown): { name: string; message: string } {
  if (err instanceof Error) {
    return {
      name: err.name,
      message: err.message.split(", command was:")[0]!.slice(0, 200),
    };
  }
  return { name: "Error", message: String(err).slice(0, 200) };
}

export function createRateLimiter(options: RateLimiterOptions): RateLimiter {
  let limiter: Ratelimit | null | undefined;
  const ephemeralCache = new Map<string, number>();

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
      limiter: Ratelimit.slidingWindow(options.limit, options.window),
      prefix: options.prefix,
      analytics: false,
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
        getLogger().warn(
          { err: sanitizeError(err), prefix: options.prefix },
          "Rate limit check failed; failing open",
        );
        return null;
      }
    },
  };
}

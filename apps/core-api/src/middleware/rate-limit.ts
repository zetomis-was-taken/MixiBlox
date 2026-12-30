import { createRateLimiter, type RateLimiter } from "@mixiblox/ratelimit";
import type { MiddlewareHandler } from "hono";
import { tooManyRequests } from "../lib/errors.js";
import type { AuthVariables } from "./auth.js";

export const SUBMISSIONS_RATE_LIMIT_PREFIX = "mixiblox:v1:rl:submissions";
export const SUBMISSIONS_RATE_LIMIT = 5;
export const SUBMISSIONS_RATE_WINDOW = "1 m";

const submissionsLimiter = createRateLimiter({
  prefix: SUBMISSIONS_RATE_LIMIT_PREFIX,
  limit: SUBMISSIONS_RATE_LIMIT,
  window: SUBMISSIONS_RATE_WINDOW,
});

export function createRateLimitMiddleware(
  limiter: RateLimiter,
): MiddlewareHandler<{ Variables: AuthVariables }> {
  return async (c, next) => {
    const user = c.get("user");
    const result = await limiter.check(user.id);

    if (!result) {
      await next();
      return;
    }

    c.header("X-RateLimit-Limit", String(result.limit));
    c.header("X-RateLimit-Remaining", String(result.remaining));
    c.header("X-RateLimit-Reset", String(result.reset));

    if (!result.success) {
      c.header("Retry-After", String(result.retryAfterSeconds));
      return c.json(
        tooManyRequests(
          `Too many submissions. Please retry in ${result.retryAfterSeconds}s.`,
        ),
        429,
      );
    }

    await next();
  };
}

export const submissionsRateLimit =
  createRateLimitMiddleware(submissionsLimiter);

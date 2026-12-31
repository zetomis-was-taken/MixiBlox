import { createRateLimiter, type RateLimiter } from "@mixiblox/ratelimit";
import type { MiddlewareHandler } from "hono";
import { tooManyRequests } from "../lib/errors.js";
import { logger } from "../lib/logger.js";
import type { AuthVariables } from "./auth.js";
import type { RequestIdVariables } from "./request-logger.js";

export const SUBMISSIONS_RATE_LIMIT_PREFIX = "mixiblox:v1:rl:submissions";
export const SUBMISSIONS_RATE_LIMIT = 5;
export const SUBMISSIONS_RATE_WINDOW = "1 m";

const submissionsLimiter = createRateLimiter({
  prefix: SUBMISSIONS_RATE_LIMIT_PREFIX,
  limit: SUBMISSIONS_RATE_LIMIT,
  window: SUBMISSIONS_RATE_WINDOW,
});

const passwordChangeLimiter = createRateLimiter({
  prefix: "mixiblox:v1:rl:profile-password",
  limit: 5,
  window: "1 m",
});

const avatarUploadUrlLimiter = createRateLimiter({
  prefix: "mixiblox:v1:rl:avatar-upload-url",
  limit: 10,
  window: "1 m",
});

export function createRateLimitMiddleware(
  limiter: RateLimiter,
  actionLabel = "submissions",
): MiddlewareHandler<{ Variables: AuthVariables & Partial<RequestIdVariables> }> {
  return async (c, next) => {
    const user = c.get("user");
    const result = await limiter.check(user.id);

    if (!result) {
      await next();
      return;
    }

    c.header("X-RateLimit-Limit", String(result.limit));
    c.header("X-RateLimit-Remaining", String(result.remaining));
    c.header("X-RateLimit-Reset", String(Math.ceil(result.reset / 1000)));

    if (!result.success) {
      logger.warn(
        {
          requestId: c.get("requestId"),
          userId: user.id,
          retryAfterSeconds: result.retryAfterSeconds,
        },
        "Rate limit exceeded",
      );
      c.header("Retry-After", String(result.retryAfterSeconds));
      return c.json(
        tooManyRequests(
          `Too many ${actionLabel}. Please retry in ${result.retryAfterSeconds}s.`,
        ),
        429,
      );
    }

    await next();
  };
}

export const submissionsRateLimit =
  createRateLimitMiddleware(submissionsLimiter);

export const passwordChangeRateLimit = createRateLimitMiddleware(
  passwordChangeLimiter,
  "password change attempts",
);

export const avatarUploadUrlRateLimit = createRateLimitMiddleware(
  avatarUploadUrlLimiter,
  "avatar upload requests",
);

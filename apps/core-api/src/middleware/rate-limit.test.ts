import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { RateLimiter } from "@mixiblox/ratelimit";
import { Hono } from "hono";
import type { AuthVariables } from "./auth.js";
import { createRateLimitMiddleware } from "./rate-limit.js";

function createTestApp(limiter: RateLimiter) {
  const testApp = new Hono<{ Variables: AuthVariables }>();
  testApp.use("*", async (c, next) => {
    c.set("user", { id: "user-1", email: "a@example.com", role: "authenticated" });
    await next();
  });
  testApp.post("/submit", createRateLimitMiddleware(limiter), (c) =>
    c.json({ ok: true }, 202),
  );
  return testApp;
}

describe("createRateLimitMiddleware", () => {
  it("allows requests and sets rate limit headers when under limit", async () => {
    const reset = Date.now() + 30_000;
    const app = createTestApp({
      check: async (id) => {
        assert.equal(id, "user-1");
        return {
          success: true,
          limit: 5,
          remaining: 4,
          reset,
          retryAfterSeconds: 0,
        };
      },
    });

    const res = await app.request("/submit", { method: "POST" });
    assert.equal(res.status, 202);
    assert.equal(res.headers.get("X-RateLimit-Limit"), "5");
    assert.equal(res.headers.get("X-RateLimit-Remaining"), "4");
    assert.equal(
      res.headers.get("X-RateLimit-Reset"),
      String(Math.ceil(reset / 1000)),
    );
    assert.equal(res.headers.get("Retry-After"), null);
  });

  it("blocks requests with 429 and Retry-After when limit is exceeded", async () => {
    const reset = Date.now() + 45_000;
    const app = createTestApp({
      check: async () => ({
        success: false,
        limit: 5,
        remaining: 0,
        reset,
        retryAfterSeconds: 45,
      }),
    });

    const res = await app.request("/submit", { method: "POST" });
    assert.equal(res.status, 429);
    assert.equal(res.headers.get("Retry-After"), "45");
    assert.equal(res.headers.get("X-RateLimit-Limit"), "5");
    assert.equal(res.headers.get("X-RateLimit-Remaining"), "0");
    assert.equal(
      res.headers.get("X-RateLimit-Reset"),
      String(Math.ceil(reset / 1000)),
    );
    assert.deepEqual(await res.json(), {
      code: "TOO_MANY_REQUESTS",
      message: "Too many submissions. Please retry in 45s.",
    });
  });

  it("fails open when limiter returns null", async () => {
    const app = createTestApp({ check: async () => null });

    const res = await app.request("/submit", { method: "POST" });
    assert.equal(res.status, 202);
    assert.equal(res.headers.get("X-RateLimit-Limit"), null);
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createRateLimiter } from "./index.js";

process.env.NODE_ENV = "test";
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;

describe("createRateLimiter without Redis env vars", () => {
  it("fails open and returns null without throwing", async () => {
    const limiter = createRateLimiter({
      prefix: "mixiblox:v1:rl:disabled",
      limit: 5,
      window: "1 m",
    });

    assert.equal(await limiter.check("user-1"), null);
    assert.equal(await limiter.check("user-1"), null);
  });
});

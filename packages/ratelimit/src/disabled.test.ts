import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { createRateLimiter } from "./index.js";

process.env.NODE_ENV = "test";
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;

afterEach(() => {
  mock.restoreAll();
});

describe("createRateLimiter without Redis env vars", () => {
  it("fails open and returns null without calling fetch", async () => {
    let fetchCalls = 0;
    mock.method(globalThis, "fetch", async () => {
      fetchCalls += 1;
      throw new Error("should not be called");
    });

    const limiter = createRateLimiter({
      prefix: "mixiblox:v1:rl:disabled",
      limit: 5,
      window: "1 m",
    });

    assert.equal(await limiter.check("user-1"), null);
    assert.equal(await limiter.check("user-1"), null);
    assert.equal(fetchCalls, 0);
  });
});

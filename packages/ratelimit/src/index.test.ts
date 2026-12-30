import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { createRateLimiter } from "./index.js";

process.env.NODE_ENV = "test";
process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";

type RedisResponseEntry = { result: unknown } | { error: string };

function mockUpstashFetch(
  handler: (command: unknown[]) => RedisResponseEntry,
): unknown[][] {
  const calls: unknown[][] = [];

  mock.method(globalThis, "fetch", async (_url: unknown, init?: RequestInit) => {
    const body = JSON.parse(String(init?.body ?? "[]"));
    const commands = Array.isArray(body[0]) ? body : [body];
    const results = commands.map((command: unknown[]) => {
      calls.push(command);
      return handler(command);
    });

    return new Response(
      JSON.stringify(Array.isArray(body[0]) ? results : results[0]),
      { status: 200, headers: { "content-type": "application/json" } },
    );
  });

  return calls;
}

afterEach(() => {
  mock.restoreAll();
});

describe("createRateLimiter", () => {
  it("skips empty or whitespace identifiers without calling Redis", async () => {
    const calls = mockUpstashFetch(() => ({ result: [4, 5] }));
    const limiter = createRateLimiter({
      prefix: "mixiblox:v1:rl:test",
      limit: 5,
      window: "1 m",
    });

    assert.equal(await limiter.check(""), null);
    assert.equal(await limiter.check("   "), null);
    assert.equal(calls.length, 0);
  });

  it("returns allowed result with remaining count and zero retryAfterSeconds", async () => {
    const calls = mockUpstashFetch(() => ({ result: [4, 5] }));
    const limiter = createRateLimiter({
      prefix: "mixiblox:v1:rl:submissions",
      limit: 5,
      window: "1 m",
    });

    const result = await limiter.check(" user-1 ");
    assert.ok(result);
    assert.equal(result.success, true);
    assert.equal(result.limit, 5);
    assert.equal(result.remaining, 4);
    assert.equal(result.retryAfterSeconds, 0);
    assert.ok(result.reset > Date.now());
    assert.ok(calls.length >= 1);
    const serialized = JSON.stringify(calls[0]);
    assert.ok(serialized.includes("mixiblox:v1:rl:submissions:user-1"));
  });

  it("returns blocked result with positive retryAfterSeconds and uses ephemeralCache", async () => {
    const calls = mockUpstashFetch(() => ({ result: [-1, 5] }));
    const limiter = createRateLimiter({
      prefix: "mixiblox:v1:rl:blocked",
      limit: 5,
      window: "1 m",
    });

    const first = await limiter.check("user-blocked");
    assert.ok(first);
    assert.equal(first.success, false);
    assert.equal(first.remaining, 0);
    assert.ok(first.retryAfterSeconds >= 1);
    const callCountAfterFirst = calls.length;

    const second = await limiter.check("user-blocked");
    assert.ok(second);
    assert.equal(second.success, false);
    assert.ok(second.retryAfterSeconds >= 1);
    assert.equal(calls.length, callCountAfterFirst);
  });

  it("fails open and returns null when Redis returns an error", async () => {
    mockUpstashFetch(() => ({ error: "redis unavailable" }));
    const limiter = createRateLimiter({
      prefix: "mixiblox:v1:rl:err",
      limit: 5,
      window: "1 m",
    });

    const result = await limiter.check("user-err");
    assert.equal(result, null);
  });
});

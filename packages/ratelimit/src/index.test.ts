import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import {
  createRateLimiter,
  getRatelimitLogger,
  type RateLimitDuration,
} from "./index.js";

process.env.NODE_ENV = "test";
process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";

type RedisResponseEntry =
  | { result: unknown }
  | { error: string }
  | { status: number; error: string };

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

    const first = results[0];
    if ("status" in first) {
      return new Response(JSON.stringify({ error: first.error }), {
        status: first.status,
        headers: { "content-type": "application/json" },
      });
    }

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
  it("validates prefix, limit, and window eagerly at construction", () => {
    assert.throws(
      () => createRateLimiter({ prefix: "", limit: 5, window: "1 m" }),
      /prefix/i,
    );
    assert.throws(
      () => createRateLimiter({ prefix: "   ", limit: 5, window: "1 m" }),
      /prefix/i,
    );
    for (const badLimit of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY]) {
      assert.throws(
        () =>
          createRateLimiter({ prefix: "mixiblox:v1:rl:bad", limit: badLimit, window: "1 m" }),
        /limit/i,
      );
    }
    assert.throws(
      () =>
        createRateLimiter({
          prefix: "mixiblox:v1:rl:bad",
          limit: 5,
          window: "1 min" as RateLimitDuration,
        }),
      /window/i,
    );
    assert.throws(
      () =>
        createRateLimiter({
          prefix: "mixiblox:v1:rl:bad",
          limit: 5,
          window: "0 s",
        }),
      /at least 1 ms/i,
    );
  });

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
    assert.equal(calls.length, 1);
    assert.equal(calls[0][0], "evalsha");
    assert.ok(JSON.stringify(calls[0]).includes("mixiblox:v1:rl:submissions:user-1"));
  });

  it("allows the last remaining request when Redis returns remaining 0", async () => {
    mockUpstashFetch(() => ({ result: [0, 5] }));
    const limiter = createRateLimiter({
      prefix: "mixiblox:v1:rl:last",
      limit: 5,
      window: "1 m",
    });

    const result = await limiter.check("user-last");
    assert.ok(result);
    assert.equal(result.success, true);
    assert.equal(result.limit, 5);
    assert.equal(result.remaining, 0);
    assert.equal(result.retryAfterSeconds, 0);
  });

  it("falls back from evalsha to eval on NOSCRIPT", async () => {
    const calls = mockUpstashFetch((cmd) => {
      if (cmd[0] === "evalsha") {
        return { error: "NOSCRIPT No matching script. Please use EVAL." };
      }
      return { result: [3, 5] };
    });
    const limiter = createRateLimiter({
      prefix: "mixiblox:v1:rl:noscript",
      limit: 5,
      window: "1 m",
    });

    const result = await limiter.check("user-noscript");
    assert.ok(result);
    assert.equal(result.success, true);
    assert.equal(result.remaining, 3);
    assert.equal(calls.length, 2);
    assert.equal(calls[0][0], "evalsha");
    assert.equal(calls[1][0], "eval");
    assert.ok(String(calls[1][1]).includes("allow-key-locking"));
  });

  it("returns blocked result with positive retryAfterSeconds, uses ephemeralCache, and expires after reset", async () => {
    let now = 1_700_000_000_000;
    mock.method(Date, "now", () => now);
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
    assert.equal(calls.length, 1);

    const second = await limiter.check("user-blocked");
    assert.ok(second);
    assert.equal(second.success, false);
    assert.ok(second.retryAfterSeconds >= 1);
    assert.equal(calls.length, 1);

    // Advance past reset timestamp: cache entry expires and Redis is queried again.
    now = first.reset + 1;
    const afterExpiry = await limiter.check("user-blocked");
    assert.ok(afterExpiry);
    assert.equal(afterExpiry.success, false);
    assert.equal(calls.length, 2);
  });

  it("evicts oldest entries when ephemeralCache reaches max size", async () => {
    const now = 1_700_000_000_000;
    mock.method(Date, "now", () => now);
    const calls = mockUpstashFetch(() => ({ result: [-1, 5] }));
    const limiter = createRateLimiter({
      prefix: "mixiblox:v1:rl:bounded",
      limit: 5,
      window: "1 m",
    });

    for (let i = 0; i < 10_001; i++) {
      await limiter.check(`u-${i}`);
    }
    const countAfterFill = calls.length;
    assert.equal(countAfterFill, 10_001);

    // Most recent entry stays cached.
    await limiter.check("u-10000");
    assert.equal(calls.length, countAfterFill);

    // Oldest entry (u-0) was evicted and hits Redis again.
    await limiter.check("u-0");
    assert.equal(calls.length, countAfterFill + 1);
  });

  it("fails open and logs a sanitized warning without command body on Redis HTTP error", async () => {
    const warnMock = mock.method(getRatelimitLogger(), "warn", () => {});
    mockUpstashFetch(() => ({ status: 500, error: "redis unavailable" }));
    const limiter = createRateLimiter({
      prefix: "mixiblox:v1:rl:err",
      limit: 5,
      window: "1 m",
    });

    const result = await limiter.check("secret-user-id");
    assert.equal(result, null);
    assert.equal(warnMock.mock.callCount(), 1);
    const meta = warnMock.mock.calls[0].arguments[0] as {
      err?: { name: string; message: string };
      prefix?: string;
    };
    assert.equal(meta.prefix, "mixiblox:v1:rl:err");
    assert.equal(meta.err?.name, "UpstashError");
    assert.equal(meta.err?.message, "redis unavailable");
    assert.equal(meta.err?.message.includes("secret-user-id"), false);
  });
});

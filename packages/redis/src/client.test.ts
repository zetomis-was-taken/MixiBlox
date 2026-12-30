import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import {
  deleteCache,
  getCache,
  incrementCache,
  setCache,
  withCache,
} from "./cache.js";
import { getRedis, getRedisLogger, sanitizeRedisError } from "./client.js";

process.env.NODE_ENV = "test";
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;

const savedEnv = {
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
};

let caseSeq = 0;
async function loadFreshClient() {
  caseSeq += 1;
  return import(`./client.js?case=${caseSeq}`);
}

afterEach(() => {
  mock.restoreAll();
  if (savedEnv.url === undefined) {
    delete process.env.UPSTASH_REDIS_REST_URL;
  } else {
    process.env.UPSTASH_REDIS_REST_URL = savedEnv.url;
  }
  if (savedEnv.token === undefined) {
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
  } else {
    process.env.UPSTASH_REDIS_REST_TOKEN = savedEnv.token;
  }
});

describe("getRedis", () => {
  it("logs a warning once and returns cached null when env vars are missing", () => {
    const warnMock = mock.method(getRedisLogger(), "warn", () => {});

    assert.equal(getRedis(), null);
    assert.equal(getRedis(), null);
    assert.equal(warnMock.mock.callCount(), 1);
  });

  it("cache helpers fail open when Redis is disabled", async () => {
    assert.equal(await getCache("k"), null);
    await setCache("k", { ok: true }, 60);
    await deleteCache("k");
    assert.equal(await incrementCache("k"), null);

    let called = 0;
    const value = await withCache({
      key: "k",
      ttlSeconds: 60,
      fetcher: async () => {
        called += 1;
        return "fresh";
      },
    });

    assert.equal(value, "fresh");
    assert.equal(called, 1);
  });

  it("returns null for partial or whitespace-only env vars", async () => {
    const cases: Array<[string | undefined, string | undefined]> = [
      ["https://example.upstash.io", undefined],
      [undefined, "test-token"],
      ["   ", "test-token"],
      ["https://example.upstash.io", "   "],
    ];

    for (const [url, token] of cases) {
      if (url === undefined) {
        delete process.env.UPSTASH_REDIS_REST_URL;
      } else {
        process.env.UPSTASH_REDIS_REST_URL = url;
      }
      if (token === undefined) {
        delete process.env.UPSTASH_REDIS_REST_TOKEN;
      } else {
        process.env.UPSTASH_REDIS_REST_TOKEN = token;
      }

      const mod = await loadFreshClient();
      const warnMock = mock.method(mod.getRedisLogger(), "warn", () => {});

      assert.equal(mod.getRedis(), null);
      assert.equal(mod.getRedis(), null);
      assert.equal(warnMock.mock.callCount(), 1);
      warnMock.mock.restore();
    }
  });

  it("fails open and caches null when UPSTASH_REDIS_REST_URL is malformed", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "not-a-valid-url";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";

    const mod = await loadFreshClient();
    const warnMock = mock.method(mod.getRedisLogger(), "warn", () => {});

    assert.equal(mod.getRedis(), null);
    assert.equal(mod.getRedis(), null);
    assert.equal(warnMock.mock.callCount(), 1);
    const meta = warnMock.mock.calls[0].arguments[0] as {
      err?: { name: string; message: string };
    };
    assert.equal(meta.err?.name, "UrlError");
  });

  it("initializes and reuses singleton with trimmed env vars", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "  https://example.upstash.io  ";
    process.env.UPSTASH_REDIS_REST_TOKEN = "  test-token  ";

    const mod = await loadFreshClient();
    const first = mod.getRedis();
    const second = mod.getRedis();

    assert.ok(first !== null);
    assert.equal(first, second);
  });

  it("retries at most once and passes a request timeout signal", async () => {
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";

    const mod = await loadFreshClient();
    const redis = mod.getRedis();
    assert.ok(redis !== null);

    let attempts = 0;
    let sawSignal = false;
    mock.method(globalThis, "fetch", async (_url: unknown, init?: RequestInit) => {
      attempts += 1;
      sawSignal = init?.signal instanceof AbortSignal;
      throw new TypeError("network down");
    });

    await assert.rejects(() => redis.get("k"), /network down/);
    assert.equal(attempts, 2);
    assert.equal(sawSignal, true);
  });
});

describe("sanitizeRedisError", () => {
  it("strips command body suffix from UpstashError messages", () => {
    const err = new Error(
      'ERR max request size exceeded, command was: ["set","k","secret-payload","ex",60]',
    );
    err.name = "UpstashError";

    assert.deepEqual(sanitizeRedisError(err), {
      name: "UpstashError",
      message: "ERR max request size exceeded",
    });
  });
});

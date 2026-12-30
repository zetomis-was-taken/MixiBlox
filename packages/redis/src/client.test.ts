import assert from "node:assert/strict";
import { describe, it, mock } from "node:test";
import { deleteCache, getCache, setCache, withCache } from "./cache.js";
import { getRedis, getRedisLogger } from "./client.js";

process.env.NODE_ENV = "test";
delete process.env.UPSTASH_REDIS_REST_URL;
delete process.env.UPSTASH_REDIS_REST_TOKEN;

describe("getRedis without env vars", () => {
  it("logs a warning once and returns cached null", () => {
    const warnMock = mock.method(getRedisLogger(), "warn", () => {});

    assert.equal(getRedis(), null);
    assert.equal(getRedis(), null);
    assert.equal(warnMock.mock.callCount(), 1);

    mock.restoreAll();
  });

  it("cache helpers fail open when Redis is disabled", async () => {
    assert.equal(await getCache("k"), null);
    await setCache("k", { ok: true }, 60);
    await deleteCache("k");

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
});

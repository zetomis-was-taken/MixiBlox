import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { deleteCache, getCache, setCache, withCache } from "./cache.js";
import { getRedisLogger } from "./client.js";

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

describe("redis cache helpers", () => {
  it("getCache returns value on hit and logs warning + returns null on error", async () => {
    const warnMock = mock.method(getRedisLogger(), "warn", () => {});
    const calls = mockUpstashFetch(() => ({
      result: JSON.stringify({ id: 1 }),
    }));

    assert.deepEqual(await getCache("k"), { id: 1 });
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0], ["get", "k"]);
    assert.equal(warnMock.mock.callCount(), 0);

    mock.restoreAll();
    const warnMock2 = mock.method(getRedisLogger(), "warn", () => {});
    mockUpstashFetch(() => ({ error: "boom" }));

    assert.equal(await getCache("k"), null);
    assert.equal(warnMock2.mock.callCount(), 1);
  });

  it("setCache writes value with EX ttl and skips null, undefined, or non-positive ttl", async () => {
    const calls = mockUpstashFetch(() => ({ result: "OK" }));

    await setCache("k", null, 60);
    await setCache("k", undefined, 60);
    await setCache("k", "val", 0);
    await setCache("k", "val", -10);
    assert.equal(calls.length, 0);

    await setCache("k", { a: 1 }, 30);
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0], ["set", "k", '{"a":1}', "ex", 30]);
  });

  it("setCache logs warning and does not throw on Redis error", async () => {
    const warnMock = mock.method(getRedisLogger(), "warn", () => {});
    mockUpstashFetch(() => ({ error: "write failed" }));

    await setCache("k", "val", 60);
    assert.equal(warnMock.mock.callCount(), 1);
  });

  it("deleteCache trims, skips empty keys, deletes valid keys, and fails open on error", async () => {
    const calls = mockUpstashFetch(() => ({ result: 2 }));

    await deleteCache("", "   ");
    assert.equal(calls.length, 0);

    await deleteCache(" a ", "", "b");
    assert.equal(calls.length, 1);
    assert.deepEqual(calls[0], ["del", "a", "b"]);

    mock.restoreAll();
    const warnMock = mock.method(getRedisLogger(), "warn", () => {});
    mockUpstashFetch(() => ({ error: "del failed" }));

    await deleteCache("a");
    assert.equal(warnMock.mock.callCount(), 1);
  });

  it("withCache returns cached falsy values without calling fetcher", async () => {
    for (const falsyValue of [0, false, ""]) {
      mock.restoreAll();
      const calls = mockUpstashFetch(() => ({
        result: JSON.stringify(falsyValue),
      }));
      let called = false;

      const result = await withCache({
        key: "k",
        ttlSeconds: 60,
        fetcher: async () => {
          called = true;
          return "fallback";
        },
      });

      assert.equal(result, falsyValue);
      assert.equal(called, false);
      assert.equal(calls.length, 1);
    }
  });

  it("withCache fetches and caches on miss, but skips caching null/undefined", async () => {
    const calls = mockUpstashFetch((cmd) =>
      cmd[0] === "get" ? { result: null } : { result: "OK" },
    );

    const hit = await withCache({
      key: "k1",
      ttlSeconds: 45,
      fetcher: async () => ({ count: 3 }),
    });
    assert.deepEqual(hit, { count: 3 });
    assert.deepEqual(calls, [
      ["get", "k1"],
      ["set", "k1", '{"count":3}', "ex", 45],
    ]);

    const none = await withCache({
      key: "k2",
      ttlSeconds: 45,
      fetcher: async () => null,
    });
    assert.equal(none, null);
    assert.deepEqual(calls, [
      ["get", "k1"],
      ["set", "k1", '{"count":3}', "ex", 45],
      ["get", "k2"],
    ]);
  });

  it("withCache falls back to fetcher when redis.get fails", async () => {
    const warnMock = mock.method(getRedisLogger(), "warn", () => {});
    const calls = mockUpstashFetch((cmd) =>
      cmd[0] === "get" ? { error: "down" } : { result: "OK" },
    );

    const result = await withCache({
      key: "k",
      ttlSeconds: 60,
      fetcher: async () => "from-db",
    });

    assert.equal(result, "from-db");
    assert.equal(warnMock.mock.callCount(), 1);
    assert.deepEqual(calls, [
      ["get", "k"],
      ["set", "k", "from-db", "ex", 60],
    ]);
  });
});

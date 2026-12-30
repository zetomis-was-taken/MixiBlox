import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import {
  deleteCache,
  getCache,
  incrementCache,
  setCache,
  withCache,
} from "./cache.js";
import { getRedisLogger } from "./client.js";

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

describe("redis cache helpers", () => {
  it("getCache returns parsed value on hit, null without warning on miss, and null + warning on error or corrupt JSON", async () => {
    const warnMock = mock.method(getRedisLogger(), "warn", () => {});
    const calls = mockUpstashFetch(() => ({
      result: JSON.stringify({ id: 1 }),
    }));

    assert.deepEqual(await getCache(" k "), { id: 1 });
    assert.deepEqual(calls, [["get", "k"]]);
    assert.equal(warnMock.mock.callCount(), 0);

    mock.restoreAll();
    const missWarn = mock.method(getRedisLogger(), "warn", () => {});
    mockUpstashFetch(() => ({ result: null }));
    assert.equal(await getCache("missing"), null);
    assert.equal(missWarn.mock.callCount(), 0);

    mock.restoreAll();
    const corruptWarn = mock.method(getRedisLogger(), "warn", () => {});
    mockUpstashFetch(() => ({ result: "{not-json" }));
    assert.equal(await getCache("bad"), null);
    assert.equal(corruptWarn.mock.callCount(), 1);

    mock.restoreAll();
    const errWarn = mock.method(getRedisLogger(), "warn", () => {});
    mockUpstashFetch(() => ({ error: "boom" }));
    assert.equal(await getCache("k"), null);
    assert.equal(errWarn.mock.callCount(), 1);
  });

  it("getCache skips empty or whitespace-only keys", async () => {
    const calls = mockUpstashFetch(() => ({ result: '"v"' }));

    assert.equal(await getCache(""), null);
    assert.equal(await getCache("   "), null);
    assert.equal(calls.length, 0);
  });

  it("setCache writes JSON-serialized value with trimmed key and EX ttl, skipping invalid values/keys/ttls", async () => {
    const calls = mockUpstashFetch(() => ({ result: "OK" }));

    await setCache("", "val", 60);
    await setCache("   ", "val", 60);
    await setCache("k", null, 60);
    await setCache("k", undefined, 60);
    await setCache("k", "val", 0);
    await setCache("k", "val", -10);
    await setCache("k", "val", Number.NaN);
    await setCache("k", "val", Number.POSITIVE_INFINITY);
    await setCache("k", "val", Number.NEGATIVE_INFINITY);
    await setCache("k", "val", 1.5);
    assert.equal(calls.length, 0);

    await setCache(" k ", { a: 1 }, 30);
    assert.deepEqual(calls, [["set", "k", '{"a":1}', "ex", 30]]);
  });

  it("setCache logs sanitized warning without command body payload on HTTP error", async () => {
    const warnMock = mock.method(getRedisLogger(), "warn", () => {});
    mockUpstashFetch(() => ({ status: 500, error: "write failed" }));

    await setCache("k", { secret: "do-not-log" }, 60);
    assert.equal(warnMock.mock.callCount(), 1);
    const meta = warnMock.mock.calls[0].arguments[0] as {
      err?: { name: string; message: string };
      key?: string;
    };
    assert.equal(meta.key, "k");
    assert.equal(meta.err?.name, "UpstashError");
    assert.equal(meta.err?.message, "write failed");
    assert.equal(meta.err?.message.includes("do-not-log"), false);
  });

  it("preserves exact types for JSON-like strings across setCache and getCache", async () => {
    const store = new Map<string, string>();
    mockUpstashFetch((cmd) => {
      if (cmd[0] === "set") {
        store.set(String(cmd[1]), String(cmd[2]));
        return { result: "OK" };
      }
      return { result: store.get(String(cmd[1])) ?? null };
    });

    for (const sample of ["123", "true", "false", "null", "", '{"a":1}']) {
      await setCache("s", sample, 60);
      assert.strictEqual(await getCache<string>("s"), sample);

      let called = false;
      const value = await withCache({
        key: "s",
        ttlSeconds: 60,
        fetcher: async () => {
          called = true;
          return "fallback";
        },
      });
      assert.strictEqual(value, sample);
      assert.equal(called, false);
    }
  });

  it("deleteCache trims, skips empty keys, deletes valid keys, and fails open on error", async () => {
    const calls = mockUpstashFetch(() => ({ result: 2 }));

    await deleteCache("", "   ");
    assert.equal(calls.length, 0);

    await deleteCache(" a ", "", "b");
    assert.deepEqual(calls, [["del", "a", "b"]]);

    mock.restoreAll();
    const warnMock = mock.method(getRedisLogger(), "warn", () => {});
    mockUpstashFetch(() => ({ error: "del failed" }));

    await deleteCache("a");
    assert.equal(warnMock.mock.callCount(), 1);
  });

  it("incrementCache trims key, skips empty keys, increments in Redis, and fails open on error", async () => {
    const calls = mockUpstashFetch(() => ({ result: 3 }));

    assert.equal(await incrementCache(""), null);
    assert.equal(await incrementCache("   "), null);
    assert.equal(calls.length, 0);

    assert.equal(await incrementCache(" ver:1 "), 3);
    assert.deepEqual(calls, [["incr", "ver:1"]]);

    mock.restoreAll();
    const warnMock = mock.method(getRedisLogger(), "warn", () => {});
    mockUpstashFetch(() => ({ error: "incr failed" }));

    assert.equal(await incrementCache("ver:1"), null);
    assert.equal(warnMock.mock.callCount(), 1);
  });

  it("withCache returns cached falsy values without calling fetcher", async () => {
    const store = new Map<string, string>();
    const calls = mockUpstashFetch((cmd) => {
      if (cmd[0] === "set") {
        store.set(String(cmd[1]), String(cmd[2]));
        return { result: "OK" };
      }
      return { result: store.get(String(cmd[1])) ?? null };
    });

    for (const falsyValue of [0, false, ""]) {
      calls.length = 0;
      await setCache("k", falsyValue, 60);
      calls.length = 0;
      let called = false;

      const result = await withCache({
        key: "k",
        ttlSeconds: 60,
        fetcher: async () => {
          called = true;
          return "fallback";
        },
      });

      assert.strictEqual(result, falsyValue);
      assert.equal(called, false);
      assert.deepEqual(calls, [["get", "k"]]);
    }
  });

  it("withCache fetches and caches on miss, but skips caching null and undefined", async () => {
    const calls = mockUpstashFetch((cmd) =>
      cmd[0] === "get" ? { result: null } : { result: "OK" },
    );

    const hit = await withCache({
      key: "k1",
      ttlSeconds: 45,
      fetcher: async () => ({ count: 3 }),
    });
    assert.deepEqual(hit, { count: 3 });

    const noneNull = await withCache({
      key: "k2",
      ttlSeconds: 45,
      fetcher: async () => null,
    });
    assert.equal(noneNull, null);

    const noneUndefined = await withCache({
      key: "k3",
      ttlSeconds: 45,
      fetcher: async () => undefined,
    });
    assert.equal(noneUndefined, undefined);

    assert.deepEqual(calls, [
      ["get", "k1"],
      ["set", "k1", '{"count":3}', "ex", 45],
      ["get", "k2"],
      ["get", "k3"],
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
      ["set", "k", '"from-db"', "ex", 60],
    ]);
  });

  it("withCache returns fetched value when redis.set fails", async () => {
    const warnMock = mock.method(getRedisLogger(), "warn", () => {});
    mockUpstashFetch((cmd) =>
      cmd[0] === "get" ? { result: null } : { error: "write down" },
    );

    const result = await withCache({
      key: "k",
      ttlSeconds: 60,
      fetcher: async () => ({ ok: true }),
    });

    assert.deepEqual(result, { ok: true });
    assert.equal(warnMock.mock.callCount(), 1);
  });

  it("withCache propagates fetcher errors without calling redis.set", async () => {
    const calls = mockUpstashFetch(() => ({ result: null }));

    await assert.rejects(
      () =>
        withCache({
          key: "k",
          ttlSeconds: 60,
          fetcher: async () => {
            throw new Error("db boom");
          },
        }),
      /db boom/,
    );

    assert.deepEqual(calls, [["get", "k"]]);
  });
});

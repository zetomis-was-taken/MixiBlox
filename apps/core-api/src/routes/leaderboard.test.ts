import assert from "node:assert/strict";
import { after, afterEach, beforeEach, describe, it, mock } from "node:test";
import { createQueryMock, mockRedisFetch, setFetchHandler } from "../test-utils.js";
import { app } from "../app.js";
import { supabase } from "../lib/supabase.js";

const origRedisUrl = process.env.UPSTASH_REDIS_REST_URL;
const origRedisToken = process.env.UPSTASH_REDIS_REST_TOKEN;
process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";

after(() => {
  if (origRedisUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
  else process.env.UPSTASH_REDIS_REST_URL = origRedisUrl;
  if (origRedisToken === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
  else process.env.UPSTASH_REDIS_REST_TOKEN = origRedisToken;
});

const CHALLENGE_ID = "11111111-1111-4111-8111-111111111111";
const USER_ID = "22222222-2222-4222-8222-222222222222";

beforeEach(() => {
  mockRedisFetch((cmd) =>
    cmd[0] === "get" ? { result: null } : { result: "OK" },
  );
});

afterEach(() => {
  mock.restoreAll();
  setFetchHandler(null);
});

describe("Leaderboard routes", () => {
  it("GET /api/leaderboard/:slug returns ranked entries", async () => {
    mock.method(supabase, "from", () =>
      createQueryMock({ data: { id: CHALLENGE_ID } }),
    );
    const rpcMock = mock.method(supabase, "rpc", async () => ({
      data: [
        {
          rank: 1,
          user_id: USER_ID,
          username: "shader_dev",
          avatar_url: null,
          best_code_length: 42,
          best_execution_ms: 8,
          achieved_at: "2026-01-01T00:00:00Z",
          total_count: 1,
        },
      ],
      error: null,
    }));

    const res = await app.request("/api/leaderboard/checkerboard?sortBy=executionMs&order=asc");
    assert.equal(res.status, 200);
    assert.equal(rpcMock.mock.callCount(), 1);
    assert.deepEqual(await res.json(), {
      items: [
        {
          rank: 1,
          userId: USER_ID,
          username: "shader_dev",
          avatarUrl: null,
          bestCodeLength: 42,
          bestExecutionMs: 8,
          achievedAt: "2026-01-01T00:00:00Z",
        },
      ],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    });
  });

  it("GET /api/leaderboard/:slug falls back to exact count on empty page > 1", async () => {
    let fromCall = 0;
    mock.method(supabase, "from", () => {
      fromCall++;
      if (fromCall === 1) {
        return createQueryMock({ data: { id: CHALLENGE_ID } });
      }
      return createQueryMock({ count: 3 });
    });
    mock.method(supabase, "rpc", async () => ({ data: [], error: null }));

    const res = await app.request("/api/leaderboard/checkerboard?page=2&limit=2");
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      items: [],
      total: 3,
      page: 2,
      limit: 2,
      totalPages: 2,
    });
  });

  it("GET /api/leaderboard/:slug returns 404 when challenge does not exist", async () => {
    mock.method(supabase, "from", () => createQueryMock({ data: null }));

    const res = await app.request("/api/leaderboard/missing");
    assert.equal(res.status, 404);
  });

  it("GET /api/leaderboard/:slug returns 400 for invalid query params", async () => {
    const res = await app.request("/api/leaderboard/checkerboard?sortBy=bad");
    assert.equal(res.status, 400);
  });

  it("GET /api/leaderboard/:slug returns 500 on RPC error", async () => {
    mock.method(supabase, "from", () =>
      createQueryMock({ data: { id: CHALLENGE_ID } }),
    );
    mock.method(supabase, "rpc", async () => ({
      data: null,
      error: { message: "rpc boom" },
    }));

    const res = await app.request("/api/leaderboard/checkerboard");
    assert.equal(res.status, 500);
  });

  it("GET /api/leaderboard/:slug caches on miss, serves on hit, invalidates on version bump, and skips caching 404", async () => {
    const store = new Map<string, string>();
    const redisCalls = mockRedisFetch((cmd) => {
      if (cmd[0] === "get") {
        return { result: store.get(String(cmd[1])) ?? null };
      }
      if (cmd[0] === "set") {
        store.set(String(cmd[1]), String(cmd[2]));
        return { result: "OK" };
      }
      return { result: null };
    });

    const fromMock = mock.method(supabase, "from", () =>
      createQueryMock({ data: { id: CHALLENGE_ID } }),
    );
    let bestCodeLength = 42;
    const rpcMock = mock.method(supabase, "rpc", async () => ({
      data: [
        {
          rank: 1,
          user_id: USER_ID,
          username: "shader_dev",
          avatar_url: null,
          best_code_length: bestCodeLength,
          best_execution_ms: 8,
          achieved_at: "2026-01-01T00:00:00Z",
          total_count: 1,
        },
      ],
      error: null,
    }));

    const idKey = "mixiblox:v1:challenges:id:checkerboard";
    const verKey = `mixiblox:v1:leaderboard:ver:${CHALLENGE_ID}`;
    const v0Key = `mixiblox:v1:leaderboard:${CHALLENGE_ID}:0:limit=10&order=asc&page=1&sortBy=executionMs`;
    const v1Key = `mixiblox:v1:leaderboard:${CHALLENGE_ID}:1:limit=10&order=asc&page=1&sortBy=executionMs`;

    const missRes = await app.request(
      "/api/leaderboard/checkerboard?sortBy=executionMs&order=asc",
    );
    assert.equal(missRes.status, 200);
    const missBody = await missRes.json();
    assert.equal(fromMock.mock.callCount(), 1);
    assert.equal(rpcMock.mock.callCount(), 1);
    assert.deepEqual(redisCalls[0], ["get", idKey]);
    assert.equal(redisCalls[1][0], "set");
    assert.equal(redisCalls[1][1], idKey);
    assert.equal(redisCalls[1][3], "ex");
    assert.equal(redisCalls[1][4], 300);
    assert.deepEqual(redisCalls[2], ["get", verKey]);
    assert.deepEqual(redisCalls[3], ["get", v0Key]);
    assert.equal(redisCalls[4][0], "set");
    assert.equal(redisCalls[4][1], v0Key);
    assert.equal(redisCalls[4][3], "ex");
    assert.equal(redisCalls[4][4], 60);

    const callsBeforeHit = redisCalls.length;
    const hitRes = await app.request(
      "/api/leaderboard/checkerboard?sortBy=executionMs&order=asc",
    );
    assert.equal(hitRes.status, 200);
    assert.deepEqual(await hitRes.json(), missBody);
    assert.equal(fromMock.mock.callCount(), 1);
    assert.equal(rpcMock.mock.callCount(), 1);
    assert.deepEqual(redisCalls.slice(callsBeforeHit), [
      ["get", idKey],
      ["get", verKey],
      ["get", v0Key],
    ]);

    // Simulate PASSED submission bumping leaderboard version
    bestCodeLength = 30;
    store.set(verKey, "1");
    const callsBeforeBump = redisCalls.length;
    const freshRes = await app.request(
      "/api/leaderboard/checkerboard?sortBy=executionMs&order=asc",
    );
    assert.equal(freshRes.status, 200);
    const freshBody = (await freshRes.json()) as {
      items: Array<{ bestCodeLength: number }>;
    };
    assert.equal(freshBody.items[0].bestCodeLength, 30);
    assert.equal(fromMock.mock.callCount(), 1);
    assert.equal(rpcMock.mock.callCount(), 2);
    assert.deepEqual(redisCalls.slice(callsBeforeBump, callsBeforeBump + 3), [
      ["get", idKey],
      ["get", verKey],
      ["get", v1Key],
    ]);
    assert.equal(redisCalls[callsBeforeBump + 3][0], "set");
    assert.equal(redisCalls[callsBeforeBump + 3][1], v1Key);
    assert.equal(redisCalls[callsBeforeBump + 3][3], "ex");
    assert.equal(redisCalls[callsBeforeBump + 3][4], 60);

    const callsBeforeWhitespace = redisCalls.length;
    const paddedRes = await app.request("/api/leaderboard/checkerboard%20");
    assert.equal(paddedRes.status, 404);
    assert.equal(fromMock.mock.callCount(), 1);
    assert.deepEqual(redisCalls.slice(callsBeforeWhitespace), []);

    mock.restoreAll();
    const missingFromMock = mock.method(supabase, "from", () =>
      createQueryMock({ data: null }),
    );
    const callsBefore404 = redisCalls.length;
    const missingRes = await app.request("/api/leaderboard/missing");
    assert.equal(missingRes.status, 404);
    assert.equal(missingFromMock.mock.callCount(), 1);
    assert.deepEqual(redisCalls.slice(callsBefore404), [
      ["get", "mixiblox:v1:challenges:id:missing"],
    ]);
  });

  it("GET /api/leaderboard/:slug falls back to database when Redis errors", async () => {
    mockRedisFetch(() => ({ error: "redis down" }));
    const fromMock = mock.method(supabase, "from", () =>
      createQueryMock({ data: { id: CHALLENGE_ID } }),
    );
    const rpcMock = mock.method(supabase, "rpc", async () => ({
      data: [
        {
          rank: 1,
          user_id: USER_ID,
          username: "shader_dev",
          avatar_url: null,
          best_code_length: 42,
          best_execution_ms: 8,
          achieved_at: "2026-01-01T00:00:00Z",
          total_count: 1,
        },
      ],
      error: null,
    }));

    const res = await app.request("/api/leaderboard/checkerboard");
    assert.equal(res.status, 200);
    assert.equal(fromMock.mock.callCount(), 1);
    assert.equal(rpcMock.mock.callCount(), 1);
  });
});

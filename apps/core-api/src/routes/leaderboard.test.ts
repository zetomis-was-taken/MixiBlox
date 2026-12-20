import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { createQueryMock } from "../test-utils.js";
import { app } from "../app.js";
import { supabase } from "../lib/supabase.js";

const CHALLENGE_ID = "11111111-1111-4111-8111-111111111111";
const USER_ID = "22222222-2222-4222-8222-222222222222";

afterEach(() => {
  mock.restoreAll();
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
});

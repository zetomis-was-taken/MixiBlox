import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { createQueryMock, setFetchHandler } from "../test-utils.js";
import { app } from "../app.js";
import { supabase } from "../lib/supabase.js";

process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";

type RedisResponseEntry = { result: unknown } | { error: string };

function mockRedisFetch(
  handler: (command: unknown[]) => RedisResponseEntry,
): unknown[][] {
  const calls: unknown[][] = [];

  setFetchHandler(async (_input, init) => {
    const body = JSON.parse(String(init?.body ?? "[]"));
    const commands = Array.isArray(body[0]) ? body : [body];
    const results = commands.map((command: unknown[]) => {
      calls.push(command);
      return handler(command);
    });

    return new Response(
      JSON.stringify(Array.isArray(body[0]) ? results : results[0]),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

  return calls;
}

const CHALLENGE_1 = {
  id: "11111111-1111-4111-8111-111111111111",
  slug: "hard-one",
  title: "Hard One",
  difficulty: "hard",
  grid_size: 32,
  is_animated: true,
  order_index: 1,
  first_preview_frame: "frame-0",
};

const CHALLENGE_2 = {
  id: "22222222-2222-4222-8222-222222222222",
  slug: "easy-one",
  title: "Easy One",
  difficulty: "easy",
  grid_size: 32,
  is_animated: false,
  order_index: 2,
  first_preview_frame: "easy-frame-0",
};

beforeEach(() => {
  mockRedisFetch((cmd) =>
    cmd[0] === "get" ? { result: null } : { result: "OK" },
  );
});

afterEach(() => {
  mock.restoreAll();
  setFetchHandler(null);
});

describe("Challenges routes", () => {
  it("GET /api/challenges returns paginated challenge summaries", async () => {
    const query = createQueryMock({ data: [CHALLENGE_1, CHALLENGE_2], count: 2 });
    mock.method(supabase, "from", () => query);

    const res = await app.request("/api/challenges?page=1&limit=10");
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      items: [
        {
          id: CHALLENGE_1.id,
          slug: CHALLENGE_1.slug,
          title: CHALLENGE_1.title,
          difficulty: "hard",
          gridSize: 32,
          isAnimated: true,
          previewFrames: ["frame-0"],
          orderIndex: 1,
        },
        {
          id: CHALLENGE_2.id,
          slug: CHALLENGE_2.slug,
          title: CHALLENGE_2.title,
          difficulty: "easy",
          gridSize: 32,
          isAnimated: false,
          previewFrames: ["easy-frame-0"],
          orderIndex: 2,
        },
      ],
      total: 2,
      page: 1,
      limit: 10,
      totalPages: 1,
    });
  });

  it("GET /api/challenges sorts by custom difficulty rank", async () => {
    mock.method(supabase, "from", () =>
      createQueryMock({ data: [CHALLENGE_1, CHALLENGE_2] }),
    );

    const res = await app.request("/api/challenges?sortBy=difficulty&order=asc");
    assert.equal(res.status, 200);
    const body = (await res.json()) as { items: Array<{ slug: string }> };
    assert.deepEqual(
      body.items.map((item) => item.slug),
      ["easy-one", "hard-one"],
    );
  });

  it("GET /api/challenges returns 400 for invalid query params", async () => {
    const res = await app.request("/api/challenges?page=0&sortBy=invalid");
    assert.equal(res.status, 400);
    const body = (await res.json()) as { code: string; details?: unknown[] };
    assert.equal(body.code, "BAD_REQUEST");
    assert.ok(Array.isArray(body.details) && body.details.length > 0);
  });

  it("GET /api/challenges/:slug returns detail or 404", async () => {
    const { first_preview_frame: _ignored, ...challenge2Base } = CHALLENGE_2;
    mock.method(supabase, "from", () =>
      createQueryMock({
        data: {
          ...challenge2Base,
          preview_frames: ["frame-0", "frame-1"],
        },
      }),
    );

    const foundRes = await app.request("/api/challenges/easy-one");
    assert.equal(foundRes.status, 200);
    const found = (await foundRes.json()) as {
      slug: string;
      previewFrames: string[];
    };
    assert.equal(found.slug, "easy-one");
    assert.equal("referenceLua" in found, false);
    assert.deepEqual(found.previewFrames, ["frame-0", "frame-1"]);

    mock.restoreAll();
    mock.method(supabase, "from", () => createQueryMock({ data: null }));

    const missingRes = await app.request("/api/challenges/does-not-exist");
    assert.equal(missingRes.status, 404);
  });

  it("GET /api/challenges returns 500 on database error", async () => {
    mock.method(supabase, "from", () =>
      createQueryMock({ error: { message: "db failure" } }),
    );

    const res = await app.request("/api/challenges");
    assert.equal(res.status, 500);
  });

  it("GET /api/challenges caches on miss and serves from cache on hit", async () => {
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

    const query = createQueryMock({ data: [CHALLENGE_1], count: 1 });
    const fromMock = mock.method(supabase, "from", () => query);

    const missRes = await app.request("/api/challenges?page=1&limit=10");
    assert.equal(missRes.status, 200);
    const missBody = await missRes.json();
    assert.equal(fromMock.mock.callCount(), 1);
    const expectedKey =
      "mixiblox:v1:challenges:list:limit=10&order=asc&page=1&sortBy=orderIndex";
    assert.deepEqual(redisCalls[0], ["get", expectedKey]);
    assert.equal(redisCalls[1][0], "set");
    assert.equal(redisCalls[1][1], expectedKey);
    assert.equal(redisCalls[1][3], "ex");
    assert.equal(redisCalls[1][4], 300);

    const hitRes = await app.request("/api/challenges?page=1&limit=10");
    assert.equal(hitRes.status, 200);
    assert.deepEqual(await hitRes.json(), missBody);
    assert.equal(fromMock.mock.callCount(), 1);
  });

  it("GET /api/challenges/:slug caches on miss, serves on hit, and skips caching 404", async () => {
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

    const { first_preview_frame: _ignored, ...challenge2Base } = CHALLENGE_2;
    const fromMock = mock.method(supabase, "from", () =>
      createQueryMock({
        data: {
          ...challenge2Base,
          preview_frames: ["frame-0", "frame-1"],
        },
      }),
    );

    const missRes = await app.request("/api/challenges/easy-one");
    assert.equal(missRes.status, 200);
    const missBody = await missRes.json();
    assert.equal(fromMock.mock.callCount(), 1);
    assert.equal(redisCalls[1][0], "set");
    assert.equal(redisCalls[1][1], "mixiblox:v1:challenges:detail:easy-one");
    assert.equal(redisCalls[1][3], "ex");
    assert.equal(redisCalls[1][4], 300);

    const hitRes = await app.request("/api/challenges/easy-one");
    assert.equal(hitRes.status, 200);
    assert.deepEqual(await hitRes.json(), missBody);
    assert.equal(fromMock.mock.callCount(), 1);

    mock.restoreAll();
    const missingFromMock = mock.method(supabase, "from", () =>
      createQueryMock({ data: null }),
    );
    const callsBefore404 = redisCalls.length;
    const missingRes = await app.request("/api/challenges/does-not-exist");
    assert.equal(missingRes.status, 404);
    assert.equal(missingFromMock.mock.callCount(), 1);
    assert.deepEqual(redisCalls.slice(callsBefore404), [
      ["get", "mixiblox:v1:challenges:detail:does-not-exist"],
    ]);
  });

  it("GET /api/challenges falls back to database when Redis errors", async () => {
    mockRedisFetch(() => ({ error: "redis down" }));
    const query = createQueryMock({ data: [CHALLENGE_2], count: 1 });
    const fromMock = mock.method(supabase, "from", () => query);

    const res = await app.request("/api/challenges?page=1&limit=10");
    assert.equal(res.status, 200);
    assert.equal(fromMock.mock.callCount(), 1);
    const body = (await res.json()) as { items: Array<{ slug: string }> };
    assert.deepEqual(
      body.items.map((item) => item.slug),
      ["easy-one"],
    );
  });
});

import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { createQueryMock, setFetchHandler, signTestJwt } from "../test-utils.js";
import { app } from "../app.js";
import { supabase } from "../lib/supabase.js";

const USER_ID = "11111111-1111-4111-8111-111111111111";
const CHALLENGE_ID = "22222222-2222-4222-8222-222222222222";
const SUBMISSION_ID = "33333333-3333-4333-8333-333333333333";

const SUMMARY_ROW = {
  id: SUBMISSION_ID,
  user_id: USER_ID,
  challenge_id: CHALLENGE_ID,
  code_length: 35,
  status: "PASSED",
  match_percent: 100,
  execution_ms: 12,
  error_message: null,
  created_at: "2026-01-01T00:00:00Z",
  challenges: {
    title: "Checkerboard",
    slug: "checkerboard",
  },
};

const origNodeEnv = process.env.NODE_ENV;
const origJudgeUrl = process.env.JUDGE_WORKER_URL;
const origQstashToken = process.env.QSTASH_TOKEN;

async function authHeaders() {
  const token = await signTestJwt({ sub: USER_ID });
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

afterEach(() => {
  mock.restoreAll();
  setFetchHandler(null);
  process.env.NODE_ENV = origNodeEnv;
  if (origJudgeUrl === undefined) delete process.env.JUDGE_WORKER_URL;
  else process.env.JUDGE_WORKER_URL = origJudgeUrl;
  if (origQstashToken === undefined) delete process.env.QSTASH_TOKEN;
  else process.env.QSTASH_TOKEN = origQstashToken;
});

describe("Submissions routes", () => {
  it("requires authentication on all submission endpoints", async () => {
    assert.equal((await app.request("/api/submissions")).status, 401);
    assert.equal((await app.request(`/api/submissions/${SUBMISSION_ID}`)).status, 401);
    assert.equal(
      (
        await app.request("/api/submissions", {
          method: "POST",
          body: JSON.stringify({ challengeId: CHALLENGE_ID, luaCode: "return 0" }),
        })
      ).status,
      401,
    );
  });

  it("GET /api/submissions returns paginated summaries with filters and sorting", async () => {
    const query = createQueryMock({ data: [SUMMARY_ROW], count: 1 });
    mock.method(supabase, "from", () => query);

    const res = await app.request(
      `/api/submissions?page=1&limit=5&challengeId=${CHALLENGE_ID}&status=PASSED&sortBy=executionMs&order=asc`,
      { headers: await authHeaders() },
    );

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      items: [
        {
          id: SUBMISSION_ID,
          userId: USER_ID,
          challengeId: CHALLENGE_ID,
          challengeTitle: "Checkerboard",
          challengeSlug: "checkerboard",
          codeLength: 35,
          status: "PASSED",
          matchPercent: 100,
          executionMs: 12,
          errorMessage: null,
          createdAt: "2026-01-01T00:00:00Z",
        },
      ],
      total: 1,
      page: 1,
      limit: 5,
      totalPages: 1,
    });

    const eqCalls = query.calls.filter((c) => c.method === "eq");
    assert.deepEqual(
      eqCalls.map((c) => c.args),
      [
        ["user_id", USER_ID],
        ["challenge_id", CHALLENGE_ID],
        ["status", "PASSED"],
      ],
    );

    const orderCalls = query.calls.filter((c) => c.method === "order");
    assert.deepEqual(
      orderCalls.map((c) => c.args),
      [
        ["execution_ms", { ascending: true, nullsFirst: false }],
        ["created_at", { ascending: false }],
        ["id", { ascending: false }],
      ],
    );
  });

  it("GET /api/submissions returns 400 for invalid query params", async () => {
    const res = await app.request("/api/submissions?status=INVALID&challengeId=nope", {
      headers: await authHeaders(),
    });
    assert.equal(res.status, 400);
  });

  it("GET /api/submissions/:id returns 404 for invalid UUID without querying DB", async () => {
    const fromMock = mock.method(supabase, "from", () => createQueryMock({ data: null }));

    const res = await app.request("/api/submissions/not-a-uuid", {
      headers: await authHeaders(),
    });
    assert.equal(res.status, 404);
    assert.equal(fromMock.mock.callCount(), 0);
  });

  it("GET /api/submissions/:id returns submission detail scoped to current user or 404", async () => {
    const detailQuery = createQueryMock({
      data: {
        ...SUMMARY_ROW,
        lua_code: "function main(x, y, t) return 1 end",
      },
    });
    mock.method(supabase, "from", () => detailQuery);

    const okRes = await app.request(`/api/submissions/${SUBMISSION_ID}`, {
      headers: await authHeaders(),
    });
    assert.equal(okRes.status, 200);
    assert.deepEqual(await okRes.json(), {
      id: SUBMISSION_ID,
      userId: USER_ID,
      challengeId: CHALLENGE_ID,
      challengeTitle: "Checkerboard",
      challengeSlug: "checkerboard",
      luaCode: "function main(x, y, t) return 1 end",
      codeLength: 35,
      status: "PASSED",
      matchPercent: 100,
      executionMs: 12,
      errorMessage: null,
      createdAt: "2026-01-01T00:00:00Z",
    });

    const eqCalls = detailQuery.calls.filter((c) => c.method === "eq");
    assert.deepEqual(
      eqCalls.map((c) => c.args),
      [
        ["id", SUBMISSION_ID],
        ["user_id", USER_ID],
      ],
    );

    mock.restoreAll();
    mock.method(supabase, "from", () => createQueryMock({ data: null }));
    const missingRes = await app.request(`/api/submissions/${SUBMISSION_ID}`, {
      headers: await authHeaders(),
    });
    assert.equal(missingRes.status, 404);
  });

  it("POST /api/submissions validates payload, checks challenge, stores UTF-8 byte length, and dispatches", async () => {
    const badRes = await app.request("/api/submissions", {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({ challengeId: CHALLENGE_ID, luaCode: "   " }),
    });
    assert.equal(badRes.status, 400);

    mock.method(supabase, "from", () => createQueryMock({ data: null }));
    const missingChallenge = await app.request("/api/submissions", {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({
        challengeId: CHALLENGE_ID,
        luaCode: "function main() return 0 end",
      }),
    });
    assert.equal(missingChallenge.status, 404);

    mock.restoreAll();
    process.env.NODE_ENV = "development";
    let dispatchedUrl = "";
    setFetchHandler(async (input) => {
      dispatchedUrl = String(input);
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    });

    const insertQuery = createQueryMock({
      data: { id: SUBMISSION_ID, status: "PENDING" },
    });
    let fromCall = 0;
    mock.method(supabase, "from", () => {
      fromCall++;
      if (fromCall === 1) {
        return createQueryMock({ data: { id: CHALLENGE_ID } });
      }
      return insertQuery;
    });

    const luaCode = "-- 😀\nfunction main() return 0 end";
    const okRes = await app.request("/api/submissions", {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({ challengeId: CHALLENGE_ID, luaCode }),
    });
    assert.equal(okRes.status, 202);
    assert.deepEqual(await okRes.json(), { id: SUBMISSION_ID, status: "PENDING" });

    const insertCall = insertQuery.calls.find((c) => c.method === "insert");
    assert.ok(insertCall);
    const inserted = insertCall.args[0] as { code_length: number; user_id: string };
    assert.equal(inserted.user_id, USER_ID);
    assert.equal(inserted.code_length, new TextEncoder().encode(luaCode).length);
    assert.equal(dispatchedUrl, "http://localhost:4001/grade");
  });

  it("POST /api/submissions marks submission ERROR when dispatch throws", async () => {
    process.env.NODE_ENV = "production";
    delete process.env.JUDGE_WORKER_URL;
    delete process.env.QSTASH_TOKEN;

    const errorUpdateQuery = createQueryMock({ error: null });
    let fromCall = 0;
    mock.method(supabase, "from", () => {
      fromCall++;
      if (fromCall === 1) return createQueryMock({ data: { id: CHALLENGE_ID } });
      if (fromCall === 2) {
        return createQueryMock({ data: { id: SUBMISSION_ID, status: "PENDING" } });
      }
      return errorUpdateQuery;
    });

    const res = await app.request("/api/submissions", {
      method: "POST",
      headers: await authHeaders(),
      body: JSON.stringify({
        challengeId: CHALLENGE_ID,
        luaCode: "function main() return 0 end",
      }),
    });
    assert.equal(res.status, 500);
    const updateCall = errorUpdateQuery.calls.find((c) => c.method === "update");
    assert.ok(updateCall);
    assert.equal((updateCall.args[0] as { status: string }).status, "ERROR");
  });
});

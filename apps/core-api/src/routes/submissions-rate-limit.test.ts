import assert from "node:assert/strict";
import { after, afterEach, describe, it, mock } from "node:test";
import {
  createQueryMock,
  setFetchHandler,
  signTestJwt,
  type RedisResponseEntry,
} from "../test-utils.js";
import { app } from "../app.js";
import { supabase } from "../lib/supabase.js";

const CHALLENGE_ID = "22222222-2222-4222-8222-222222222222";
const SUBMISSION_ID = "33333333-3333-4333-8333-333333333333";

const USER_BLOCKED = "44444444-4444-4444-8444-444444444444";
const USER_ALLOWED = "55555555-5555-4555-8555-555555555555";
const USER_FAIL_OPEN = "66666666-6666-4666-8666-666666666666";
const USER_ISOLATED_A = "77777777-7777-4777-8777-777777777777";
const USER_ISOLATED_B = "88888888-8888-4888-8888-888888888888";

const origNodeEnv = process.env.NODE_ENV;
const origUrl = process.env.UPSTASH_REDIS_REST_URL;
const origToken = process.env.UPSTASH_REDIS_REST_TOKEN;
process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";

after(() => {
  if (origUrl === undefined) delete process.env.UPSTASH_REDIS_REST_URL;
  else process.env.UPSTASH_REDIS_REST_URL = origUrl;
  if (origToken === undefined) delete process.env.UPSTASH_REDIS_REST_TOKEN;
  else process.env.UPSTASH_REDIS_REST_TOKEN = origToken;
});

afterEach(() => {
  mock.restoreAll();
  setFetchHandler(null);
  process.env.NODE_ENV = origNodeEnv;
});

function mockRedisAndJudgeFetch(
  handler: (command: unknown[]) => RedisResponseEntry,
): unknown[][] {
  const calls: unknown[][] = [];

  setFetchHandler(async (input, init) => {
    const url =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.toString()
          : input.url;

    if (url === "http://localhost:4001/grade") {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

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

function mockSubmissionDb() {
  let fromCall = 0;
  return mock.method(supabase, "from", () => {
    fromCall++;
    if (fromCall === 1) {
      return createQueryMock({ data: { id: CHALLENGE_ID } });
    }
    return createQueryMock({ data: { id: SUBMISSION_ID, status: "PENDING" } });
  });
}

function assertResetHeaderInSeconds(res: Response) {
  const reset = Number(res.headers.get("X-RateLimit-Reset"));
  const nowSec = Math.floor(Date.now() / 1000);
  assert.ok(Number.isInteger(reset));
  assert.ok(reset >= nowSec && reset <= nowSec + 61);
}

async function postSubmission(userId: string) {
  const token = await signTestJwt({ sub: userId });
  return app.request("/api/submissions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      challengeId: CHALLENGE_ID,
      luaCode: "function main() return 0 end",
    }),
  });
}

describe("POST /api/submissions rate limiting", () => {
  it("returns 429 with Retry-After and X-RateLimit-Reset in seconds, skipping DB", async () => {
    const calls = mockRedisAndJudgeFetch(() => ({ result: [-1, 5] }));
    const fromMock = mock.method(supabase, "from", () => {
      throw new Error("DB should not be called");
    });

    const res = await postSubmission(USER_BLOCKED);

    assert.equal(res.status, 429);
    const retryAfter = Number(res.headers.get("Retry-After"));
    assert.ok(Number.isInteger(retryAfter) && retryAfter >= 1 && retryAfter <= 60);
    assert.equal(res.headers.get("X-RateLimit-Limit"), "5");
    assert.equal(res.headers.get("X-RateLimit-Remaining"), "0");
    assertResetHeaderInSeconds(res);
    assert.equal(fromMock.mock.callCount(), 0);
    assert.ok(calls.length >= 1);
    assert.ok(
      JSON.stringify(calls[0]).includes(
        `mixiblox:v1:rl:submissions:${USER_BLOCKED}`,
      ),
    );
    const body = (await res.json()) as { code: string };
    assert.equal(body.code, "TOO_MANY_REQUESTS");
  });

  it("allows requests under the limit and sets X-RateLimit headers in seconds", async () => {
    process.env.NODE_ENV = "development";
    mockRedisAndJudgeFetch((cmd) => {
      if (cmd[0] === "get") return { result: null };
      if (cmd[0] === "set") return { result: "OK" };
      return { result: [4, 5] };
    });
    const fromMock = mockSubmissionDb();

    const res = await postSubmission(USER_ALLOWED);

    assert.equal(res.status, 202);
    assert.equal(res.headers.get("X-RateLimit-Limit"), "5");
    assert.equal(res.headers.get("X-RateLimit-Remaining"), "4");
    assertResetHeaderInSeconds(res);
    assert.equal(res.headers.get("Retry-After"), null);
    assert.equal(fromMock.mock.callCount(), 2);
  });

  it("fails open and accepts submission when Redis errors", async () => {
    process.env.NODE_ENV = "development";
    mockRedisAndJudgeFetch(() => ({ error: "redis down" }));
    const fromMock = mockSubmissionDb();

    const res = await postSubmission(USER_FAIL_OPEN);

    assert.equal(res.status, 202);
    assert.equal(res.headers.get("X-RateLimit-Limit"), null);
    assert.equal(fromMock.mock.callCount(), 2);
  });

  it("isolates rate limit buckets per user", async () => {
    process.env.NODE_ENV = "development";
    const calls = mockRedisAndJudgeFetch((cmd) => {
      if (cmd[0] === "get") return { result: null };
      if (cmd[0] === "set") return { result: "OK" };
      const key = JSON.stringify(cmd);
      if (key.includes(USER_ISOLATED_A)) {
        return { result: [-1, 5] };
      }
      return { result: [4, 5] };
    });
    mockSubmissionDb();

    const blockedRes = await postSubmission(USER_ISOLATED_A);
    assert.equal(blockedRes.status, 429);

    const allowedRes = await postSubmission(USER_ISOLATED_B);
    assert.equal(allowedRes.status, 202);

    const serialized = JSON.stringify(calls);
    assert.ok(serialized.includes(`mixiblox:v1:rl:submissions:${USER_ISOLATED_A}`));
    assert.ok(serialized.includes(`mixiblox:v1:rl:submissions:${USER_ISOLATED_B}`));
  });

  it("returns 401 without calling Redis when unauthenticated", async () => {
    const calls = mockRedisAndJudgeFetch(() => ({ result: [4, 5] }));

    const res = await app.request("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        challengeId: CHALLENGE_ID,
        luaCode: "function main() return 0 end",
      }),
    });

    assert.equal(res.status, 401);
    assert.equal(calls.length, 0);
  });

  it("exposes Retry-After and X-RateLimit-* headers via CORS", async () => {
    const res = await app.request("/api/submissions", {
      method: "OPTIONS",
      headers: { Origin: "http://localhost:5173" },
    });

    const exposed = (res.headers.get("Access-Control-Expose-Headers") ?? "")
      .split(",")
      .map((h) => h.trim());
    for (const header of [
      "Retry-After",
      "X-RateLimit-Limit",
      "X-RateLimit-Remaining",
      "X-RateLimit-Reset",
    ]) {
      assert.ok(exposed.includes(header), `Expected ${header} in ${exposed}`);
    }
  });
});

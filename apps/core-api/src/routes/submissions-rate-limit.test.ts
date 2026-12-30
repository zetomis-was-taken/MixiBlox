import assert from "node:assert/strict";
import { after, afterEach, describe, it, mock } from "node:test";
import {
  mockRedisFetch,
  setFetchHandler,
  signTestJwt,
} from "../test-utils.js";
import { app } from "../app.js";
import { supabase } from "../lib/supabase.js";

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
});

describe("POST /api/submissions rate limiting", () => {
  it("returns 429 with Retry-After and skips DB when rate limit is exceeded", async () => {
    const calls = mockRedisFetch(() => ({ result: [-1, 5] }));
    const fromMock = mock.method(supabase, "from", () => {
      throw new Error("DB should not be called");
    });

    const token = await signTestJwt({
      sub: "44444444-4444-4444-8444-444444444444",
    });
    const res = await app.request("/api/submissions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        challengeId: "22222222-2222-4222-8222-222222222222",
        luaCode: "function main() return 0 end",
      }),
    });

    assert.equal(res.status, 429);
    assert.ok(Number(res.headers.get("Retry-After")) >= 1);
    assert.equal(res.headers.get("X-RateLimit-Limit"), "5");
    assert.equal(res.headers.get("X-RateLimit-Remaining"), "0");
    assert.equal(fromMock.mock.callCount(), 0);
    assert.ok(calls.length >= 1);
    assert.ok(
      JSON.stringify(calls[0]).includes(
        "mixiblox:v1:rl:submissions:44444444-4444-4444-8444-444444444444",
      ),
    );
    const body = (await res.json()) as { code: string };
    assert.equal(body.code, "TOO_MANY_REQUESTS");
  });
});

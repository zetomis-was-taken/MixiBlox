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

function encodeTestFrame(
  pixelFn: (x: number, y: number) => number,
  gridSize = 32,
): string {
  const packed = new Uint8Array((gridSize * gridSize) / 2);
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x += 2) {
      const i = (y * gridSize + x) / 2;
      packed[i] =
        ((pixelFn(x, y) & 0x0f) << 4) | (pixelFn(x + 1, y) & 0x0f);
    }
  }
  return Buffer.from(packed).toString("base64");
}

const SUBMISSION_ID = "11111111-1111-4111-8111-111111111111";
const CHALLENGE_ID = "22222222-2222-4222-8222-222222222222";
const origNodeEnv = process.env.NODE_ENV;

beforeEach(() => {
  process.env.NODE_ENV = "development";
  mockRedisFetch((cmd) => {
    if (cmd[0] === "get") return { result: null };
    if (cmd[0] === "incr") return { result: 1 };
    return { result: "OK" };
  });
});

afterEach(() => {
  mock.restoreAll();
  setFetchHandler(null);
  process.env.NODE_ENV = origNodeEnv;
});

function postGrade(body: string) {
  return app.request("/grade", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

describe("POST /grade", () => {
  it("returns 400 for invalid JSON or invalid payload", async () => {
    assert.equal((await postGrade("not-json")).status, 400);
    assert.equal(
      (await postGrade(JSON.stringify({ submissionId: "not-a-uuid" }))).status,
      400,
    );
  });

  it("returns 404 when submission or challenge is not found", async () => {
    mock.method(supabase, "from", () => createQueryMock({ data: null }));
    assert.equal(
      (await postGrade(JSON.stringify({ submissionId: SUBMISSION_ID }))).status,
      404,
    );

    mock.restoreAll();
    let call = 0;
    mock.method(supabase, "from", () => {
      call++;
      if (call === 1) {
        return createQueryMock({
          data: {
            id: SUBMISSION_ID,
            challenge_id: CHALLENGE_ID,
            lua_code: "function main() return 1 end",
            status: "PENDING",
          },
        });
      }
      return createQueryMock({ data: null });
    });

    assert.equal(
      (await postGrade(JSON.stringify({ submissionId: SUBMISSION_ID }))).status,
      404,
    );
  });

  it("short-circuits idempotently when submission is already graded", async () => {
    mock.method(supabase, "from", () =>
      createQueryMock({
        data: {
          id: SUBMISSION_ID,
          challenge_id: CHALLENGE_ID,
          lua_code: "function main() return 1 end",
          status: "PASSED",
        },
      }),
    );
    const rpcMock = mock.method(supabase, "rpc", async () => ({
      data: null,
      error: null,
    }));

    const res = await postGrade(JSON.stringify({ submissionId: SUBMISSION_ID }));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      ok: true,
      submissionId: SUBMISSION_ID,
      status: "PASSED",
    });
    assert.equal(rpcMock.mock.callCount(), 0);
  });

  it("grades a matching shader as PASSED with 100% match", async () => {
    let call = 0;
    mock.method(supabase, "from", () => {
      call++;
      if (call === 1) {
        return createQueryMock({
          data: {
            id: SUBMISSION_ID,
            challenge_id: CHALLENGE_ID,
            lua_code: "function main(x, y, t) return (x + y) % 2 end",
            status: "PENDING",
          },
        });
      }
      return createQueryMock({
        data: {
          id: CHALLENGE_ID,
          test_timestamps: [0],
          test_frames: [encodeTestFrame((x, y) => (x + y) % 2)],
        },
      });
    });

    let rpcArgs: Record<string, unknown> | undefined;
    mock.method(supabase, "rpc", async (_fn: string, params: Record<string, unknown>) => {
      rpcArgs = params;
      return { data: null, error: null };
    });

    const res = await postGrade(JSON.stringify({ submissionId: SUBMISSION_ID }));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      ok: true,
      submissionId: SUBMISSION_ID,
      status: "PASSED",
    });
    assert.equal(rpcArgs?.p_submission_id, SUBMISSION_ID);
    assert.equal(rpcArgs?.p_status, "PASSED");
    assert.equal(rpcArgs?.p_match_percent, 100);
    assert.equal(typeof rpcArgs?.p_execution_ms, "number");
    assert.equal(rpcArgs?.p_error_message, null);
  });

  it("grades a partially matching shader as FAILED with exact matchPercent", async () => {
    let call = 0;
    mock.method(supabase, "from", () => {
      call++;
      if (call === 1) {
        return createQueryMock({
          data: {
            id: SUBMISSION_ID,
            challenge_id: CHALLENGE_ID,
            lua_code: "function main(x, y, t) if x < 16 then return 1 else return 0 end end",
            status: "PENDING",
          },
        });
      }
      return createQueryMock({
        data: {
          id: CHALLENGE_ID,
          test_timestamps: [0],
          test_frames: [encodeTestFrame(() => 1)],
        },
      });
    });

    let rpcArgs: Record<string, unknown> | undefined;
    mock.method(supabase, "rpc", async (_fn: string, params: Record<string, unknown>) => {
      rpcArgs = params;
      return { data: null, error: null };
    });

    const res = await postGrade(JSON.stringify({ submissionId: SUBMISSION_ID }));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      ok: true,
      submissionId: SUBMISSION_ID,
      status: "FAILED",
    });
    assert.equal(rpcArgs?.p_status, "FAILED");
    assert.equal(rpcArgs?.p_match_percent, 50);
  });

  it("grades broken user Lua as ERROR and returns 500 if finalize RPC fails", async () => {
    let call = 0;
    mock.method(supabase, "from", () => {
      call++;
      if (call === 1) {
        return createQueryMock({
          data: {
            id: SUBMISSION_ID,
            challenge_id: CHALLENGE_ID,
            lua_code: "function main( broken",
            status: "PENDING",
          },
        });
      }
      return createQueryMock({
        data: {
          id: CHALLENGE_ID,
          test_timestamps: [0],
          test_frames: [encodeTestFrame(() => 0)],
        },
      });
    });

    let rpcArgs: Record<string, unknown> | undefined;
    mock.method(supabase, "rpc", async (_fn: string, params: Record<string, unknown>) => {
      rpcArgs = params;
      return { data: null, error: null };
    });

    const errRes = await postGrade(JSON.stringify({ submissionId: SUBMISSION_ID }));
    assert.equal(errRes.status, 200);
    assert.equal(rpcArgs?.p_status, "ERROR");
    assert.equal(typeof rpcArgs?.p_error_message, "string");

    mock.restoreAll();
    call = 0;
    mock.method(supabase, "from", () => {
      call++;
      if (call === 1) {
        return createQueryMock({
          data: {
            id: SUBMISSION_ID,
            challenge_id: CHALLENGE_ID,
            lua_code: "function main() return 0 end",
            status: "PENDING",
          },
        });
      }
      return createQueryMock({
        data: {
          id: CHALLENGE_ID,
          test_timestamps: [0],
          test_frames: [encodeTestFrame(() => 0)],
        },
      });
    });
    mock.method(supabase, "rpc", async () => ({
      data: null,
      error: { message: "rpc write failed" },
    }));

    const failSaveRes = await postGrade(JSON.stringify({ submissionId: SUBMISSION_ID }));
    assert.equal(failSaveRes.status, 500);
  });

  it("grades as ERROR when test_frames is empty or mismatched with test_timestamps", async () => {
    for (const testFrames of [[], [encodeTestFrame(() => 0)]]) {
      mock.restoreAll();
      let call = 0;
      mock.method(supabase, "from", () => {
        call++;
        if (call === 1) {
          return createQueryMock({
            data: {
              id: SUBMISSION_ID,
              challenge_id: CHALLENGE_ID,
              lua_code: "function main() return 0 end",
              status: "PENDING",
            },
          });
        }
        return createQueryMock({
          data: {
            id: CHALLENGE_ID,
            test_timestamps: [0, 1],
            test_frames: testFrames,
          },
        });
      });

      let rpcArgs: Record<string, unknown> | undefined;
      mock.method(supabase, "rpc", async (_fn: string, params: Record<string, unknown>) => {
        rpcArgs = params;
        return { data: null, error: null };
      });

      const res = await postGrade(JSON.stringify({ submissionId: SUBMISSION_ID }));
      assert.equal(res.status, 200);
      assert.deepEqual(await res.json(), {
        ok: true,
        submissionId: SUBMISSION_ID,
        status: "ERROR",
      });
      assert.equal(rpcArgs?.p_status, "ERROR");
      assert.equal(typeof rpcArgs?.p_error_message, "string");
    }
  });

  it("grades a non-32x32 challenge using challenge.grid_size", async () => {
    let call = 0;
    mock.method(supabase, "from", () => {
      call++;
      if (call === 1) {
        return createQueryMock({
          data: {
            id: SUBMISSION_ID,
            challenge_id: CHALLENGE_ID,
            lua_code:
              "assert(W == 16 and H == 16) function main(x, y) return (x + y) % 2 end",
            status: "PENDING",
          },
        });
      }
      return createQueryMock({
        data: {
          id: CHALLENGE_ID,
          grid_size: 16,
          test_timestamps: [0],
          test_frames: [encodeTestFrame((x, y) => (x + y) % 2, 16)],
        },
      });
    });

    let rpcArgs: Record<string, unknown> | undefined;
    mock.method(supabase, "rpc", async (_fn: string, params: Record<string, unknown>) => {
      rpcArgs = params;
      return { data: null, error: null };
    });

    const res = await postGrade(JSON.stringify({ submissionId: SUBMISSION_ID }));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      ok: true,
      submissionId: SUBMISSION_ID,
      status: "PASSED",
    });
    assert.equal(rpcArgs?.p_status, "PASSED");
    assert.equal(rpcArgs?.p_match_percent, 100);
  });

  it("caches challenge on miss, serves on hit, and increments leaderboard version on PASSED", async () => {
    const store = new Map<string, string>();
    const redisCalls = mockRedisFetch((cmd) => {
      if (cmd[0] === "get") {
        return { result: store.get(String(cmd[1])) ?? null };
      }
      if (cmd[0] === "set") {
        store.set(String(cmd[1]), String(cmd[2]));
        return { result: "OK" };
      }
      if (cmd[0] === "incr") {
        const next = Number(store.get(String(cmd[1])) ?? "0") + 1;
        store.set(String(cmd[1]), String(next));
        return { result: next };
      }
      return { result: null };
    });

    const submissionRow = {
      id: SUBMISSION_ID,
      challenge_id: CHALLENGE_ID,
      lua_code: "function main(x, y, t) return (x + y) % 2 end",
      status: "PENDING",
    };
    const challengeRow = {
      grid_size: 32,
      test_timestamps: [0],
      test_frames: [encodeTestFrame((x, y) => (x + y) % 2)],
    };

    const fromMock = mock.method(supabase, "from", (table: string) =>
      createQueryMock({
        data: table === "submissions" ? submissionRow : challengeRow,
      }),
    );
    mock.method(supabase, "rpc", async () => ({ data: null, error: null }));

    const expectedChallengeKey = `mixiblox:v1:challenges:judge:${CHALLENGE_ID}`;
    const expectedVerKey = `mixiblox:v1:leaderboard:ver:${CHALLENGE_ID}`;

    const missRes = await postGrade(
      JSON.stringify({ submissionId: SUBMISSION_ID }),
    );
    assert.equal(missRes.status, 200);
    assert.equal(fromMock.mock.callCount(), 2);
    assert.deepEqual(redisCalls[0], ["get", expectedChallengeKey]);
    assert.equal(redisCalls[1][0], "set");
    assert.equal(redisCalls[1][1], expectedChallengeKey);
    assert.equal(redisCalls[1][3], "ex");
    assert.equal(redisCalls[1][4], 300);
    assert.deepEqual(redisCalls[2], ["incr", expectedVerKey]);

    const callsBeforeHit = redisCalls.length;
    const hitRes = await postGrade(
      JSON.stringify({ submissionId: SUBMISSION_ID }),
    );
    assert.equal(hitRes.status, 200);
    assert.equal(fromMock.mock.callCount(), 3);
    assert.deepEqual(redisCalls.slice(callsBeforeHit), [
      ["get", expectedChallengeKey],
      ["incr", expectedVerKey],
    ]);
  });

  it("does not cache 404 challenge or DB 500 error, and skips incr on FAILED", async () => {
    const redisCalls = mockRedisFetch((cmd) => {
      if (cmd[0] === "get") return { result: null };
      if (cmd[0] === "incr") return { result: 1 };
      return { result: "OK" };
    });

    const expectedChallengeKey = `mixiblox:v1:challenges:judge:${CHALLENGE_ID}`;

    // 404 challenge
    mock.method(supabase, "from", (table: string) =>
      createQueryMock({
        data:
          table === "submissions"
            ? {
                id: SUBMISSION_ID,
                challenge_id: CHALLENGE_ID,
                lua_code: "function main() return 0 end",
                status: "PENDING",
              }
            : null,
      }),
    );
    const notFoundRes = await postGrade(
      JSON.stringify({ submissionId: SUBMISSION_ID }),
    );
    assert.equal(notFoundRes.status, 404);
    assert.deepEqual(redisCalls, [["get", expectedChallengeKey]]);

    // DB 500 error
    mock.restoreAll();
    const callsBeforeErr = redisCalls.length;
    mock.method(supabase, "from", (table: string) =>
      table === "submissions"
        ? createQueryMock({
            data: {
              id: SUBMISSION_ID,
              challenge_id: CHALLENGE_ID,
              lua_code: "function main() return 0 end",
              status: "PENDING",
            },
          })
        : createQueryMock({ error: { message: "challenge db down" } }),
    );
    const errRes = await postGrade(
      JSON.stringify({ submissionId: SUBMISSION_ID }),
    );
    assert.equal(errRes.status, 500);
    assert.deepEqual(redisCalls.slice(callsBeforeErr), [
      ["get", expectedChallengeKey],
    ]);

    // FAILED submission does not call incr
    mock.restoreAll();
    const callsBeforeFail = redisCalls.length;
    mock.method(supabase, "from", (table: string) =>
      createQueryMock({
        data:
          table === "submissions"
            ? {
                id: SUBMISSION_ID,
                challenge_id: CHALLENGE_ID,
                lua_code: "function main() return 0 end",
                status: "PENDING",
              }
            : {
                grid_size: 32,
                test_timestamps: [0],
                test_frames: [encodeTestFrame(() => 1)],
              },
      }),
    );
    mock.method(supabase, "rpc", async () => ({ data: null, error: null }));
    const failRes = await postGrade(
      JSON.stringify({ submissionId: SUBMISSION_ID }),
    );
    assert.equal(failRes.status, 200);
    const failCalls = redisCalls.slice(callsBeforeFail);
    assert.equal(failCalls[0][0], "get");
    assert.equal(failCalls[1][0], "set");
    assert.equal(failCalls.length, 2);
  });

  it("fails open to database when Redis errors during grading", async () => {
    mockRedisFetch(() => ({ error: "redis down" }));
    const fromMock = mock.method(supabase, "from", (table: string) =>
      createQueryMock({
        data:
          table === "submissions"
            ? {
                id: SUBMISSION_ID,
                challenge_id: CHALLENGE_ID,
                lua_code: "function main(x, y, t) return (x + y) % 2 end",
                status: "PENDING",
              }
            : {
                grid_size: 32,
                test_timestamps: [0],
                test_frames: [encodeTestFrame((x, y) => (x + y) % 2)],
              },
      }),
    );
    mock.method(supabase, "rpc", async () => ({ data: null, error: null }));

    const res = await postGrade(JSON.stringify({ submissionId: SUBMISSION_ID }));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      ok: true,
      submissionId: SUBMISSION_ID,
      status: "PASSED",
    });
    assert.equal(fromMock.mock.callCount(), 2);
  });
});

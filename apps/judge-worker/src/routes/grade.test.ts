import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { createQueryMock } from "../test-utils.js";
import { app } from "../app.js";
import { supabase } from "../lib/supabase.js";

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
});

afterEach(() => {
  mock.restoreAll();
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
});

import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { createQueryMock } from "../test-utils.js";
import { app } from "../app.js";
import { GRADE_FAILURE_WEBHOOK_PATH } from "../lib/qstash.js";
import { supabase } from "../lib/supabase.js";

const origNodeEnv = process.env.NODE_ENV;
const SUBMISSION_ID = "22222222-2222-4222-8222-222222222222";

function encodeSourceBody(payload: unknown): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64");
}

afterEach(() => {
  mock.restoreAll();
  process.env.NODE_ENV = origNodeEnv;
});

describe("Webhooks routes", () => {
  it("returns 400 for invalid JSON or invalid sourceBody payload", async () => {
    process.env.NODE_ENV = "development";

    const badJsonRes = await app.request(GRADE_FAILURE_WEBHOOK_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not-json",
    });
    assert.equal(badJsonRes.status, 400);

    const missingSourceBodyRes = await app.request(GRADE_FAILURE_WEBHOOK_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(missingSourceBodyRes.status, 400);

    const invalidUuidRes = await app.request(GRADE_FAILURE_WEBHOOK_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sourceBody: encodeSourceBody({ submissionId: "not-a-uuid" }),
      }),
    });
    assert.equal(invalidUuidRes.status, 400);
  });

  it("marks submission ERROR and returns 200 for valid sourceBody", async () => {
    process.env.NODE_ENV = "development";
    const query = createQueryMock({ error: null });
    mock.method(supabase, "from", () => query);

    const res = await app.request(GRADE_FAILURE_WEBHOOK_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sourceBody: encodeSourceBody({ submissionId: SUBMISSION_ID }),
      }),
    });

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      ok: true,
      submissionId: SUBMISSION_ID,
    });
    assert.deepEqual(query.calls, [
      {
        method: "update",
        args: [
          { status: "ERROR", error_message: "Grade job failed after retries" },
        ],
      },
      { method: "eq", args: ["id", SUBMISSION_ID] },
      { method: "eq", args: ["status", "PENDING"] },
    ]);
  });

  it("returns 500 when updating the submission fails", async () => {
    process.env.NODE_ENV = "development";
    mock.method(supabase, "from", () =>
      createQueryMock({ error: { message: "db write failed" } }),
    );

    const res = await app.request(GRADE_FAILURE_WEBHOOK_PATH, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sourceBody: encodeSourceBody({ submissionId: SUBMISSION_ID }),
      }),
    });

    assert.equal(res.status, 500);
  });
});

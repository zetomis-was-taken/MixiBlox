import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  SubmissionRealtimeRowSchema,
  SubmissionRealtimeSchema,
} from "../../index.js";

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";
const VALID_ISO = "2026-01-01T00:00:00Z";

describe("Submission realtime schemas", () => {
  it("transforms valid realtime submission row to camelCase Submission", () => {
    const row = {
      id: VALID_UUID,
      user_id: VALID_UUID,
      challenge_id: VALID_UUID,
      lua_code: "function main(x, y, t) return 1 end",
      code_length: 35,
      status: "PASSED" as const,
      match_percent: 100,
      execution_ms: 12,
      error_message: null,
      created_at: VALID_ISO,
    };

    const expected = {
      id: VALID_UUID,
      userId: VALID_UUID,
      challengeId: VALID_UUID,
      luaCode: "function main(x, y, t) return 1 end",
      codeLength: 35,
      status: "PASSED" as const,
      matchPercent: 100,
      executionMs: 12,
      errorMessage: null,
      createdAt: VALID_ISO,
    };

    assert.deepEqual(SubmissionRealtimeRowSchema.parse(row), row);
    assert.deepEqual(SubmissionRealtimeSchema.parse(row), expected);
    assert.equal(
      SubmissionRealtimeSchema.safeParse({ ...row, status: "INVALID" }).success,
      false,
    );
  });
});

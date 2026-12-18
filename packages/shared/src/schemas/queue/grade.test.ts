import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { GradeJobRequestSchema, GradeJobResponseSchema } from "../../index.js";

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";

describe("Grade queue schemas", () => {
  it("parses valid grade job payloads and rejects invalid ones", () => {
    assert.equal(
      GradeJobRequestSchema.safeParse({ submissionId: VALID_UUID }).success,
      true,
    );
    assert.equal(
      GradeJobRequestSchema.safeParse({ submissionId: "bad-id" }).success,
      false,
    );
    assert.equal(
      GradeJobResponseSchema.safeParse({
        ok: true,
        submissionId: VALID_UUID,
        status: "PASSED",
      }).success,
      true,
    );
    assert.equal(
      GradeJobResponseSchema.safeParse({
        ok: true,
        submissionId: VALID_UUID,
        status: "UNKNOWN",
      }).success,
      false,
    );
  });
});

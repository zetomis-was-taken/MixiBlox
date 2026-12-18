import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SubmissionSchema } from "../index.js";

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";
const VALID_ISO = "2026-01-01T00:00:00Z";

const validSubmission = {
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

describe("SubmissionSchema", () => {
  it("parses valid submission payloads", () => {
    assert.deepEqual(SubmissionSchema.parse(validSubmission), validSubmission);
  });

  it("rejects invalid submission edge cases", () => {
    assert.equal(
      SubmissionSchema.safeParse({ ...validSubmission, matchPercent: -1 })
        .success,
      false,
    );
    assert.equal(
      SubmissionSchema.safeParse({ ...validSubmission, matchPercent: 100.1 })
        .success,
      false,
    );
    assert.equal(
      SubmissionSchema.safeParse({ ...validSubmission, codeLength: -1 })
        .success,
      false,
    );
  });
});

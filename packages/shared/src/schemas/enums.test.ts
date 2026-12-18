import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DifficultySchema, SubmissionStatusSchema } from "../index.js";

describe("Enum schemas", () => {
  it("rejects invalid enum values", () => {
    assert.equal(DifficultySchema.safeParse("extreme").success, false);
    assert.equal(SubmissionStatusSchema.safeParse("RUNNING").success, false);
  });
});

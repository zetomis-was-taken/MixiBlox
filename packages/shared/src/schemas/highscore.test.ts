import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { HighscoreSchema } from "../index.js";

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";
const VALID_ISO = "2026-01-01T00:00:00Z";

const validHighscore = {
  userId: VALID_UUID,
  challengeId: VALID_UUID,
  bestSubmissionId: VALID_UUID,
  bestCodeLength: 35,
  bestExecutionMs: 12,
  achievedAt: VALID_ISO,
};

describe("HighscoreSchema", () => {
  it("parses valid highscore payloads", () => {
    assert.deepEqual(HighscoreSchema.parse(validHighscore), validHighscore);
  });

  it("rejects invalid highscore edge cases", () => {
    assert.equal(
      HighscoreSchema.safeParse({ ...validHighscore, bestExecutionMs: -5 })
        .success,
      false,
    );
  });
});

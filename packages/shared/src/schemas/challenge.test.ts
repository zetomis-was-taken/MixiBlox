import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ChallengeSchema } from "../index.js";

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";

const validChallenge = {
  id: VALID_UUID,
  slug: "checkerboard",
  title: "Checkerboard",
  difficulty: "easy" as const,
  gridSize: 32,
  isAnimated: false,
  referenceLua: "function main(x, y, t) return (x + y) % 2 end",
  previewFrames: ["frame-0"],
  testFrames: ["test-frame-0"],
  testTimestamps: [0],
  orderIndex: 0,
};

describe("ChallengeSchema", () => {
  it("parses valid challenge payloads", () => {
    assert.deepEqual(ChallengeSchema.parse(validChallenge), validChallenge);
  });

  it("rejects invalid challenge edge cases", () => {
    assert.equal(
      ChallengeSchema.safeParse({ ...validChallenge, testTimestamps: [] })
        .success,
      false,
    );
    assert.equal(
      ChallengeSchema.safeParse({ ...validChallenge, testTimestamps: [-0.5] })
        .success,
      false,
    );
    assert.equal(
      ChallengeSchema.safeParse({ ...validChallenge, gridSize: 0 }).success,
      false,
    );
    assert.equal(
      ChallengeSchema.safeParse({ ...validChallenge, gridSize: 15 }).success,
      false,
    );
    assert.equal(
      ChallengeSchema.safeParse({
        ...validChallenge,
        testFrames: ["f0", "f1"],
      }).success,
      false,
    );
    assert.equal(
      ChallengeSchema.safeParse({ ...validChallenge, orderIndex: -1 }).success,
      false,
    );
  });
});

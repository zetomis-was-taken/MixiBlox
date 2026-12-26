import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ChallengeDetailSchema,
  ChallengeSortBySchema,
  ChallengeSummarySchema,
  ListChallengesQuerySchema,
  ListChallengesResponseSchema,
  MAX_PAGE_LIMIT,
} from "../../index.js";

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

describe("Challenge API schemas", () => {
  it("parses valid challenge API payloads and omits hidden fields", () => {
    const summary = ChallengeSummarySchema.parse(validChallenge);
    assert.equal("referenceLua" in summary, false);
    assert.equal("testFrames" in summary, false);
    assert.equal("testTimestamps" in summary, false);
    assert.deepEqual(summary.previewFrames, validChallenge.previewFrames);

    const detail = ChallengeDetailSchema.parse(validChallenge);
    assert.equal("referenceLua" in detail, false);
    assert.equal("testFrames" in detail, false);
    assert.equal("testTimestamps" in detail, false);
    assert.deepEqual(detail.previewFrames, validChallenge.previewFrames);

    assert.deepEqual(ListChallengesQuerySchema.parse({}), {
      page: 1,
      limit: MAX_PAGE_LIMIT,
      sortBy: "orderIndex",
      order: "asc",
    });

    assert.equal(
      ListChallengesResponseSchema.safeParse({
        items: [summary],
        total: 1,
        page: 1,
        limit: MAX_PAGE_LIMIT,
        totalPages: 1,
      }).success,
      true,
    );
  });

  it("rejects invalid challenge sort fields", () => {
    assert.equal(ChallengeSortBySchema.safeParse("slug").success, false);
  });
});

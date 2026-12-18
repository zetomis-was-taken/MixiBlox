import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  LeaderboardEntrySchema,
  LeaderboardQuerySchema,
  LeaderboardResponseSchema,
  LeaderboardSortBySchema,
  MAX_PAGE_LIMIT,
} from "../../index.js";

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";
const VALID_ISO = "2026-01-01T00:00:00Z";

const validEntry = {
  rank: 1,
  userId: VALID_UUID,
  username: "shader_dev",
  avatarUrl: null,
  bestCodeLength: 35,
  bestExecutionMs: 12,
  achievedAt: VALID_ISO,
};

describe("Leaderboard API schemas", () => {
  it("parses valid leaderboard payloads", () => {
    assert.deepEqual(LeaderboardQuerySchema.parse({}), {
      page: 1,
      limit: MAX_PAGE_LIMIT,
      sortBy: "codeLength",
      order: "asc",
    });

    assert.deepEqual(LeaderboardEntrySchema.parse(validEntry), validEntry);
    assert.equal(
      LeaderboardResponseSchema.safeParse({
        items: [validEntry],
        total: 1,
        page: 1,
        limit: MAX_PAGE_LIMIT,
        totalPages: 1,
      }).success,
      true,
    );
  });

  it("rejects invalid leaderboard edge cases", () => {
    assert.equal(LeaderboardSortBySchema.safeParse("score").success, false);
    assert.equal(
      LeaderboardEntrySchema.safeParse({ ...validEntry, rank: 0 }).success,
      false,
    );
  });
});

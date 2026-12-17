import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ApiErrorResponseSchema,
  ChallengeDetailSchema,
  ChallengeSchema,
  ChallengeSortBySchema,
  ChallengeSummarySchema,
  CreateSubmissionRequestSchema,
  CreateSubmissionResponseSchema,
  DifficultySchema,
  GradeJobRequestSchema,
  GradeJobResponseSchema,
  HighscoreSchema,
  LeaderboardEntrySchema,
  LeaderboardQuerySchema,
  LeaderboardResponseSchema,
  LeaderboardSortBySchema,
  ListChallengesQuerySchema,
  ListChallengesResponseSchema,
  ListSubmissionsQuerySchema,
  ListSubmissionsResponseSchema,
  LuaCodeSchema,
  MAX_PAGE_LIMIT,
  MAX_SOURCE_SIZE_BYTES,
  PaginationQuerySchema,
  ProfileSchema,
  SortOrderSchema,
  SubmissionRealtimeRowSchema,
  SubmissionRealtimeSchema,
  SubmissionSchema,
  SubmissionStatusSchema,
  createPaginatedResponseSchema,
} from "./index.js";

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";
const VALID_ISO = "2026-01-01T00:00:00Z";

const validProfile = {
  id: VALID_UUID,
  username: "shader_dev",
  avatarUrl: "https://example.com/avatar.png",
  createdAt: VALID_ISO,
};

const validChallenge = {
  id: VALID_UUID,
  slug: "checkerboard",
  title: "Checkerboard",
  difficulty: "easy" as const,
  gridSize: 64,
  isAnimated: false,
  referenceLua: "function main(x, y, t) return (x + y) % 2 end",
  testTimestamps: [0],
  orderIndex: 0,
};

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

const validHighscore = {
  userId: VALID_UUID,
  challengeId: VALID_UUID,
  bestSubmissionId: VALID_UUID,
  bestCodeLength: 35,
  bestExecutionMs: 12,
  achievedAt: VALID_ISO,
};

describe("Entity schemas", () => {
  it("parses valid entity payloads", () => {
    assert.deepEqual(ProfileSchema.parse(validProfile), validProfile);
    assert.deepEqual(
      ProfileSchema.parse({ ...validProfile, avatarUrl: null }).avatarUrl,
      null,
    );
    assert.deepEqual(ChallengeSchema.parse(validChallenge), validChallenge);
    assert.deepEqual(SubmissionSchema.parse(validSubmission), validSubmission);
    assert.deepEqual(HighscoreSchema.parse(validHighscore), validHighscore);
  });

  it("rejects invalid enums", () => {
    assert.equal(DifficultySchema.safeParse("extreme").success, false);
    assert.equal(SubmissionStatusSchema.safeParse("RUNNING").success, false);
    assert.equal(SortOrderSchema.safeParse("up").success, false);
    assert.equal(LeaderboardSortBySchema.safeParse("score").success, false);
    assert.equal(ChallengeSortBySchema.safeParse("slug").success, false);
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
      ChallengeSchema.safeParse({ ...validChallenge, orderIndex: -1 }).success,
      false,
    );
  });

  it("rejects invalid profile, submission, and highscore edge cases", () => {
    assert.equal(
      ProfileSchema.safeParse({ ...validProfile, id: "not-a-uuid" }).success,
      false,
    );
    assert.equal(
      ProfileSchema.safeParse({ ...validProfile, avatarUrl: "not-a-url" })
        .success,
      false,
    );
    assert.equal(
      ProfileSchema.safeParse({
        ...validProfile,
        createdAt: "2026-01-01T00:00:00",
      }).success,
      false,
    );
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
    assert.equal(
      HighscoreSchema.safeParse({ ...validHighscore, bestExecutionMs: -5 })
        .success,
      false,
    );
  });
});

describe("API schemas", () => {
  it("parses valid challenge API payloads and omits hidden fields", () => {
    const summary = ChallengeSummarySchema.parse(validChallenge);
    assert.equal("referenceLua" in summary, false);
    assert.equal("testTimestamps" in summary, false);

    const detail = ChallengeDetailSchema.parse(validChallenge);
    assert.equal("testTimestamps" in detail, false);
    assert.equal(detail.referenceLua, validChallenge.referenceLua);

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

  it("parses valid submission API payloads", () => {
    assert.equal(
      CreateSubmissionRequestSchema.safeParse({
        challengeId: VALID_UUID,
        luaCode: "function main(x, y, t) return 0 end",
      }).success,
      true,
    );
    assert.equal(
      CreateSubmissionResponseSchema.safeParse({
        id: VALID_UUID,
        status: "PENDING",
      }).success,
      true,
    );
    assert.deepEqual(ListSubmissionsQuerySchema.parse({}), {
      page: 1,
      limit: MAX_PAGE_LIMIT,
    });
    assert.equal(
      ListSubmissionsResponseSchema.safeParse({
        items: [validSubmission],
        total: 1,
        page: 1,
        limit: MAX_PAGE_LIMIT,
        totalPages: 1,
      }).success,
      true,
    );
  });

  it("validates LuaCodeSchema size and empty edge cases", () => {
    assert.equal(LuaCodeSchema.safeParse("").success, false);
    assert.equal(LuaCodeSchema.safeParse("   \n\t  ").success, false);

    const exactAscii = "a".repeat(MAX_SOURCE_SIZE_BYTES);
    assert.equal(LuaCodeSchema.safeParse(exactAscii).success, true);

    const overAscii = "a".repeat(MAX_SOURCE_SIZE_BYTES + 1);
    assert.equal(LuaCodeSchema.safeParse(overAscii).success, false);

    // 4-byte UTF-8 char: length is <= MAX_SOURCE_SIZE_BYTES but UTF-8 byte size exceeds limit
    const overUtf8Bytes = "😀".repeat(MAX_SOURCE_SIZE_BYTES / 4 + 1);
    assert.equal(overUtf8Bytes.length < MAX_SOURCE_SIZE_BYTES, true);
    assert.equal(LuaCodeSchema.safeParse(overUtf8Bytes).success, false);
  });

  it("parses valid leaderboard, pagination, and error API payloads", () => {
    assert.deepEqual(LeaderboardQuerySchema.parse({}), {
      page: 1,
      limit: MAX_PAGE_LIMIT,
      sortBy: "codeLength",
      order: "asc",
    });

    const entry = {
      rank: 1,
      userId: VALID_UUID,
      username: "shader_dev",
      avatarUrl: null,
      bestCodeLength: 35,
      bestExecutionMs: 12,
      achievedAt: VALID_ISO,
    };
    assert.deepEqual(LeaderboardEntrySchema.parse(entry), entry);
    assert.equal(
      LeaderboardResponseSchema.safeParse({
        items: [entry],
        total: 1,
        page: 1,
        limit: MAX_PAGE_LIMIT,
        totalPages: 1,
      }).success,
      true,
    );

    const paginatedStrings = createPaginatedResponseSchema(LuaCodeSchema);
    assert.equal(
      paginatedStrings.safeParse({
        items: ["return 1"],
        total: 1,
        page: 1,
        limit: 1,
        totalPages: 1,
      }).success,
      true,
    );

    assert.equal(
      ApiErrorResponseSchema.safeParse({
        code: "VALIDATION_ERROR",
        message: "Invalid input",
        details: [{ path: "luaCode", message: "Lua code cannot be empty" }],
      }).success,
      true,
    );
  });

  it("rejects invalid pagination, leaderboard, and error edge cases", () => {
    assert.equal(PaginationQuerySchema.safeParse({ page: 0 }).success, false);
    assert.equal(PaginationQuerySchema.safeParse({ limit: 0 }).success, false);
    assert.equal(
      PaginationQuerySchema.safeParse({ limit: MAX_PAGE_LIMIT + 1 }).success,
      false,
    );
    assert.equal(
      LeaderboardEntrySchema.safeParse({
        rank: 0,
        userId: VALID_UUID,
        username: "shader_dev",
        avatarUrl: null,
        bestCodeLength: 35,
        bestExecutionMs: 12,
        achievedAt: VALID_ISO,
      }).success,
      false,
    );
    assert.equal(
      ApiErrorResponseSchema.safeParse({ code: "", message: "Error" }).success,
      false,
    );
    assert.equal(
      ApiErrorResponseSchema.safeParse({ code: "ERR", message: "" }).success,
      false,
    );
  });
});

describe("Queue and realtime schemas", () => {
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

  it("transforms valid realtime submission row to camelCase Submission", () => {
    const row = {
      id: VALID_UUID,
      user_id: VALID_UUID,
      challenge_id: VALID_UUID,
      lua_code: validSubmission.luaCode,
      code_length: validSubmission.codeLength,
      status: validSubmission.status,
      match_percent: validSubmission.matchPercent,
      execution_ms: validSubmission.executionMs,
      error_message: validSubmission.errorMessage,
      created_at: validSubmission.createdAt,
    };

    assert.deepEqual(SubmissionRealtimeRowSchema.parse(row), row);
    assert.deepEqual(SubmissionRealtimeSchema.parse(row), validSubmission);
    assert.equal(
      SubmissionRealtimeSchema.safeParse({ ...row, status: "INVALID" }).success,
      false,
    );
  });
});

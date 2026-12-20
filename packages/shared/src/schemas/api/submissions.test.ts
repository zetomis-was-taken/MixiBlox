import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CreateSubmissionRequestSchema,
  CreateSubmissionResponseSchema,
  ListSubmissionsQuerySchema,
  ListSubmissionsResponseSchema,
  LuaCodeSchema,
  MAX_PAGE_LIMIT,
  MAX_SOURCE_SIZE_BYTES,
  SubmissionDetailSchema,
  SubmissionSortBySchema,
  SubmissionSummarySchema,
} from "../../index.js";

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";
const VALID_ISO = "2026-01-01T00:00:00Z";

const validSubmission = {
  id: VALID_UUID,
  userId: VALID_UUID,
  challengeId: VALID_UUID,
  challengeTitle: "Checkerboard",
  challengeSlug: "checkerboard",
  luaCode: "function main(x, y, t) return 1 end",
  codeLength: 35,
  status: "PASSED" as const,
  matchPercent: 100,
  executionMs: 12,
  errorMessage: null,
  createdAt: VALID_ISO,
};

describe("Submission API schemas", () => {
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
      sortBy: "createdAt",
      order: "desc",
    });

    const summary = SubmissionSummarySchema.parse(validSubmission);
    assert.equal("luaCode" in summary, false);
    assert.equal(summary.challengeTitle, validSubmission.challengeTitle);
    assert.equal(summary.challengeSlug, validSubmission.challengeSlug);

    const detail = SubmissionDetailSchema.parse(validSubmission);
    assert.equal(detail.luaCode, validSubmission.luaCode);
    assert.equal(detail.challengeTitle, validSubmission.challengeTitle);
    assert.equal(detail.challengeSlug, validSubmission.challengeSlug);

    assert.equal(
      ListSubmissionsResponseSchema.safeParse({
        items: [summary],
        total: 1,
        page: 1,
        limit: MAX_PAGE_LIMIT,
        totalPages: 1,
      }).success,
      true,
    );
  });

  it("rejects invalid submission sort fields", () => {
    assert.equal(SubmissionSortBySchema.safeParse("status").success, false);
  });

  it("validates LuaCodeSchema size and empty edge cases", () => {
    assert.equal(LuaCodeSchema.safeParse("").success, false);
    assert.equal(LuaCodeSchema.safeParse("   \n\t  ").success, false);

    const exactAscii = "a".repeat(MAX_SOURCE_SIZE_BYTES);
    assert.equal(LuaCodeSchema.safeParse(exactAscii).success, true);

    const overAscii = "a".repeat(MAX_SOURCE_SIZE_BYTES + 1);
    assert.equal(LuaCodeSchema.safeParse(overAscii).success, false);

    const overUtf8Bytes = "😀".repeat(MAX_SOURCE_SIZE_BYTES / 4 + 1);
    assert.equal(overUtf8Bytes.length < MAX_SOURCE_SIZE_BYTES, true);
    assert.equal(LuaCodeSchema.safeParse(overUtf8Bytes).success, false);
  });
});

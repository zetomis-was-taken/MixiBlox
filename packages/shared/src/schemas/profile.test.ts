import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ProfileSchema } from "../index.js";

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";
const VALID_ISO = "2026-01-01T00:00:00Z";

const validProfile = {
  id: VALID_UUID,
  username: "shader_dev",
  avatarUrl: "https://example.com/avatar.png",
  createdAt: VALID_ISO,
};

describe("ProfileSchema", () => {
  it("parses valid profile payloads", () => {
    assert.deepEqual(ProfileSchema.parse(validProfile), validProfile);
    assert.equal(
      ProfileSchema.parse({ ...validProfile, avatarUrl: null }).avatarUrl,
      null,
    );
  });

  it("rejects invalid profile edge cases", () => {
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
        avatarUrl: "javascript:alert(1)",
      }).success,
      false,
    );
    assert.equal(
      ProfileSchema.safeParse({
        ...validProfile,
        avatarUrl: `https://example.com/${"a".repeat(2048)}`,
      }).success,
      false,
    );
    assert.equal(
      ProfileSchema.safeParse({
        ...validProfile,
        createdAt: "2026-01-01T00:00:00",
      }).success,
      false,
    );
  });
});

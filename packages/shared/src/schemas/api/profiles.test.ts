import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ConfirmAvatarRequestSchema,
  CreateAvatarUploadUrlRequestSchema,
  CreateAvatarUploadUrlResponseSchema,
  PASSWORD_MIN_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  UpdatePasswordRequestSchema,
  UpdatePasswordResponseSchema,
  UpdateUsernameRequestSchema,
} from "../../index.js";

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";

describe("Profile API schemas", () => {
  it("parses valid profile API payloads", () => {
    assert.deepEqual(
      UpdateUsernameRequestSchema.parse({ username: "  shader_dev  " }),
      { username: "shader_dev" },
    );
    assert.equal(
      UpdateUsernameRequestSchema.safeParse({
        username: "a".repeat(USERNAME_MIN_LENGTH),
      }).success,
      true,
    );
    assert.equal(
      UpdateUsernameRequestSchema.safeParse({
        username: "a".repeat(USERNAME_MAX_LENGTH),
      }).success,
      true,
    );

    assert.equal(
      UpdatePasswordRequestSchema.safeParse({
        currentPassword: "oldPassword1",
        newPassword: "a".repeat(PASSWORD_MIN_LENGTH),
      }).success,
      true,
    );
    assert.equal(
      UpdatePasswordResponseSchema.safeParse({
        message: "Password updated successfully",
      }).success,
      true,
    );

    for (const contentType of ["image/png", "image/jpeg", "image/webp"]) {
      assert.equal(
        CreateAvatarUploadUrlRequestSchema.safeParse({ contentType }).success,
        true,
      );
    }

    assert.equal(
      CreateAvatarUploadUrlResponseSchema.safeParse({
        uploadUrl: "https://example.com/upload?token=abc",
        token: "abc",
        path: `${VALID_UUID}/avatar.png`,
      }).success,
      true,
    );

    assert.deepEqual(
      ConfirmAvatarRequestSchema.parse({
        path: `  ${VALID_UUID}/avatar.png  `,
      }),
      { path: `${VALID_UUID}/avatar.png` },
    );
  });

  it("rejects invalid profile API edge cases", () => {
    assert.equal(
      UpdateUsernameRequestSchema.safeParse({
        username: "a".repeat(USERNAME_MIN_LENGTH - 1),
      }).success,
      false,
    );
    assert.equal(
      UpdateUsernameRequestSchema.safeParse({
        username: `  ${"a".repeat(USERNAME_MIN_LENGTH - 1)}  `,
      }).success,
      false,
    );
    assert.equal(
      UpdateUsernameRequestSchema.safeParse({
        username: "a".repeat(USERNAME_MAX_LENGTH + 1),
      }).success,
      false,
    );
    assert.equal(
      UpdateUsernameRequestSchema.safeParse({ username: "bad-name" }).success,
      false,
    );
    assert.equal(
      UpdateUsernameRequestSchema.safeParse({ username: "bad name" }).success,
      false,
    );

    assert.equal(
      UpdatePasswordRequestSchema.safeParse({
        currentPassword: "",
        newPassword: "newPassword1",
      }).success,
      false,
    );
    assert.equal(
      UpdatePasswordRequestSchema.safeParse({
        currentPassword: "oldPassword1",
        newPassword: "a".repeat(PASSWORD_MIN_LENGTH - 1),
      }).success,
      false,
    );
    assert.equal(
      UpdatePasswordRequestSchema.safeParse({
        currentPassword: "samePassword1",
        newPassword: "samePassword1",
      }).success,
      false,
    );

    assert.equal(
      CreateAvatarUploadUrlRequestSchema.safeParse({
        contentType: "image/gif",
      }).success,
      false,
    );
    assert.equal(
      CreateAvatarUploadUrlResponseSchema.safeParse({
        uploadUrl: "not-a-url",
        token: "abc",
        path: `${VALID_UUID}/avatar.png`,
      }).success,
      false,
    );
    assert.equal(
      CreateAvatarUploadUrlResponseSchema.safeParse({
        uploadUrl: "javascript:alert(1)",
        token: "abc",
        path: `${VALID_UUID}/avatar.png`,
      }).success,
      false,
    );
    assert.equal(
      CreateAvatarUploadUrlResponseSchema.safeParse({
        uploadUrl: "https://example.com/upload",
        token: "",
        path: `${VALID_UUID}/avatar.png`,
      }).success,
      false,
    );
    assert.equal(
      CreateAvatarUploadUrlResponseSchema.safeParse({
        uploadUrl: "https://example.com/upload",
        token: "abc",
        path: "",
      }).success,
      false,
    );

    assert.equal(
      ConfirmAvatarRequestSchema.safeParse({ path: "   " }).success,
      false,
    );
  });
});

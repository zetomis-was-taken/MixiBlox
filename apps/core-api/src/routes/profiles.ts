import { Hono } from "hono";
import {
  ConfirmAvatarRequestSchema,
  CreateAvatarUploadUrlRequestSchema,
  UpdatePasswordRequestSchema,
  UpdateUsernameRequestSchema,
  type UpdatePasswordResponse,
} from "@mixiblox/shared";
import {
  badRequest,
  conflict,
  internalError,
  notFound,
} from "../lib/errors.js";
import { logger } from "../lib/logger.js";
import {
  AvatarNotFoundError,
  InvalidAvatarPathError,
  InvalidCurrentPasswordError,
  ProfileConflictError,
  confirmAvatarUpload,
  createAvatarUploadUrl,
  getProfileById,
  updatePassword,
  updateUsername,
} from "../lib/profiles.js";
import { authMiddleware, type AuthVariables } from "../middleware/auth.js";
import {
  avatarUploadUrlRateLimit,
  passwordChangeRateLimit,
} from "../middleware/rate-limit.js";
import type { RequestIdVariables } from "../middleware/request-logger.js";

export const profilesRoute = new Hono<{
  Variables: AuthVariables & RequestIdVariables;
}>();

profilesRoute.get("/me", authMiddleware, async (c) => {
  const user = c.get("user");

  try {
    const profile = await getProfileById(user.id);
    if (!profile) {
      return c.json(notFound("Profile not found"), 404);
    }
    return c.json(profile, 200);
  } catch (err) {
    logger.error(
      { err, requestId: c.get("requestId"), userId: user.id },
      "Failed to fetch profile",
    );
    return c.json(internalError("Failed to fetch profile"), 500);
  }
});

profilesRoute.patch("/me/username", authMiddleware, async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json(badRequest("Invalid JSON body"), 400);
  }

  const parsed = UpdateUsernameRequestSchema.safeParse(body);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return c.json(badRequest("Invalid username payload", details), 400);
  }

  const user = c.get("user");

  try {
    const profile = await updateUsername(user.id, parsed.data.username);
    if (!profile) {
      return c.json(notFound("Profile not found"), 404);
    }
    return c.json(profile, 200);
  } catch (err) {
    if (err instanceof ProfileConflictError) {
      return c.json(conflict(err.message), 409);
    }
    logger.error(
      { err, requestId: c.get("requestId"), userId: user.id },
      "Failed to update username",
    );
    return c.json(internalError("Failed to update username"), 500);
  }
});

profilesRoute.patch(
  "/me/password",
  authMiddleware,
  passwordChangeRateLimit,
  async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json(badRequest("Invalid JSON body"), 400);
  }

  const parsed = UpdatePasswordRequestSchema.safeParse(body);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return c.json(badRequest("Invalid password payload", details), 400);
  }

  const user = c.get("user");
  if (!user.email) {
    return c.json(badRequest("User account has no email"), 400);
  }

  try {
    await updatePassword(
      user.id,
      user.email,
      parsed.data.currentPassword,
      parsed.data.newPassword,
    );
    const response: UpdatePasswordResponse = {
      message: "Password updated successfully",
    };
    return c.json(response, 200);
  } catch (err) {
    if (err instanceof InvalidCurrentPasswordError) {
      return c.json(
        { code: "INVALID_CURRENT_PASSWORD", message: err.message },
        401,
      );
    }
    logger.error(
      { err, requestId: c.get("requestId"), userId: user.id },
      "Failed to update password",
    );
    return c.json(internalError("Failed to update password"), 500);
  }
});

profilesRoute.post(
  "/me/avatar/upload-url",
  authMiddleware,
  avatarUploadUrlRateLimit,
  async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json(badRequest("Invalid JSON body"), 400);
  }

  const parsed = CreateAvatarUploadUrlRequestSchema.safeParse(body);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return c.json(badRequest("Invalid avatar upload payload", details), 400);
  }

  const user = c.get("user");

  try {
    const result = await createAvatarUploadUrl(user.id, parsed.data.contentType);
    return c.json(result, 200);
  } catch (err) {
    logger.error(
      { err, requestId: c.get("requestId"), userId: user.id },
      "Failed to create avatar upload URL",
    );
    return c.json(internalError("Failed to create avatar upload URL"), 500);
  }
});

profilesRoute.patch("/me/avatar", authMiddleware, async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json(badRequest("Invalid JSON body"), 400);
  }

  const parsed = ConfirmAvatarRequestSchema.safeParse(body);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return c.json(badRequest("Invalid avatar confirm payload", details), 400);
  }

  const user = c.get("user");

  try {
    const profile = await confirmAvatarUpload(user.id, parsed.data.path);
    if (!profile) {
      return c.json(notFound("Profile not found"), 404);
    }
    return c.json(profile, 200);
  } catch (err) {
    if (err instanceof InvalidAvatarPathError) {
      return c.json(badRequest(err.message), 400);
    }
    if (err instanceof AvatarNotFoundError) {
      return c.json(notFound(err.message), 404);
    }
    logger.error(
      { err, requestId: c.get("requestId"), userId: user.id },
      "Failed to confirm avatar upload",
    );
    return c.json(internalError("Failed to confirm avatar upload"), 500);
  }
});

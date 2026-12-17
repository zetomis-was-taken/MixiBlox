import { Hono } from "hono";
import {
  CreateSubmissionRequestSchema,
  type CreateSubmissionResponse,
} from "@mixiblox/shared";
import { badRequest, internalError, notFound } from "../lib/errors.js";
import {
  challengeExists,
  createPendingSubmission,
  dispatchGradeJob,
  markSubmissionError,
} from "../lib/submissions.js";
import { authMiddleware, type AuthVariables } from "../middleware/auth.js";

export const submissionsRoute = new Hono<{ Variables: AuthVariables }>();

submissionsRoute.post("/", authMiddleware, async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json(badRequest("Invalid JSON body"), 400);
  }

  const parsed = CreateSubmissionRequestSchema.safeParse(body);
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return c.json(badRequest("Invalid submission payload", details), 400);
  }

  const { challengeId, luaCode } = parsed.data;
  const user = c.get("user");

  try {
    const exists = await challengeExists(challengeId);
    if (!exists) {
      return c.json(notFound("Challenge not found"), 404);
    }
  } catch {
    return c.json(internalError("Failed to verify challenge"), 500);
  }

  let submission: CreateSubmissionResponse;
  try {
    submission = await createPendingSubmission(user.id, challengeId, luaCode);
  } catch {
    return c.json(internalError("Failed to create submission"), 500);
  }

  try {
    await dispatchGradeJob(submission.id);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to dispatch grade job";
    await markSubmissionError(submission.id, message).catch(() => {});
    return c.json(internalError("Failed to dispatch grade job"), 500);
  }

  return c.json(submission, 202);
});

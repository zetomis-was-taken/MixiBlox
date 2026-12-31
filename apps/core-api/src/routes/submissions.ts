import { Hono } from "hono";
import {
  CreateSubmissionRequestSchema,
  ListSubmissionsQuerySchema,
  SubmissionSchema,
  type CreateSubmissionResponse,
} from "@mixiblox/shared";
import { badRequest, internalError, notFound } from "../lib/errors.js";
import { logger } from "../lib/logger.js";
import {
  challengeExists,
  createPendingSubmission,
  dispatchGradeJob,
  getUserSubmissionById,
  listUserSubmissions,
  markSubmissionError,
} from "../lib/submissions.js";
import { authMiddleware, type AuthVariables } from "../middleware/auth.js";
import { submissionsRateLimit } from "../middleware/rate-limit.js";
import type { RequestIdVariables } from "../middleware/request-logger.js";

export const submissionsRoute = new Hono<{
  Variables: AuthVariables & RequestIdVariables;
}>();

submissionsRoute.get("/", authMiddleware, async (c) => {
  const parsed = ListSubmissionsQuerySchema.safeParse(c.req.query());
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return c.json(badRequest("Invalid query parameters", details), 400);
  }

  const user = c.get("user");

  try {
    const result = await listUserSubmissions(user.id, parsed.data);
    return c.json(result, 200);
  } catch (err) {
    logger.error(
      { err, requestId: c.get("requestId"), userId: user.id },
      "Failed to fetch submissions",
    );
    return c.json(internalError("Failed to fetch submissions"), 500);
  }
});

submissionsRoute.get("/:id", authMiddleware, async (c) => {
  const id = c.req.param("id");
  if (!SubmissionSchema.shape.id.safeParse(id).success) {
    return c.json(notFound("Submission not found"), 404);
  }

  const user = c.get("user");

  try {
    const submission = await getUserSubmissionById(user.id, id);
    if (!submission) {
      return c.json(notFound("Submission not found"), 404);
    }
    return c.json(submission, 200);
  } catch (err) {
    logger.error(
      { err, requestId: c.get("requestId"), userId: user.id, submissionId: id },
      "Failed to fetch submission",
    );
    return c.json(internalError("Failed to fetch submission"), 500);
  }
});

submissionsRoute.post("/", authMiddleware, submissionsRateLimit, async (c) => {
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
  } catch (err) {
    logger.error(
      { err, requestId: c.get("requestId"), challengeId },
      "Failed to verify challenge",
    );
    return c.json(internalError("Failed to verify challenge"), 500);
  }

  let submission: CreateSubmissionResponse;
  try {
    submission = await createPendingSubmission(user.id, challengeId, luaCode);
  } catch (err) {
    logger.error(
      {
        err,
        requestId: c.get("requestId"),
        userId: user.id,
        challengeId,
        codeLength: Buffer.byteLength(luaCode, "utf8"),
      },
      "Failed to create submission",
    );
    return c.json(internalError("Failed to create submission"), 500);
  }

  try {
    await dispatchGradeJob(submission.id);
  } catch (err) {
    logger.error(
      {
        err,
        requestId: c.get("requestId"),
        submissionId: submission.id,
        challengeId,
        userId: user.id,
      },
      "Failed to dispatch grade job",
    );
    const message =
      err instanceof Error ? err.message : "Failed to dispatch grade job";
    await markSubmissionError(submission.id, message).catch((markErr) => {
      logger.error(
        {
          err: markErr,
          requestId: c.get("requestId"),
          submissionId: submission.id,
        },
        "Failed to mark submission as error",
      );
    });
    return c.json(internalError("Failed to dispatch grade job"), 500);
  }

  logger.info(
    {
      requestId: c.get("requestId"),
      submissionId: submission.id,
      challengeId,
      userId: user.id,
      codeLength: Buffer.byteLength(luaCode, "utf8"),
    },
    "Submission created and queued",
  );
  return c.json(submission, 202);
});

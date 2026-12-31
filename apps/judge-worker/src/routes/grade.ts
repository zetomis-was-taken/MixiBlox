import { Hono } from "hono";
import { HARD_TIMEOUT_MS } from "@mixiblox/lua-runtime";
import { buildCacheKey, incrementCache } from "@mixiblox/redis";
import {
  GradeJobRequestSchema,
  type ApiErrorResponse,
  type GradeJobResponse,
  type SubmissionStatus,
} from "@mixiblox/shared";
import { getJudgeChallenge, type JudgeChallengeRow } from "../lib/challenges.js";
import { QUEUE_RETRY_AFTER_SECONDS } from "../lib/constants.js";
import { unpackFrameBase64 } from "../lib/frames.js";
import { saveGradeResult } from "../lib/grade-result.js";
import { logger } from "../lib/logger.js";
import { runLuaInWorker } from "../lib/lua-runner.js";
import { QueueFullError, gradeSemaphore } from "../lib/semaphore.js";
import { supabase } from "../lib/supabase.js";
import { verifyQstashSignature } from "../middleware/verify-qstash.js";
import type { RequestIdVariables } from "../middleware/request-logger.js";

export const gradeRoute = new Hono<{ Variables: RequestIdVariables }>();

gradeRoute.post("/", verifyQstashSignature, async (c) => {
  let body: unknown;
  try {
    body = await c.req.json();
  } catch {
    return c.json<ApiErrorResponse>(
      { code: "VALIDATION_ERROR", message: "Invalid JSON body" },
      400,
    );
  }

  const parsed = GradeJobRequestSchema.safeParse(body);
  if (!parsed.success) {
    return c.json<ApiErrorResponse>(
      {
        code: "VALIDATION_ERROR",
        message: "Invalid grade job request",
        details: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      400,
    );
  }

  const { submissionId } = parsed.data;

  const { data: submission, error: submissionError } = await supabase
    .from("submissions")
    .select("id, challenge_id, lua_code, status")
    .eq("id", submissionId)
    .maybeSingle();

  if (submissionError) {
    logger.error(
      { err: submissionError, requestId: c.get("requestId"), submissionId },
      "Failed to load submission",
    );
    return c.json<ApiErrorResponse>(
      { code: "INTERNAL_ERROR", message: "Failed to load submission" },
      500,
    );
  }

  if (!submission) {
    return c.json<ApiErrorResponse>(
      { code: "NOT_FOUND", message: "Submission not found" },
      404,
    );
  }

  if (submission.status !== "PENDING") {
    return c.json<GradeJobResponse>(
      {
        ok: true,
        submissionId: submission.id,
        status: submission.status as SubmissionStatus,
      },
      200,
    );
  }

  let challenge: JudgeChallengeRow | null;
  try {
    challenge = await getJudgeChallenge(submission.challenge_id);
  } catch (challengeError) {
    logger.error(
      {
        err: challengeError,
        requestId: c.get("requestId"),
        submissionId,
        challengeId: submission.challenge_id,
      },
      "Failed to load challenge",
    );
    return c.json<ApiErrorResponse>(
      { code: "INTERNAL_ERROR", message: "Failed to load challenge" },
      500,
    );
  }

  if (!challenge) {
    return c.json<ApiErrorResponse>(
      { code: "NOT_FOUND", message: "Challenge not found" },
      404,
    );
  }

  const timestamps = challenge.test_timestamps as number[];
  const encodedTestFrames = challenge.test_frames as string[];

  let status: SubmissionStatus;
  let matchPercent: number | null = null;
  let executionMs: number | null = null;
  let errorMessage: string | null = null;

  if (
    !Array.isArray(timestamps) ||
    !Array.isArray(encodedTestFrames) ||
    encodedTestFrames.length === 0 ||
    encodedTestFrames.length !== timestamps.length
  ) {
    status = "ERROR";
    errorMessage =
      "Challenge test frames are missing or out of sync with test timestamps";
  } else {
    let refFrames: Uint8Array[];
    let userResult: Awaited<ReturnType<typeof runLuaInWorker>>;
    try {
      const outcome = await gradeSemaphore.run(async () => {
        const decoded = encodedTestFrames.map(unpackFrameBase64);
        const result = await runLuaInWorker(
          submission.lua_code,
          timestamps,
          HARD_TIMEOUT_MS,
          challenge.grid_size,
        );
        return { decoded, result };
      });
      refFrames = outcome.decoded;
      userResult = outcome.result;
    } catch (err) {
      if (err instanceof QueueFullError) {
        logger.warn(
          { requestId: c.get("requestId"), submissionId },
          "Grade queue is full",
        );
        c.header("Retry-After", QUEUE_RETRY_AFTER_SECONDS);
        return c.json<ApiErrorResponse>(
          { code: "SERVICE_UNAVAILABLE", message: err.message },
          503,
        );
      }
      throw err;
    }

    if (!userResult.ok) {
      status = userResult.timedOut ? "TIMEOUT" : "ERROR";
      errorMessage = userResult.errorMessage;
    } else {
      let matchedPixels = 0;
      let totalPixels = 0;
      let invalidFrame = false;

      for (let f = 0; f < refFrames.length; f++) {
        const refFrame = refFrames[f];
        const userFrame = userResult.frames[f];
        if (refFrame.length === 0 || refFrame.length !== userFrame.length) {
          invalidFrame = true;
          break;
        }
        totalPixels += refFrame.length;
        for (let i = 0; i < refFrame.length; i++) {
          if (userFrame[i] === refFrame[i]) {
            matchedPixels++;
          }
        }
      }

      if (invalidFrame || totalPixels === 0) {
        status = "ERROR";
        errorMessage = "Challenge test frames are invalid or empty";
      } else {
        matchPercent = (matchedPixels / totalPixels) * 100;
        executionMs = Math.round(userResult.executionMs);
        status = matchedPixels === totalPixels ? "PASSED" : "FAILED";
      }
    }
  }

  const { error: updateError } = await saveGradeResult({
    submissionId,
    status,
    matchPercent,
    executionMs,
    errorMessage,
  });

  if (updateError) {
    logger.error(
      { err: updateError, requestId: c.get("requestId"), submissionId, status },
      "Failed to save grade result",
    );
    return c.json<ApiErrorResponse>(
      { code: "INTERNAL_ERROR", message: "Failed to save grade result" },
      500,
    );
  }

  if (status === "PASSED") {
    await incrementCache(
      buildCacheKey(["leaderboard", "ver", submission.challenge_id]),
    );
  }

  logger.info(
    {
      requestId: c.get("requestId"),
      submissionId,
      challengeId: submission.challenge_id,
      status,
      matchPercent,
      executionMs,
    },
    "Submission graded",
  );

  return c.json<GradeJobResponse>(
    {
      ok: true,
      submissionId,
      status,
    },
    200,
  );
});

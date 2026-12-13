import { Hono } from "hono";
import {
  GradeJobRequestSchema,
  type ApiErrorResponse,
  type GradeJobResponse,
  type SubmissionStatus,
} from "@mixiblox/shared";
import { USER_CODE_TIMEOUT_MS } from "../lib/constants.js";
import { saveGradeResult } from "../lib/grade-result.js";
import { runLuaInWorker } from "../lib/lua-runner.js";
import { supabase } from "../lib/supabase.js";
import { verifyQstashSignature } from "../middleware/verify-qstash.js";

export const gradeRoute = new Hono();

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
    return c.json<ApiErrorResponse>(
      { code: "INTERNAL_ERROR", message: submissionError.message },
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

  const { data: challenge, error: challengeError } = await supabase
    .from("challenges")
    .select("id, reference_lua, test_timestamps")
    .eq("id", submission.challenge_id)
    .maybeSingle();

  if (challengeError) {
    return c.json<ApiErrorResponse>(
      { code: "INTERNAL_ERROR", message: challengeError.message },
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

  let status: SubmissionStatus;
  let matchPercent: number | null = null;
  let executionMs: number | null = null;
  let errorMessage: string | null = null;

  const refResult = await runLuaInWorker(challenge.reference_lua, timestamps);
  if (!refResult.ok) {
    status = "ERROR";
    errorMessage = refResult.errorMessage;
  } else {
    const userResult = await runLuaInWorker(
      submission.lua_code,
      timestamps,
      USER_CODE_TIMEOUT_MS,
    );

    if (!userResult.ok) {
      status = userResult.timedOut ? "TIMEOUT" : "ERROR";
      errorMessage = userResult.errorMessage;
    } else {
      let matchedPixels = 0;
      let totalPixels = 0;

      for (let f = 0; f < refResult.frames.length; f++) {
        const refFrame = refResult.frames[f];
        const userFrame = userResult.frames[f];
        totalPixels += refFrame.length;
        for (let i = 0; i < refFrame.length; i++) {
          if (userFrame[i] === refFrame[i]) {
            matchedPixels++;
          }
        }
      }

      matchPercent = (matchedPixels / totalPixels) * 100;
      executionMs = Math.round(userResult.executionMs);
      status = matchedPixels === totalPixels ? "PASSED" : "FAILED";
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
    return c.json<ApiErrorResponse>(
      { code: "INTERNAL_ERROR", message: updateError.message },
      500,
    );
  }

  return c.json<GradeJobResponse>(
    {
      ok: true,
      submissionId,
      status,
    },
    200,
  );
});

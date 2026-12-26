import { Hono } from "hono";
import { badRequest, internalError } from "../lib/errors.js";
import { parseGradeFailureSubmissionId } from "../lib/qstash.js";
import { markSubmissionError } from "../lib/submissions.js";
import { verifyQstashSignature } from "../middleware/verify-qstash.js";

export const webhooksRoute = new Hono();

webhooksRoute.post(
  "/qstash/grade-failure",
  verifyQstashSignature,
  async (c) => {
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json(badRequest("Invalid JSON body"), 400);
    }

    const submissionId = parseGradeFailureSubmissionId(body);
    if (!submissionId) {
      return c.json(badRequest("Invalid QStash failure callback payload"), 400);
    }

    try {
      await markSubmissionError(
        submissionId,
        "Grade job failed after retries",
      );
      return c.json({ ok: true, submissionId }, 200);
    } catch {
      return c.json(internalError("Failed to mark submission as error"), 500);
    }
  },
);

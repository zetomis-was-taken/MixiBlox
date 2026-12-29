import { Receiver } from "@upstash/qstash";
import { GradeJobRequestSchema } from "@mixiblox/shared";

export const GRADE_FAILURE_WEBHOOK_PATH = "/api/webhooks/qstash/grade-failure";

export const qstashReceiver = new Receiver({
  currentSigningKey: process.env.QSTASH_CURRENT_SIGNING_KEY,
  nextSigningKey: process.env.QSTASH_NEXT_SIGNING_KEY,
});

export function getGradeFailureCallbackUrl(): string {
  const publicUrl = process.env.CORE_API_PUBLIC_URL?.trim();
  if (!publicUrl) {
    throw new Error("Missing CORE_API_PUBLIC_URL");
  }
  return `${publicUrl.replace(/\/+$/, "")}${GRADE_FAILURE_WEBHOOK_PATH}`;
}

export function parseGradeFailureSubmissionId(body: unknown): string | null {
  if (!body || typeof body !== "object") {
    return null;
  }

  const sourceBody = (body as { sourceBody?: unknown }).sourceBody;
  if (typeof sourceBody !== "string") {
    return null;
  }

  try {
    const decoded = Buffer.from(sourceBody, "base64").toString("utf8");
    const parsed = GradeJobRequestSchema.safeParse(JSON.parse(decoded));
    return parsed.success ? parsed.data.submissionId : null;
  } catch {
    return null;
  }
}

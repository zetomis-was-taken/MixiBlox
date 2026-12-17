import { Client } from "@upstash/qstash";
import type {
  CreateSubmissionResponse,
  GradeJobRequest,
} from "@mixiblox/shared";
import { isDevelopment } from "./env.js";
import { supabase } from "./supabase.js";

const DEFAULT_DEV_JUDGE_WORKER_URL = "http://localhost:4001";
const DEV_DISPATCH_TIMEOUT_MS = 12_000;
const textEncoder = new TextEncoder();

let qstashClient: Client | null = null;

function getQstashClient(): Client {
  if (!qstashClient) {
    const token = process.env.QSTASH_TOKEN;
    if (!token) {
      throw new Error("Missing QSTASH_TOKEN");
    }
    qstashClient = new Client({
      token,
      baseUrl: process.env.QSTASH_URL,
    });
  }
  return qstashClient;
}

function getJudgeGradeUrl(): string {
  const baseUrl =
    process.env.JUDGE_WORKER_URL ||
    (isDevelopment() ? DEFAULT_DEV_JUDGE_WORKER_URL : undefined);

  if (!baseUrl) {
    throw new Error("Missing JUDGE_WORKER_URL");
  }

  return `${baseUrl.replace(/\/$/, "")}/grade`;
}

export async function challengeExists(challengeId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from("challenges")
    .select("id")
    .eq("id", challengeId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data !== null;
}

export async function createPendingSubmission(
  userId: string,
  challengeId: string,
  luaCode: string,
): Promise<CreateSubmissionResponse> {
  const codeLength = textEncoder.encode(luaCode).length;

  const { data, error } = await supabase
    .from("submissions")
    .insert({
      user_id: userId,
      challenge_id: challengeId,
      lua_code: luaCode,
      code_length: codeLength,
      status: "PENDING",
    })
    .select("id, status")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return {
    id: data.id,
    status: data.status,
  };
}

export async function markSubmissionError(
  submissionId: string,
  errorMessage: string,
): Promise<void> {
  const { error } = await supabase
    .from("submissions")
    .update({
      status: "ERROR",
      error_message: errorMessage,
    })
    .eq("id", submissionId);

  if (error) {
    throw new Error(error.message);
  }
}

export async function dispatchGradeJob(submissionId: string): Promise<void> {
  const url = getJudgeGradeUrl();
  const payload: GradeJobRequest = { submissionId };

  if (isDevelopment()) {
    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(DEV_DISPATCH_TIMEOUT_MS),
    })
      .then((res) => {
        if (!res.ok) {
          return markSubmissionError(
            submissionId,
            `Judge worker returned HTTP ${res.status}`,
          ).catch(() => {});
        }
      })
      .catch((err) => {
        console.error("Failed to dispatch grade job in dev:", err);
        const message =
          err instanceof Error ? err.message : "Failed to dispatch grade job";
        return markSubmissionError(submissionId, message).catch(() => {});
      });
    return;
  }

  const client = getQstashClient();
  await client.publishJSON({
    url,
    body: payload,
  });
}

import { Client } from "@upstash/qstash";
import { buildCacheKey, withCache } from "@mixiblox/redis";
import type {
  CreateSubmissionResponse,
  GradeJobRequest,
  ListSubmissionsQuery,
  ListSubmissionsResponse,
  SubmissionDetail,
  SubmissionSortBy,
  SubmissionStatus,
  SubmissionSummary,
} from "@mixiblox/shared";
import { isDevelopment } from "./env.js";
import { logger } from "./logger.js";
import { getGradeFailureCallbackUrl } from "./qstash.js";
import { supabase } from "./supabase.js";

const DEFAULT_DEV_JUDGE_WORKER_URL = "http://localhost:4001";
const DEV_DISPATCH_TIMEOUT_MS = 12_000;
const CHALLENGE_EXISTS_CACHE_TTL_SECONDS = 300;
const QSTASH_GRADE_FLOW_CONTROL_KEY = "judge-grade";
const DEFAULT_QSTASH_GRADE_PARALLELISM = 2;
const textEncoder = new TextEncoder();

interface SubmissionChallengeRow {
  title: string;
  slug: string;
}

interface SubmissionSummaryRow {
  id: string;
  user_id: string;
  challenge_id: string;
  code_length: number;
  status: SubmissionStatus;
  match_percent: number | null;
  execution_ms: number | null;
  error_message: string | null;
  created_at: string;
  challenges: SubmissionChallengeRow;
}

interface SubmissionDetailRow extends SubmissionSummaryRow {
  lua_code: string;
}

const SUMMARY_COLUMNS =
  "id, user_id, challenge_id, code_length, status, match_percent, execution_ms, error_message, created_at, challenges!inner(title, slug)";
const DETAIL_COLUMNS =
  "id, user_id, challenge_id, lua_code, code_length, status, match_percent, execution_ms, error_message, created_at, challenges!inner(title, slug)";

const SORT_COLUMN_MAP: Record<SubmissionSortBy, string> = {
  createdAt: "created_at",
  codeLength: "code_length",
  executionMs: "execution_ms",
  matchPercent: "match_percent",
};

function mapSubmissionSummary(row: SubmissionSummaryRow): SubmissionSummary {
  return {
    id: row.id,
    userId: row.user_id,
    challengeId: row.challenge_id,
    challengeTitle: row.challenges.title,
    challengeSlug: row.challenges.slug,
    codeLength: row.code_length,
    status: row.status,
    matchPercent: row.match_percent,
    executionMs: row.execution_ms,
    errorMessage: row.error_message,
    createdAt: row.created_at,
  };
}

function mapSubmissionDetail(row: SubmissionDetailRow): SubmissionDetail {
  return {
    ...mapSubmissionSummary(row),
    luaCode: row.lua_code,
  };
}

export async function listUserSubmissions(
  userId: string,
  query: ListSubmissionsQuery,
): Promise<ListSubmissionsResponse> {
  const { page, limit, challengeId, status, sortBy, order } = query;
  const ascending = order === "asc";
  const from = (page - 1) * limit;
  const to = from + limit - 1;
  const sortColumn = SORT_COLUMN_MAP[sortBy];

  let req = supabase
    .from("submissions")
    .select(SUMMARY_COLUMNS, { count: "exact" })
    .eq("user_id", userId);

  if (challengeId) {
    req = req.eq("challenge_id", challengeId);
  }

  if (status) {
    req = req.eq("status", status);
  }

  req = req.order(sortColumn, { ascending, nullsFirst: false });
  if (sortColumn !== "created_at") {
    req = req.order("created_at", { ascending: false });
  }
  req = req.order("id", { ascending: false });

  const { data, count, error } = await req.range(from, to);
  if (error) {
    throw new Error(error.message);
  }

  const total = count ?? 0;
  const rows = (data ?? []) as unknown as SubmissionSummaryRow[];

  return {
    items: rows.map(mapSubmissionSummary),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getUserSubmissionById(
  userId: string,
  submissionId: string,
): Promise<SubmissionDetail | null> {
  const { data, error } = await supabase
    .from("submissions")
    .select(DETAIL_COLUMNS)
    .eq("id", submissionId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return mapSubmissionDetail(data as unknown as SubmissionDetailRow);
}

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

function getQstashGradeParallelism(): number {
  const n = Number(process.env.QSTASH_GRADE_PARALLELISM);
  return Number.isInteger(n) && n >= 1 ? n : DEFAULT_QSTASH_GRADE_PARALLELISM;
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
  const exists = await withCache<true | null>({
    key: buildCacheKey(["challenges", "exists", challengeId]),
    ttlSeconds: CHALLENGE_EXISTS_CACHE_TTL_SECONDS,
    fetcher: async () => {
      const { data, error } = await supabase
        .from("challenges")
        .select("id")
        .eq("id", challengeId)
        .maybeSingle();

      if (error) {
        throw new Error(error.message);
      }

      return data ? true : null;
    },
  });

  return exists === true;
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
    .eq("id", submissionId)
    .eq("status", "PENDING");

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
          ).catch((markErr) => {
            logger.warn(
              { err: markErr, submissionId },
              "Failed to mark submission as error after non-OK dispatch",
            );
          });
        }
      })
      .catch((err) => {
        logger.error({ err, submissionId }, "Failed to dispatch grade job in dev");
        const message =
          err instanceof Error ? err.message : "Failed to dispatch grade job";
        return markSubmissionError(submissionId, message).catch((markErr) => {
          logger.warn(
            { err: markErr, submissionId },
            "Failed to mark submission as error after dispatch failure",
          );
        });
      });
    return;
  }

  const client = getQstashClient();
  const failureCallback = getGradeFailureCallbackUrl();
  await client.publishJSON({
    url,
    body: payload,
    failureCallback,
    flowControl: {
      key: QSTASH_GRADE_FLOW_CONTROL_KEY,
      parallelism: getQstashGradeParallelism(),
    },
  });
}

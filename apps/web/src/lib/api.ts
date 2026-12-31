import { ApiErrorResponseSchema, type ApiErrorDetail } from "@mixiblox/shared";
import type { z } from "zod";
import { env } from "./env";
import { supabase } from "./supabase";

const BASE_URL = env.VITE_API_URL.replace(/\/+$/, "");

let pendingSignOut: Promise<void> | null = null;

export function isAbortError(err: unknown): boolean {
  return err instanceof DOMException && err.name === "AbortError";
}

function signOutLocallyOnce(): Promise<void> {
  if (!pendingSignOut) {
    pendingSignOut = supabase.auth
      .signOut({ scope: "local" })
      .then(() => undefined)
      .catch(() => undefined)
      .finally(() => {
        pendingSignOut = null;
      });
  }
  return pendingSignOut;
}

const MAX_RETRY_AFTER_SECONDS = 3600;

function parseRetryAfterSeconds(header: string | null): number | undefined {
  if (!header) {
    return undefined;
  }
  const trimmed = header.trim();
  if (/^\d+$/.test(trimmed)) {
    const seconds = Number(trimmed);
    return seconds > 0 ? Math.min(seconds, MAX_RETRY_AFTER_SECONDS) : undefined;
  }
  if (Number.isFinite(Number(trimmed))) {
    return undefined;
  }
  const dateMs = Date.parse(trimmed);
  if (!Number.isNaN(dateMs)) {
    const diff = Math.ceil((dateMs - Date.now()) / 1000);
    return diff > 0 ? Math.min(diff, MAX_RETRY_AFTER_SECONDS) : undefined;
  }
  return undefined;
}

export class ApiError extends Error {
  readonly code: string;
  readonly status?: number;
  readonly details?: ApiErrorDetail[];
  readonly retryAfterSeconds?: number;

  constructor(
    code: string,
    message: string,
    details?: ApiErrorDetail[],
    status?: number,
    retryAfterSeconds?: number,
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.details = details;
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

interface ApiRequestOptions<T> {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  headers?: HeadersInit;
  signal?: AbortSignal;
  schema?: z.ZodType<T>;
}

async function parseJsonSafely(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;

  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

async function apiRequest<T = void>(
  path: string,
  options: ApiRequestOptions<T> = {},
): Promise<T> {
  const { method = "GET", body, signal, schema } = options;

  const headers = new Headers(options.headers);
  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  let accessToken: string | undefined;
  try {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    accessToken = session?.access_token;
  } catch (err) {
    throw new ApiError(
      "AUTH_ERROR",
      err instanceof Error ? err.message : "Failed to read auth session",
    );
  }

  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const url = `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (isAbortError(err)) {
      throw err;
    }
    throw new ApiError(
      "NETWORK_ERROR",
      err instanceof Error ? err.message : "Network request failed",
    );
  }

  if (response.ok && response.status === 204) {
    return undefined as T;
  }

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    const parsedError = ApiErrorResponseSchema.safeParse(data);
    if (
      response.status === 401 &&
      accessToken &&
      !(
        parsedError.success &&
        parsedError.data.code === "INVALID_CURRENT_PASSWORD"
      )
    ) {
      await signOutLocallyOnce();
    }

    const retryAfterSeconds =
      response.status === 429
        ? parseRetryAfterSeconds(response.headers.get("Retry-After"))
        : undefined;

    if (parsedError.success) {
      throw new ApiError(
        parsedError.data.code,
        parsedError.data.message,
        parsedError.data.details,
        response.status,
        retryAfterSeconds,
      );
    }

    throw new ApiError(
      "UNKNOWN_ERROR",
      response.statusText || `Request failed with status ${response.status}`,
      undefined,
      response.status,
      retryAfterSeconds,
    );
  }

  if (schema) {
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      const details: ApiErrorDetail[] = parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));
      throw new ApiError(
        "INVALID_RESPONSE",
        "Response failed validation",
        details,
        response.status,
      );
    }
    return parsed.data;
  }

  return data as T;
}

type MethodOptions<T> = Omit<ApiRequestOptions<T>, "method" | "body">;

export const api = {
  get: <T>(path: string, options?: MethodOptions<T>) =>
    apiRequest<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: MethodOptions<T>) =>
    apiRequest<T>(path, { ...options, method: "POST", body }),
  put: <T>(path: string, body?: unknown, options?: MethodOptions<T>) =>
    apiRequest<T>(path, { ...options, method: "PUT", body }),
  patch: <T>(path: string, body?: unknown, options?: MethodOptions<T>) =>
    apiRequest<T>(path, { ...options, method: "PATCH", body }),
  delete: <T>(path: string, options?: MethodOptions<T>) =>
    apiRequest<T>(path, { ...options, method: "DELETE" }),
};

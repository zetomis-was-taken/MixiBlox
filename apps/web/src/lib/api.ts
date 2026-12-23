import { ApiErrorResponseSchema, type ApiErrorDetail } from "@mixiblox/shared";
import type { z } from "zod";
import { env } from "./env";
import { supabase } from "./supabase";

const BASE_URL = env.VITE_API_URL.replace(/\/+$/, "");

export class ApiError extends Error {
  readonly code: string;
  readonly status?: number;
  readonly details?: ApiErrorDetail[];

  constructor(
    code: string,
    message: string,
    details?: ApiErrorDetail[],
    status?: number,
  ) {
    super(message);
    this.name = "ApiError";
    this.code = code;
    this.details = details;
    this.status = status;
  }
}

export interface ApiRequestOptions<T> {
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

export async function apiRequest<T = void>(
  path: string,
  options: ApiRequestOptions<T> = {},
): Promise<T> {
  const { method = "GET", body, signal, schema } = options;

  const headers = new Headers(options.headers);
  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (session?.access_token) {
    headers.set("Authorization", `Bearer ${session.access_token}`);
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
    if (err instanceof DOMException && err.name === "AbortError") {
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
    if (response.status === 401 && session?.access_token) {
      try {
        await supabase.auth.signOut({ scope: "local" });
      } catch {}
    }

    const parsedError = ApiErrorResponseSchema.safeParse(data);
    if (parsedError.success) {
      throw new ApiError(
        parsedError.data.code,
        parsedError.data.message,
        parsedError.data.details,
        response.status,
      );
    }

    throw new ApiError(
      "UNKNOWN_ERROR",
      response.statusText || `Request failed with status ${response.status}`,
      undefined,
      response.status,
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

import type { ApiErrorDetail, ApiErrorResponse } from "@mixiblox/shared";

export function badRequest(
  message: string,
  details?: ApiErrorDetail[],
): ApiErrorResponse {
  return details
    ? { code: "BAD_REQUEST", message, details }
    : { code: "BAD_REQUEST", message };
}

export function unauthorized(message: string): ApiErrorResponse {
  return { code: "UNAUTHORIZED", message };
}

export function notFound(message: string): ApiErrorResponse {
  return { code: "NOT_FOUND", message };
}

export function conflict(message: string): ApiErrorResponse {
  return { code: "CONFLICT", message };
}

export function tooManyRequests(message: string): ApiErrorResponse {
  return { code: "TOO_MANY_REQUESTS", message };
}

export function internalError(message: string): ApiErrorResponse {
  return { code: "INTERNAL_ERROR", message };
}

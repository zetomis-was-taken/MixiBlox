import type { ApiErrorResponse } from "@mixiblox/shared";

export function unauthorized(message: string): ApiErrorResponse {
  return { code: "UNAUTHORIZED", message };
}

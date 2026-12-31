import { randomUUID } from "node:crypto";
import { createMiddleware } from "hono/factory";
import { logger } from "../lib/logger.js";

export type RequestIdVariables = {
  requestId: string;
};

const REQUEST_ID_REGEX = /^[a-zA-Z0-9._-]{1,128}$/;

export const requestLogger = createMiddleware<{ Variables: RequestIdVariables }>(
  async (c, next) => {
    const incomingId = c.req.header("x-request-id")?.trim();
    const requestId =
      incomingId && REQUEST_ID_REGEX.test(incomingId)
        ? incomingId
        : randomUUID();
    c.set("requestId", requestId);
    c.header("x-request-id", requestId);

    const start = performance.now();
    await next();
    const durationMs = Math.round((performance.now() - start) * 100) / 100;

    const path = c.req.path;
    const status = c.res.status;
    const fields = {
      requestId,
      method: c.req.method,
      path,
      status,
      durationMs,
    };

    if (status >= 500) {
      logger.error(fields, "HTTP request");
    } else if (status >= 400) {
      logger.warn(fields, "HTTP request");
    } else if (path.startsWith("/health")) {
      logger.debug(fields, "HTTP request");
    } else {
      logger.info(fields, "HTTP request");
    }
  },
);

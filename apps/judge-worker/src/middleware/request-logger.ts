import { randomUUID } from "node:crypto";
import { createMiddleware } from "hono/factory";
import { logger } from "../lib/logger.js";

export type RequestIdVariables = {
  requestId: string;
};

export const requestLogger = createMiddleware<{ Variables: RequestIdVariables }>(
  async (c, next) => {
    const requestId = c.req.header("x-request-id") || randomUUID();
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

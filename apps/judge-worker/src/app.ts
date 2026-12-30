import { Hono } from "hono";
import type { ApiErrorResponse } from "@mixiblox/shared";
import { logger } from "./lib/logger.js";
import {
  requestLogger,
  type RequestIdVariables,
} from "./middleware/request-logger.js";
import { gradeRoute } from "./routes/grade.js";
import { healthRoute } from "./routes/health.js";

export const app = new Hono<{ Variables: RequestIdVariables }>();

app.use("*", requestLogger);

app.onError((err, c) => {
  logger.error(
    { err, requestId: c.get("requestId"), method: c.req.method, path: c.req.path },
    "Unhandled error",
  );
  return c.json<ApiErrorResponse>(
    { code: "INTERNAL_ERROR", message: "Internal server error" },
    500,
  );
});

app.route("/health", healthRoute);
app.route("/grade", gradeRoute);

import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { isDevelopment } from "./lib/env.js";
import { internalError } from "./lib/errors.js";
import { logger } from "./lib/logger.js";
import {
  requestLogger,
  type RequestIdVariables,
} from "./middleware/request-logger.js";
import { challengesRoute } from "./routes/challenges.js";
import { healthRoute } from "./routes/health.js";
import { leaderboardRoute } from "./routes/leaderboard.js";
import { profilesRoute } from "./routes/profiles.js";
import { submissionsRoute } from "./routes/submissions.js";
import { webhooksRoute } from "./routes/webhooks.js";

const allowedOrigins = (
  process.env.CORS_ORIGINS ?? (isDevelopment() ? "http://localhost:5173" : "")
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const MAX_REQUEST_BODY_BYTES = 128 * 1024;

export const app = new Hono<{ Variables: RequestIdVariables }>();

app.use("*", requestLogger);
app.use(
  "*",
  bodyLimit({
    maxSize: MAX_REQUEST_BODY_BYTES,
    onError: (c) =>
      c.json(
        { code: "PAYLOAD_TOO_LARGE", message: "Request body too large" },
        413,
      ),
  }),
);

app.onError((err, c) => {
  logger.error(
    { err, requestId: c.get("requestId"), method: c.req.method, path: c.req.path },
    "Unhandled error",
  );
  return c.json(internalError("Internal server error"), 500);
});

app.use(
  "*",
  cors({
    origin: allowedOrigins,
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "x-request-id"],
    exposeHeaders: [
      "x-request-id",
      "Retry-After",
      "X-RateLimit-Limit",
      "X-RateLimit-Remaining",
      "X-RateLimit-Reset",
    ],
    credentials: true,
  }),
);

app.route("/health", healthRoute);
app.route("/api/challenges", challengesRoute);
app.route("/api/leaderboard", leaderboardRoute);
app.route("/api/profiles", profilesRoute);
app.route("/api/submissions", submissionsRoute);
app.route("/api/webhooks", webhooksRoute);

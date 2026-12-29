import { Hono } from "hono";
import { cors } from "hono/cors";
import { isDevelopment } from "./lib/env.js";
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

export const app = new Hono();

app.use(
  "*",
  cors({
    origin: allowedOrigins,
    allowMethods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.route("/health", healthRoute);
app.route("/api/challenges", challengesRoute);
app.route("/api/leaderboard", leaderboardRoute);
app.route("/api/profiles", profilesRoute);
app.route("/api/submissions", submissionsRoute);
app.route("/api/webhooks", webhooksRoute);

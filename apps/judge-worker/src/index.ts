import "dotenv/config";
import { serve } from "@hono/node-server";
import { logger } from "./lib/logger.js";

const REQUIRED_PROD_ENV = [
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "QSTASH_CURRENT_SIGNING_KEY",
  "QSTASH_NEXT_SIGNING_KEY",
  "JUDGE_PUBLIC_URL",
] as const;

if (process.env.NODE_ENV !== "development") {
  const missing = REQUIRED_PROD_ENV.filter((key) => !process.env[key]?.trim());
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
}

const { app } = await import("./app.js");
const port = Number(process.env.PORT) || 4001;

const server = serve({ fetch: app.fetch, port }, (info) => {
  logger.info({ port: info.port }, "Judge worker listening");
});

let shuttingDown = false;
const shutdown = () => {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close(() => {
    logger.flush(() => process.exit(0));
  });
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

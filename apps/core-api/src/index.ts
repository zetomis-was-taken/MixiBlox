import "dotenv/config";
import { serve } from "@hono/node-server";
import { assertRequiredEnv } from "./lib/env.js";
import { logger } from "./lib/logger.js";
import { runAvatarMaintenance } from "./lib/profiles.js";

const AVATAR_SWEEP_INTERVAL_MS = 6 * 60 * 60 * 1000;

assertRequiredEnv();

const { app } = await import("./app.js");

const port = Number(process.env.PORT) || 4000;

const server = serve({ fetch: app.fetch, port }, (info) => {
  logger.info({ port: info.port }, "Core API listening");
});

const avatarSweepTimer = setInterval(() => {
  void runAvatarMaintenance();
}, AVATAR_SWEEP_INTERVAL_MS);
avatarSweepTimer.unref();

let shuttingDown = false;
function shutdown(): void {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  clearInterval(avatarSweepTimer);
  server.close(() => {
    logger.flush(() => process.exit(0));
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

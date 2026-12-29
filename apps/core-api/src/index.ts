import "dotenv/config";
import { serve } from "@hono/node-server";
import { app } from "./app.js";
import { assertRequiredEnv } from "./lib/env.js";

assertRequiredEnv();

const port = Number(process.env.PORT) || 4000;

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`Core API listening on http://localhost:${info.port}`);
});

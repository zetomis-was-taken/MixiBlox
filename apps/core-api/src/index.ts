import "dotenv/config";
import { serve } from "@hono/node-server";
import { assertRequiredEnv } from "./lib/env.js";

assertRequiredEnv();

const { app } = await import("./app.js");

const port = Number(process.env.PORT) || 4000;

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`Core API listening on http://localhost:${info.port}`);
});

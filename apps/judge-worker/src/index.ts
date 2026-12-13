import { serve } from "@hono/node-server";
import { Hono } from "hono";

const app = new Hono();

const port = Number(process.env.PORT) || 4001;

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`Judge worker listening on http://localhost:${info.port}`);
});

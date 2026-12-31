import { Hono } from "hono";
import { logger } from "../lib/logger.js";
import { supabase } from "../lib/supabase.js";

export const healthRoute = new Hono();

healthRoute.get("/live", (c) => {
  return c.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
      message: "Judge worker is alive",
    },
    200,
  );
});

healthRoute.get("/", async (c) => {
  const timestamp = new Date().toISOString();
  const { error } = await supabase
    .from("challenges")
    .select("id", { head: true, count: "exact" });

  if (error) {
    logger.error({ err: error }, "Supabase health check failed");
    return c.json(
      {
        status: "error",
        supabase: "disconnected",
        timestamp,
        message: "Supabase unavailable",
      },
      503,
    );
  }

  return c.json(
    {
      status: "ok",
      supabase: "connected",
      timestamp,
      message: "Judge worker is running",
    },
    200,
  );
});

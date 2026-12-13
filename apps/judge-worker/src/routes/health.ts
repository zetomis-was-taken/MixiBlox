import { Hono } from "hono";
import { supabase } from "../lib/supabase.js";

export const healthRoute = new Hono();

healthRoute.get("/", async (c) => {
  const timestamp = new Date().toISOString();
  const { error } = await supabase
    .from("challenges")
    .select("id", { head: true, count: "exact" });

  if (error) {
    return c.json(
      {
        status: "error",
        supabase: "disconnected",
        timestamp,
        message: error.message,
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

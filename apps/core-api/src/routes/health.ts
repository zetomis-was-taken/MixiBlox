import { Hono } from "hono";
import { getMissingRequiredEnvVars, isDevelopment } from "../lib/env.js";
import { checkQstash, checkSupabase } from "../lib/health.js";

export const healthRoute = new Hono();

healthRoute.get("/", (c) => {
  return c.json(
    {
      status: "ok",
      timestamp: new Date().toISOString(),
      message: "Core API is running",
    },
    200,
  );
});

healthRoute.get("/ready", async (c) => {
  const timestamp = new Date().toISOString();
  const [supabaseCheck, qstashCheck] = await Promise.all([
    checkSupabase(),
    checkQstash(),
  ]);

  const errors: string[] = [];
  if (!isDevelopment()) {
    const missingEnv = getMissingRequiredEnvVars();
    if (missingEnv.length > 0) {
      errors.push(`env: Missing ${missingEnv.join(", ")}`);
    }
  }
  if (supabaseCheck.status === "disconnected") {
    errors.push(`supabase: ${supabaseCheck.message}`);
  }
  if (qstashCheck.status === "disconnected") {
    errors.push(`qstash: ${qstashCheck.message}`);
  }

  if (errors.length > 0) {
    return c.json(
      {
        status: "error",
        supabase: supabaseCheck.status,
        qstash: qstashCheck.status,
        timestamp,
        message: errors.join("; "),
      },
      503,
    );
  }

  return c.json(
    {
      status: "ok",
      supabase: supabaseCheck.status,
      qstash: qstashCheck.status,
      timestamp,
      message: "Core API is ready",
    },
    200,
  );
});

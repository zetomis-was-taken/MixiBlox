import { Hono } from "hono";
import { isDevelopment } from "../lib/env.js";
import { supabase } from "../lib/supabase.js";

type DependencyCheck =
  | { status: "connected" | "skipped" }
  | { status: "disconnected"; message: string };

async function checkSupabase(): Promise<DependencyCheck> {
  const { error } = await supabase
    .from("challenges")
    .select("id", { head: true, count: "exact" });

  if (error) {
    return { status: "disconnected", message: error.message };
  }

  return { status: "connected" };
}

async function checkQstash(): Promise<DependencyCheck> {
  if (isDevelopment()) {
    return { status: "skipped" };
  }

  const url = process.env.QSTASH_URL;
  const token = process.env.QSTASH_TOKEN;

  if (!url || !token) {
    return {
      status: "disconnected",
      message: "Missing QSTASH_URL or QSTASH_TOKEN",
    };
  }

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/v2/keys`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!res.ok) {
      return {
        status: "disconnected",
        message: `QStash responded with ${res.status} ${res.statusText}`,
      };
    }

    return { status: "connected" };
  } catch (err) {
    return {
      status: "disconnected",
      message: err instanceof Error ? err.message : String(err),
    };
  }
}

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

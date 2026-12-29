import { isDevelopment } from "./env.js";
import { supabase } from "./supabase.js";

export type DependencyCheck =
  | { status: "connected" | "skipped" }
  | { status: "disconnected"; message: string };

export async function checkSupabase(): Promise<DependencyCheck> {
  const { error } = await supabase
    .from("challenges")
    .select("id", { head: true, count: "exact" });

  if (error) {
    return { status: "disconnected", message: error.message };
  }

  return { status: "connected" };
}

export async function checkQstash(): Promise<DependencyCheck> {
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
      signal: AbortSignal.timeout(5000),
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

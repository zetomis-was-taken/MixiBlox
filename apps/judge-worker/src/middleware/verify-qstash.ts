import { SignatureError } from "@upstash/qstash";
import type { ApiErrorResponse } from "@mixiblox/shared";
import { createMiddleware } from "hono/factory";
import { qstashReceiver } from "../lib/qstash.js";

export const verifyQstashSignature = createMiddleware(async (c, next) => {
  if (process.env.NODE_ENV === "development") {
    await next();
    return;
  }

  const signature = c.req.header("upstash-signature");
  if (!signature) {
    return c.json<ApiErrorResponse>(
      { code: "UNAUTHORIZED", message: "Missing Upstash-Signature header" },
      401,
    );
  }

  const publicUrl = process.env.JUDGE_PUBLIC_URL?.trim();
  if (!publicUrl) {
    return c.json<ApiErrorResponse>(
      { code: "INTERNAL_ERROR", message: "Missing JUDGE_PUBLIC_URL" },
      500,
    );
  }

  const body = await c.req.raw.clone().text();
  const url = `${publicUrl.replace(/\/+$/, "")}${c.req.path}`;

  try {
    await qstashReceiver.verify({
      signature,
      body,
      url,
      upstashRegion: c.req.header("upstash-region"),
    });
  } catch (err) {
    if (err instanceof SignatureError) {
      return c.json<ApiErrorResponse>(
        { code: "UNAUTHORIZED", message: "Invalid QStash signature" },
        401,
      );
    }

    return c.json<ApiErrorResponse>(
      {
        code: "INTERNAL_ERROR",
        message: err instanceof Error ? err.message : String(err),
      },
      500,
    );
  }

  await next();
});

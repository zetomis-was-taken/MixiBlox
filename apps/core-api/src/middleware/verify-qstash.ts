import { SignatureError } from "@upstash/qstash";
import { createMiddleware } from "hono/factory";
import { isDevelopment } from "../lib/env.js";
import { internalError, unauthorized } from "../lib/errors.js";
import { logger } from "../lib/logger.js";
import { qstashReceiver } from "../lib/qstash.js";

export const verifyQstashSignature = createMiddleware(async (c, next) => {
  if (isDevelopment()) {
    await next();
    return;
  }

  const signature = c.req.header("upstash-signature");
  if (!signature) {
    return c.json(unauthorized("Missing Upstash-Signature header"), 401);
  }

  const publicUrl = process.env.CORE_API_PUBLIC_URL?.trim();
  if (!publicUrl) {
    return c.json(internalError("Missing CORE_API_PUBLIC_URL"), 500);
  }

  const body = await c.req.raw.clone().text();
  const path = c.req.path.startsWith("/") ? c.req.path : `/${c.req.path}`;
  const url = `${publicUrl.replace(/\/+$/, "")}${path}`;

  try {
    await qstashReceiver.verify({
      signature,
      body,
      url,
      upstashRegion: c.req.header("upstash-region"),
    });
  } catch (err) {
    if (err instanceof SignatureError) {
      return c.json(unauthorized("Invalid QStash signature"), 401);
    }

    logger.error({ err, path: c.req.path }, "Failed to verify QStash signature");
    return c.json(internalError("Failed to verify QStash signature"), 500);
  }

  await next();
});

import { Hono } from "hono";
import { ListChallengesQuerySchema } from "@mixiblox/shared";
import { getChallengeBySlug, listChallenges } from "../lib/challenges.js";
import { badRequest, internalError, notFound } from "../lib/errors.js";
import { logger } from "../lib/logger.js";
import type { RequestIdVariables } from "../middleware/request-logger.js";

export const challengesRoute = new Hono<{ Variables: RequestIdVariables }>();

challengesRoute.get("/", async (c) => {
  const parsed = ListChallengesQuerySchema.safeParse(c.req.query());
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return c.json(badRequest("Invalid query parameters", details), 400);
  }

  try {
    const result = await listChallenges(parsed.data);
    return c.json(result, 200);
  } catch (err) {
    logger.error({ err, requestId: c.get("requestId") }, "Failed to fetch challenges");
    return c.json(internalError("Failed to fetch challenges"), 500);
  }
});

challengesRoute.get("/:slug", async (c) => {
  const slug = c.req.param("slug");

  try {
    const challenge = await getChallengeBySlug(slug);
    if (!challenge) {
      return c.json(notFound("Challenge not found"), 404);
    }
    return c.json(challenge, 200);
  } catch (err) {
    logger.error({ err, requestId: c.get("requestId"), slug }, "Failed to fetch challenge");
    return c.json(internalError("Failed to fetch challenge"), 500);
  }
});

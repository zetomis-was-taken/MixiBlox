import { Hono } from "hono";
import { LeaderboardQuerySchema } from "@mixiblox/shared";
import { badRequest, internalError, notFound } from "../lib/errors.js";
import { getChallengeLeaderboard } from "../lib/leaderboard.js";
import { logger } from "../lib/logger.js";
import type { RequestIdVariables } from "../middleware/request-logger.js";

export const leaderboardRoute = new Hono<{ Variables: RequestIdVariables }>();

leaderboardRoute.get("/:slug", async (c) => {
  const parsed = LeaderboardQuerySchema.safeParse(c.req.query());
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return c.json(badRequest("Invalid query parameters", details), 400);
  }

  const slug = c.req.param("slug");

  try {
    const result = await getChallengeLeaderboard(slug, parsed.data);
    if (!result) {
      return c.json(notFound("Challenge not found"), 404);
    }
    return c.json(result, 200);
  } catch (err) {
    logger.error({ err, requestId: c.get("requestId"), slug }, "Failed to fetch leaderboard");
    return c.json(internalError("Failed to fetch leaderboard"), 500);
  }
});

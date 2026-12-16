import { createMiddleware } from "hono/factory";
import { unauthorized } from "../lib/errors.js";
import { verifySupabaseJwt, type AuthUser } from "../lib/jwt.js";

export interface AuthVariables {
  user: AuthUser;
}

export const authMiddleware = createMiddleware<{ Variables: AuthVariables }>(
  async (c, next) => {
    const authHeader = c.req.header("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return c.json(
        unauthorized("Missing or invalid Authorization header"),
        401,
      );
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return c.json(
        unauthorized("Missing or invalid Authorization header"),
        401,
      );
    }

    try {
      const user = await verifySupabaseJwt(token);
      c.set("user", user);
    } catch {
      return c.json(unauthorized("Invalid or expired token"), 401);
    }

    await next();
  },
);

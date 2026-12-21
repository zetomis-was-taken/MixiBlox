import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Hono } from "hono";
import { signTestJwt } from "../test-utils.js";
import { verifySupabaseJwt } from "../lib/jwt.js";
import { authMiddleware, type AuthVariables } from "./auth.js";

const USER_ID = "11111111-1111-4111-8111-111111111111";

function createTestApp() {
  const testApp = new Hono<{ Variables: AuthVariables }>();
  testApp.get("/protected", authMiddleware, (c) => {
    return c.json(c.get("user"), 200);
  });
  return testApp;
}

describe("JWT verification & authMiddleware", () => {
  it("verifies a valid Supabase JWT and extracts user fields", async () => {
    const token = await signTestJwt({
      sub: USER_ID,
      email: "dev@example.com",
      role: "authenticated",
    });

    const user = await verifySupabaseJwt(token);
    assert.deepEqual(user, {
      id: USER_ID,
      email: "dev@example.com",
      role: "authenticated",
    });
  });

  it("rejects expired tokens, wrong audience, and missing subject", async () => {
    const expired = await signTestJwt({ exp: Math.floor(Date.now() / 1000) - 60 });
    await assert.rejects(() => verifySupabaseJwt(expired));

    const wrongAud = await signTestJwt({ aud: "other" });
    await assert.rejects(() => verifySupabaseJwt(wrongAud));

    const missingSub = await signTestJwt({ sub: null });
    await assert.rejects(() => verifySupabaseJwt(missingSub), /Invalid token subject/);
  });

  it("returns 401 for missing, non-Bearer, empty, or invalid Authorization headers", async () => {
    const testApp = createTestApp();

    const noHeader = await testApp.request("/protected");
    assert.equal(noHeader.status, 401);

    const basicHeader = await testApp.request("/protected", {
      headers: { Authorization: "Basic abc" },
    });
    assert.equal(basicHeader.status, 401);

    const emptyBearer = await testApp.request("/protected", {
      headers: { Authorization: "Bearer   " },
    });
    assert.equal(emptyBearer.status, 401);

    const badToken = await testApp.request("/protected", {
      headers: { Authorization: "Bearer invalid.jwt.token" },
    });
    assert.equal(badToken.status, 401);
  });

  it("attaches verified user to context and allows request through", async () => {
    const testApp = createTestApp();
    const token = await signTestJwt({ sub: USER_ID, email: "dev@example.com" });

    const res = await testApp.request("/protected", {
      headers: { Authorization: `Bearer ${token}` },
    });

    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), {
      id: USER_ID,
      email: "dev@example.com",
    });
  });
});

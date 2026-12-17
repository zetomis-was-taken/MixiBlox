import { createRemoteJWKSet, jwtVerify } from "jose";

export interface AuthUser {
  id: string;
  email?: string;
  role?: string;
}

const supabaseUrl = process.env.SUPABASE_URL!.replace(/\/$/, "");
const issuer = `${supabaseUrl}/auth/v1`;
const jwks = createRemoteJWKSet(new URL(`${issuer}/.well-known/jwks.json`));

export async function verifySupabaseJwt(token: string): Promise<AuthUser> {
  const { payload } = await jwtVerify(token, jwks, {
    issuer,
    audience: "authenticated",
    algorithms: ["ES256", "RS256"],
  });

  if (!payload.sub) {
    throw new Error("Invalid token subject");
  }

  return {
    id: payload.sub,
    email: typeof payload.email === "string" ? payload.email : undefined,
    role: typeof payload.role === "string" ? payload.role : undefined,
  };
}

import { exportJWK, generateKeyPair, SignJWT } from "jose";

process.env.SUPABASE_URL = "https://test.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
process.env.NODE_ENV = "test";

const TEST_ISSUER = "https://test.supabase.co/auth/v1";
const TEST_JWKS_URL = `${TEST_ISSUER}/.well-known/jwks.json`;

const { privateKey, publicKey } = await generateKeyPair("ES256");
const publicJwk = await exportJWK(publicKey);
publicJwk.kid = "test-key";
publicJwk.alg = "ES256";
publicJwk.use = "sig";

type FetchHandler = (
  input: string | URL | Request,
  init?: RequestInit,
) => Promise<Response> | Response;

let customFetchHandler: FetchHandler | null = null;

export function setFetchHandler(handler: FetchHandler | null): void {
  customFetchHandler = handler;
}

export type RedisResponseEntry = { result: unknown } | { error: string };

export function mockRedisFetch(
  handler: (command: unknown[]) => RedisResponseEntry,
): unknown[][] {
  const calls: unknown[][] = [];

  setFetchHandler(async (_input, init) => {
    const body = JSON.parse(String(init?.body ?? "[]"));
    const commands = Array.isArray(body[0]) ? body : [body];
    const results = commands.map((command: unknown[]) => {
      calls.push(command);
      return handler(command);
    });

    return new Response(
      JSON.stringify(Array.isArray(body[0]) ? results : results[0]),
      { status: 200, headers: { "Content-Type": "application/json" } },
    );
  });

  return calls;
}

globalThis.fetch = async (input, init) => {
  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url;

  if (url === TEST_JWKS_URL) {
    return new Response(JSON.stringify({ keys: [publicJwk] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (customFetchHandler) {
    return customFetchHandler(input, init);
  }

  throw new Error(`Unexpected fetch call in test: ${url}`);
};

export interface TestJwtOptions {
  sub?: string | null;
  email?: string;
  role?: string;
  aud?: string;
  iss?: string;
  exp?: string | number;
}

export async function signTestJwt(
  options: TestJwtOptions = {},
): Promise<string> {
  const payload: Record<string, unknown> = {};
  if (options.email !== undefined) payload.email = options.email;
  if (options.role !== undefined) payload.role = options.role;

  let jwt = new SignJWT(payload)
    .setProtectedHeader({ alg: "ES256", kid: "test-key" })
    .setIssuer(options.iss ?? TEST_ISSUER)
    .setAudience(options.aud ?? "authenticated")
    .setIssuedAt()
    .setExpirationTime(options.exp ?? "1h");

  if (options.sub !== null) {
    jwt = jwt.setSubject(options.sub ?? "11111111-1111-4111-8111-111111111111");
  }

  return jwt.sign(privateKey);
}

export interface QueryCall {
  method: string;
  args: unknown[];
}

export interface MockQueryResult {
  data?: unknown;
  count?: number | null;
  error?: { message: string; code?: string } | null;
}

export function createQueryMock(result: MockQueryResult) {
  const calls: QueryCall[] = [];
  const resolved = {
    data: result.data ?? null,
    count: result.count ?? null,
    error: result.error ?? null,
  };

  const builder: Record<string, unknown> = {
    calls,
    then(
      onFulfilled?: (value: typeof resolved) => unknown,
      onRejected?: (reason: unknown) => unknown,
    ) {
      return Promise.resolve(resolved).then(onFulfilled, onRejected);
    },
  };

  for (const method of [
    "select",
    "insert",
    "update",
    "delete",
    "eq",
    "in",
    "limit",
    "order",
    "range",
    "single",
    "maybeSingle",
  ]) {
    builder[method] = (...args: unknown[]) => {
      calls.push({ method, args });
      return builder;
    };
  }

  return builder as Record<string, (...args: unknown[]) => unknown> & {
    calls: QueryCall[];
  };
}

process.env.SUPABASE_URL = "https://test.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
process.env.QSTASH_CURRENT_SIGNING_KEY = "test-current-key";
process.env.QSTASH_NEXT_SIGNING_KEY = "test-next-key";
process.env.NODE_ENV = "test";

type FetchHandler = (
  input: string | URL | Request,
  init?: RequestInit,
) => Promise<Response> | Response;

let customFetchHandler: FetchHandler | null = null;

export function setFetchHandler(handler: FetchHandler | null): void {
  customFetchHandler = handler;
}

globalThis.fetch = async (input, init) => {
  if (customFetchHandler) {
    return customFetchHandler(input, init);
  }

  const url =
    typeof input === "string"
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url;
  throw new Error(`Unexpected fetch call in test: ${url}`);
};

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

export interface MockQueryResult {
  data?: unknown;
  count?: number | null;
  error?: { message: string; code?: string } | null;
}

export function createQueryMock(result: MockQueryResult) {
  const resolved = {
    data: result.data ?? null,
    count: result.count ?? null,
    error: result.error ?? null,
  };

  const builder: Record<string, unknown> = {
    then(
      onFulfilled?: (value: typeof resolved) => unknown,
      onRejected?: (reason: unknown) => unknown,
    ) {
      return Promise.resolve(resolved).then(onFulfilled, onRejected);
    },
  };

  for (const method of ["select", "eq", "single", "maybeSingle"]) {
    builder[method] = () => builder;
  }

  return builder;
}

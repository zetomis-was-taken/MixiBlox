import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { createQueryMock, setFetchHandler } from "../test-utils.js";
import { app } from "../app.js";
import { REQUIRED_PROD_ENV_VARS } from "../lib/env.js";
import { supabase } from "../lib/supabase.js";

const origNodeEnv = process.env.NODE_ENV;
const origProdEnv = Object.fromEntries(
  REQUIRED_PROD_ENV_VARS.map((key) => [key, process.env[key]]),
);

afterEach(() => {
  mock.restoreAll();
  setFetchHandler(null);
  process.env.NODE_ENV = origNodeEnv;
  for (const key of REQUIRED_PROD_ENV_VARS) {
    const orig = origProdEnv[key];
    if (orig === undefined) delete process.env[key];
    else process.env[key] = orig;
  }
});

describe("Health routes", () => {
  it("GET /health returns 200 ok", async () => {
    const res = await app.request("/health");
    assert.equal(res.status, 200);
    const body = (await res.json()) as { status: string };
    assert.equal(body.status, "ok");
  });

  it("GET /health/ready skips QStash in development when Supabase is connected", async () => {
    process.env.NODE_ENV = "development";
    mock.method(supabase, "from", () => createQueryMock({ error: null }));

    const res = await app.request("/health/ready");
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      status: string;
      supabase: string;
      qstash: string;
    };
    assert.equal(body.status, "ok");
    assert.equal(body.supabase, "connected");
    assert.equal(body.qstash, "skipped");
  });

  it("GET /health/ready returns 503 when Supabase is disconnected", async () => {
    process.env.NODE_ENV = "development";
    mock.method(supabase, "from", () =>
      createQueryMock({ error: { message: "connection refused" } }),
    );

    const res = await app.request("/health/ready");
    assert.equal(res.status, 503);
    const body = (await res.json()) as {
      status: string;
      supabase: string;
      message: string;
    };
    assert.equal(body.status, "error");
    assert.equal(body.supabase, "disconnected");
    assert.match(body.message, /supabase: unavailable/);
  });

  it("GET /health/ready checks QStash in production", async () => {
    process.env.NODE_ENV = "production";
    process.env.SUPABASE_URL = "https://supabase.example.com";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";
    process.env.CORS_ORIGINS = "https://web.example.com";
    process.env.QSTASH_URL = "https://qstash.example.com";
    process.env.QSTASH_TOKEN = "secret";
    process.env.QSTASH_CURRENT_SIGNING_KEY = "sig-current";
    process.env.QSTASH_NEXT_SIGNING_KEY = "sig-next";
    process.env.CORE_API_PUBLIC_URL = "https://api.example.com";
    process.env.JUDGE_WORKER_URL = "https://judge.example.com";
    mock.method(supabase, "from", () => createQueryMock({ error: null }));
    setFetchHandler(async () => new Response("{}", { status: 200 }));

    const okRes = await app.request("/health/ready");
    assert.equal(okRes.status, 200);
    const okBody = (await okRes.json()) as { qstash: string };
    assert.equal(okBody.qstash, "connected");

    setFetchHandler(async () => new Response("nope", { status: 502 }));
    const failRes = await app.request("/health/ready");
    assert.equal(failRes.status, 503);
    const failBody = (await failRes.json()) as { qstash: string };
    assert.equal(failBody.qstash, "disconnected");
  });
});

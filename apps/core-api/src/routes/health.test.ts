import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { createQueryMock, setFetchHandler } from "../test-utils.js";
import { app } from "../app.js";
import { supabase } from "../lib/supabase.js";

const origNodeEnv = process.env.NODE_ENV;
const origQstashUrl = process.env.QSTASH_URL;
const origQstashToken = process.env.QSTASH_TOKEN;

afterEach(() => {
  mock.restoreAll();
  setFetchHandler(null);
  process.env.NODE_ENV = origNodeEnv;
  if (origQstashUrl === undefined) delete process.env.QSTASH_URL;
  else process.env.QSTASH_URL = origQstashUrl;
  if (origQstashToken === undefined) delete process.env.QSTASH_TOKEN;
  else process.env.QSTASH_TOKEN = origQstashToken;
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
    assert.match(body.message, /connection refused/);
  });

  it("GET /health/ready checks QStash in production", async () => {
    process.env.NODE_ENV = "production";
    process.env.QSTASH_URL = "https://qstash.example.com";
    process.env.QSTASH_TOKEN = "secret";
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

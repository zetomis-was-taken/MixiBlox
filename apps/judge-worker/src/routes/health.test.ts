import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { createQueryMock } from "../test-utils.js";
import { app } from "../app.js";
import { supabase } from "../lib/supabase.js";

afterEach(() => {
  mock.restoreAll();
});

describe("Judge worker health route", () => {
  it("GET /health returns 200 when Supabase is connected", async () => {
    mock.method(supabase, "from", () => createQueryMock({ error: null }));

    const res = await app.request("/health");
    assert.equal(res.status, 200);
    const body = (await res.json()) as { status: string; supabase: string };
    assert.equal(body.status, "ok");
    assert.equal(body.supabase, "connected");
  });

  it("GET /health returns 503 when Supabase is disconnected", async () => {
    mock.method(supabase, "from", () =>
      createQueryMock({ error: { message: "db unreachable" } }),
    );

    const res = await app.request("/health");
    assert.equal(res.status, 503);
    const body = (await res.json()) as {
      status: string;
      supabase: string;
      message: string;
    };
    assert.equal(body.status, "error");
    assert.equal(body.supabase, "disconnected");
    assert.equal(body.message, "Supabase unavailable");
  });
});

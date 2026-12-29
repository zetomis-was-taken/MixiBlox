import assert from "node:assert/strict";
import { afterEach, describe, it, mock } from "node:test";
import { SignatureError } from "@upstash/qstash";
import { Hono } from "hono";
import "../test-utils.js";
import {
  GRADE_FAILURE_WEBHOOK_PATH,
  qstashReceiver,
} from "../lib/qstash.js";
import { verifyQstashSignature } from "./verify-qstash.js";

const origNodeEnv = process.env.NODE_ENV;
const origPublicUrl = process.env.CORE_API_PUBLIC_URL;

function createTestApp() {
  const testApp = new Hono();
  testApp.post(GRADE_FAILURE_WEBHOOK_PATH, verifyQstashSignature, (c) =>
    c.json({ ok: true }, 200),
  );
  return testApp;
}

afterEach(() => {
  mock.restoreAll();
  process.env.NODE_ENV = origNodeEnv;
  if (origPublicUrl === undefined) delete process.env.CORE_API_PUBLIC_URL;
  else process.env.CORE_API_PUBLIC_URL = origPublicUrl;
});

describe("verifyQstashSignature middleware", () => {
  it("skips signature check in development mode", async () => {
    process.env.NODE_ENV = "development";
    const verifyMock = mock.method(qstashReceiver, "verify", async () => true);

    const res = await createTestApp().request(GRADE_FAILURE_WEBHOOK_PATH, {
      method: "POST",
      body: JSON.stringify({ sourceBody: "abc" }),
    });
    assert.equal(res.status, 200);
    assert.equal(verifyMock.mock.callCount(), 0);
  });

  it("returns 401 when Upstash-Signature header is missing", async () => {
    process.env.NODE_ENV = "production";

    const res = await createTestApp().request(GRADE_FAILURE_WEBHOOK_PATH, {
      method: "POST",
      body: "{}",
    });
    assert.equal(res.status, 401);
  });

  it("returns 500 when CORE_API_PUBLIC_URL is missing", async () => {
    process.env.NODE_ENV = "production";
    delete process.env.CORE_API_PUBLIC_URL;

    const res = await createTestApp().request(GRADE_FAILURE_WEBHOOK_PATH, {
      method: "POST",
      headers: { "upstash-signature": "sig" },
      body: "{}",
    });
    assert.equal(res.status, 500);
  });

  it("returns 401 on SignatureError and 500 on unexpected errors", async () => {
    process.env.NODE_ENV = "production";
    process.env.CORE_API_PUBLIC_URL = "https://api.example.com";
    mock.method(qstashReceiver, "verify", async () => {
      throw new SignatureError("bad signature");
    });

    const unauthRes = await createTestApp().request(
      GRADE_FAILURE_WEBHOOK_PATH,
      {
        method: "POST",
        headers: { "upstash-signature": "bad-sig" },
        body: "{}",
      },
    );
    assert.equal(unauthRes.status, 401);

    mock.restoreAll();
    mock.method(qstashReceiver, "verify", async () => {
      throw new Error("unexpected failure");
    });

    const errRes = await createTestApp().request(GRADE_FAILURE_WEBHOOK_PATH, {
      method: "POST",
      headers: { "upstash-signature": "sig" },
      body: "{}",
    });
    assert.equal(errRes.status, 500);
  });

  it("passes request body, signature, region, and subpath-preserving public URL to qstashReceiver.verify", async () => {
    process.env.NODE_ENV = "production";
    process.env.CORE_API_PUBLIC_URL = "https://api.example.com/v1/";

    let received: unknown;
    mock.method(qstashReceiver, "verify", async (args: unknown) => {
      received = args;
      return true;
    });

    const res = await createTestApp().request(GRADE_FAILURE_WEBHOOK_PATH, {
      method: "POST",
      headers: {
        "upstash-signature": "valid-sig",
        "upstash-region": "us-east-1",
      },
      body: '{"sourceBody":"e30="}',
    });

    assert.equal(res.status, 200);
    assert.deepEqual(received, {
      signature: "valid-sig",
      body: '{"sourceBody":"e30="}',
      url: "https://api.example.com/v1/api/webhooks/qstash/grade-failure",
      upstashRegion: "us-east-1",
    });
  });
});

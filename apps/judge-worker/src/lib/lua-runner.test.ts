import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { HARD_TIMEOUT_MS } from "@mixiblox/lua-runtime";
import { runLuaInWorker } from "./lua-runner.js";

describe("runLuaInWorker", () => {
  it("renders frames across multiple timestamps", async () => {
    const res = await runLuaInWorker(
      "function main(x, y, t) return floor(t) end",
      [0, 3],
      HARD_TIMEOUT_MS,
    );

    assert.equal(res.ok, true);
    if (!res.ok) return;

    assert.equal(res.frames.length, 2);
    assert.equal(res.frames[0].length, 32 * 32);
    assert.equal(res.frames[0][0], 0);
    assert.equal(res.frames[1][0], 3);
    assert.ok(res.executionMs >= 0);
  });

  it("returns non-timeout error on syntax error or missing main", async () => {
    const syntax = await runLuaInWorker("function main( return 0 end", [0], HARD_TIMEOUT_MS);
    assert.equal(syntax.ok, false);
    if (!syntax.ok) {
      assert.equal(syntax.timedOut, false);
      assert.ok(syntax.errorMessage.length > 0);
    }

    const missing = await runLuaInWorker("local x = 1", [0], HARD_TIMEOUT_MS);
    assert.equal(missing.ok, false);
    if (!missing.ok) {
      assert.equal(missing.timedOut, false);
    }
  });

  it("enforces hard timeoutMs via worker termination", async () => {
    const timestamps = Array.from({ length: 200 }, (_, i) => i);
    const slowCode = `
      function main(x, y, t)
        local s = 0
        for i = 1, 80 do s = s + sin(x + y + t + i) end
        return floor(abs(s)) % 16
      end
    `;

    const res = await runLuaInWorker(slowCode, timestamps, 15);
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.timedOut, true);
      assert.match(res.errorMessage, /timed out/i);
    }
  });

  it("forwards gridSize to the worker engine", async () => {
    const res = await runLuaInWorker(
      "assert(W == 16 and H == 16) function main(x, y) if x == 15 and y == 15 then return 7 else return 0 end end",
      [0],
      HARD_TIMEOUT_MS,
      16,
    );

    assert.equal(res.ok, true);
    if (!res.ok) return;

    assert.equal(res.frames.length, 1);
    assert.equal(res.frames[0].length, 16 * 16);
    assert.equal(res.frames[0][16 * 16 - 1], 7);
  });

  it("reports engine initialization errors instead of generic worker exit", async () => {
    const res = await runLuaInWorker(
      "function main() return 0 end",
      [0],
      HARD_TIMEOUT_MS,
      -4,
    );

    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.timedOut, false);
      assert.match(res.errorMessage, /gridSize/i);
    }
  });
});

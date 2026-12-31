import { parentPort } from "node:worker_threads";
import { MixiLuaFactory } from "@mixiblox/lua-runtime";
import type { LuaWorkerMessage, LuaWorkerRequest } from "./types.js";

const port = parentPort;
if (!port) {
  throw new Error("lua-worker must be run inside a worker thread");
}

const factory = new MixiLuaFactory();

port.on("message", async ({ code, timestamps, gridSize }: LuaWorkerRequest) => {
  let engine: Awaited<ReturnType<typeof factory.createEngine>> | undefined;
  try {
    engine = await factory.createEngine({ mode: "judge", gridSize });
    port.postMessage({ type: "started" } satisfies LuaWorkerMessage);

    const init = await engine.load(code);
    if (!init.ok) {
      port.postMessage({
        type: "result",
        ok: false,
        code: init.error.code,
        message: init.error.message,
      } satisfies LuaWorkerMessage);
      return;
    }

    const frames: Uint8Array[] = [];
    let executionMs = 0;

    for (const t of timestamps) {
      const render = await engine.renderFrame(t);
      if (!render.ok) {
        port.postMessage({
          type: "result",
          ok: false,
          code: render.error.code,
          message: render.error.message,
        } satisfies LuaWorkerMessage);
        return;
      }

      executionMs += render.durationMs;
      frames.push(render.frame.indices);
    }

    port.postMessage({
      type: "result",
      ok: true,
      frames,
      executionMs,
    } satisfies LuaWorkerMessage);
  } catch (err) {
    port.postMessage({
      type: "result",
      ok: false,
      code: "RUNTIME_ERROR",
      message: err instanceof Error ? err.message : String(err),
    } satisfies LuaWorkerMessage);
  } finally {
    engine?.dispose();
  }
});

port.postMessage({ type: "ready" } satisfies LuaWorkerMessage);

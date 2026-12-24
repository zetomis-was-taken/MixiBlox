import { MixiLuaFactory, type MixiLuaEngine } from "@mixiblox/lua-runtime";
import wasmUri from "../../../../packages/lua-runtime/node_modules/wasmoon/dist/glue.wasm?url";
import type { LuaWorkerRequest, LuaWorkerResponse } from "../types/shader";

const workerScope = self as unknown as {
  postMessage: (
    message: LuaWorkerResponse,
    transfer?: Transferable[],
  ) => void;
  onmessage: ((event: MessageEvent<LuaWorkerRequest>) => void) | null;
};

const factory = new MixiLuaFactory(wasmUri);
let engine: MixiLuaEngine | null = null;
let latestLoadId = 0;

function post(message: LuaWorkerResponse, transfer?: Transferable[]): void {
  if (transfer) {
    workerScope.postMessage(message, transfer);
  } else {
    workerScope.postMessage(message);
  }
}

function disposeEngine(): void {
  if (engine) {
    engine.dispose();
    engine = null;
  }
}

async function handleLoad(requestId: number, code: string): Promise<void> {
  latestLoadId = requestId;
  disposeEngine();

  let nextEngine: MixiLuaEngine;
  try {
    nextEngine = await factory.createEngine({
      mode: "preview",
      onPrint: (message) => {
        post({ type: "print", message, timestamp: Date.now() });
      },
    });
  } catch (err) {
    if (requestId === latestLoadId) {
      post({
        type: "error",
        requestId,
        phase: "load",
        durationMs: 0,
        error: {
          code: "RUNTIME_ERROR",
          message: err instanceof Error ? err.message : String(err),
        },
      });
    }
    return;
  }

  if (requestId !== latestLoadId) {
    nextEngine.dispose();
    return;
  }

  const res = await nextEngine.load(code);
  if (requestId !== latestLoadId) {
    nextEngine.dispose();
    return;
  }

  if (!res.ok) {
    nextEngine.dispose();
    post({
      type: "error",
      requestId,
      phase: "load",
      durationMs: res.durationMs,
      error: res.error,
    });
    return;
  }

  engine = nextEngine;
  post({
    type: "loaded",
    requestId,
    durationMs: res.durationMs,
  });
}

async function handleRender(requestId: number, t: number): Promise<void> {
  if (!engine) {
    post({
      type: "error",
      requestId,
      phase: "render",
      durationMs: 0,
      error: {
        code: "RUNTIME_ERROR",
        message: "Engine has not been loaded.",
      },
    });
    return;
  }

  const res = await engine.renderFrame(t);
  if (!res.ok) {
    post({
      type: "error",
      requestId,
      phase: "render",
      durationMs: res.durationMs,
      error: res.error,
    });
    return;
  }

  post(
    {
      type: "frame",
      requestId,
      t,
      frame: res.frame,
      durationMs: res.durationMs,
    },
    [res.frame.indices.buffer, res.frame.rgba.buffer],
  );
}

workerScope.onmessage = (event: MessageEvent<LuaWorkerRequest>) => {
  const msg = event.data;
  if (msg.type === "load") {
    void handleLoad(msg.requestId, msg.code);
  } else if (msg.type === "render") {
    void handleRender(msg.requestId, msg.t);
  } else if (msg.type === "dispose") {
    latestLoadId++;
    disposeEngine();
  }
};

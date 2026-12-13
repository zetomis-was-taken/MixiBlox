import { Worker } from "node:worker_threads";
import type {
  LuaRunResult,
  LuaWorkerMessage,
  LuaWorkerRequest,
} from "./types.js";

const workerUrl = new URL(
  import.meta.url.endsWith(".ts") ? "./lua-worker.ts" : "./lua-worker.js",
  import.meta.url,
);

export function runLuaInWorker(
  code: string,
  timestamps: number[],
  timeoutMs?: number,
): Promise<LuaRunResult> {
  return new Promise((resolve) => {
    const worker = new Worker(workerUrl);
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const finish = (result: LuaRunResult) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      void worker.terminate();
      resolve(result);
    };

    worker.on("message", (msg: LuaWorkerMessage) => {
      if (msg.type === "ready") {
        if (timeoutMs !== undefined) {
          timer = setTimeout(() => {
            finish({
              ok: false,
              timedOut: true,
              errorMessage: `Execution timed out after ${timeoutMs}ms`,
            });
          }, timeoutMs);
        }

        const payload: LuaWorkerRequest = { code, timestamps };
        worker.postMessage(payload);
        return;
      }

      if (msg.ok) {
        finish({
          ok: true,
          frames: msg.frames,
          executionMs: msg.executionMs,
        });
      } else {
        finish({
          ok: false,
          timedOut: msg.code === "TIMEOUT",
          errorMessage: msg.message,
        });
      }
    });

    worker.on("error", (err) => {
      finish({
        ok: false,
        timedOut: false,
        errorMessage: err instanceof Error ? err.message : String(err),
      });
    });

    worker.on("exit", (exitCode) => {
      if (!settled) {
        finish({
          ok: false,
          timedOut: false,
          errorMessage: `Worker exited unexpectedly with code ${exitCode}`,
        });
      }
    });
  });
}

import type { LuaErrorCode } from "@mixiblox/lua-runtime";

export interface LuaWorkerRequest {
  code: string;
  timestamps: number[];
}

export type LuaWorkerMessage =
  | { type: "ready" }
  | {
      type: "result";
      ok: true;
      frames: Uint8Array[];
      executionMs: number;
    }
  | {
      type: "result";
      ok: false;
      code: LuaErrorCode;
      message: string;
    };

export type LuaRunResult =
  | { ok: true; frames: Uint8Array[]; executionMs: number }
  | { ok: false; timedOut: boolean; errorMessage: string };

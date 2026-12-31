import type { LuaErrorCode } from "@mixiblox/lua-runtime";
import type { SubmissionStatus } from "@mixiblox/shared";

export interface LuaWorkerRequest {
  code: string;
  timestamps: number[];
  gridSize?: number;
}

export type LuaWorkerMessage =
  | { type: "ready" }
  | { type: "started" }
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

export interface SaveGradeResultInput {
  submissionId: string;
  status: SubmissionStatus;
  matchPercent: number | null;
  executionMs: number | null;
  errorMessage: string | null;
}

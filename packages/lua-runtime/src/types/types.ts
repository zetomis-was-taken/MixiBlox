import type { COLORS, PALETTE_HEX } from "../constants/palette";

export type ColorName = keyof typeof COLORS;
export type ColorId = (typeof COLORS)[ColorName];
export type ColorHex = (typeof PALETTE_HEX)[number];
export type RgbTuple = readonly [number, number, number];

export type RuntimeMode = "preview" | "judge";

export type LuaErrorCode =
  | "SOURCE_TOO_LARGE"
  | "SYNTAX_ERROR"
  | "MISSING_MAIN"
  | "INSTRUCTION_LIMIT"
  | "TIMEOUT"
  | "RUNTIME_ERROR";

export interface LuaRuntimeError {
  code: LuaErrorCode;
  message: string;
}

export interface RuntimeLimits {
  maxSourceSizeBytes: number;
  initInstructionLimit: number;
  frameInstructionLimit: number;
  hardTimeoutMs: number;
  maxMemoryBytes: number;
  maxPrintsPerSecond: number;
}

export interface RuntimeOptions {
  mode: RuntimeMode;
  limits?: Partial<RuntimeLimits>;
  onPrint?: (message: string) => void;
}

export interface FrameBuffer {
  indices: Uint8Array;
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
}

export type InitResult =
  | { ok: true; durationMs: number }
  | { ok: false; error: LuaRuntimeError; durationMs: number };

export type RenderResult =
  | { ok: true; frame: FrameBuffer; durationMs: number }
  | { ok: false; error: LuaRuntimeError; durationMs: number };

export interface LuaShaderRuntime {
  load(code: string): Promise<InitResult>;
  renderFrame(t: number): Promise<RenderResult>;
  dispose(): void;
}

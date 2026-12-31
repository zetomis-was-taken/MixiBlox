import { LuaLibraries, type LuaEngine } from "wasmoon";
import {
  FRAME_INSTRUCTION_LIMIT,
  GRID_HEIGHT,
  GRID_WIDTH,
  INIT_INSTRUCTION_LIMIT,
  LUA_FORBIDDEN_GLOBALS,
  LUA_FORBIDDEN_MATH,
  LUA_MATH_SHORTCUTS,
  MAX_MEMORY_BYTES,
  MAX_PRINTS_PER_SECOND,
  MAX_SOURCE_SIZE_BYTES,
} from "../constants/constants.js";
import { COLORS, PALETTE_RGB } from "../constants/palette.js";
import type {
  InitResult,
  LuaErrorCode,
  LuaRuntimeError,
  LuaShaderRuntime,
  RenderResult,
  RuntimeLimits,
  RuntimeMode,
  RuntimeOptions,
} from "../types/types.js";
import {
  LUA_PRINT_WRAPPER_SCRIPT,
  LUA_SANDBOX_RUNNER_SCRIPT,
  LUA_SHADER_HELPERS_SCRIPT,
} from "./helpers.js";

export const DEFAULT_RUNTIME_LIMITS: RuntimeLimits = {
  maxSourceSizeBytes: MAX_SOURCE_SIZE_BYTES,
  initInstructionLimit: INIT_INSTRUCTION_LIMIT,
  frameInstructionLimit: FRAME_INSTRUCTION_LIMIT,
  maxMemoryBytes: MAX_MEMORY_BYTES,
  maxPrintsPerSecond: MAX_PRINTS_PER_SECOND,
};

type EngineState = "idle" | "ready" | "failed" | "disposed";

export class MixiLuaEngine implements LuaShaderRuntime {
  readonly mode: RuntimeMode;
  readonly width: number;
  readonly height: number;
  readonly limits: RuntimeLimits;
  private readonly pixelCount: number;
  private readonly rgbaBufferSize: number;
  private readonly lua: LuaEngine;
  private readonly onPrint?: (message: string) => void;
  private state: EngineState = "idle";

  constructor(lua: LuaEngine, options?: Partial<RuntimeOptions>) {
    this.lua = lua;
    this.mode = options?.mode ?? "preview";
    if (options?.gridSize !== undefined) {
      if (!Number.isInteger(options.gridSize) || options.gridSize <= 0) {
        throw new RangeError("gridSize must be a positive integer");
      }
      this.width = options.gridSize;
      this.height = options.gridSize;
    } else {
      this.width = GRID_WIDTH;
      this.height = GRID_HEIGHT;
    }
    this.pixelCount = this.width * this.height;
    this.rgbaBufferSize = this.pixelCount * 4;
    this.limits = { ...DEFAULT_RUNTIME_LIMITS, ...options?.limits };
    this.onPrint = options?.onPrint;
    this.setupSandbox();
  }

  private runInit!: (
    code: string,
    limit: number,
  ) => { ok: boolean; code?: LuaErrorCode; message?: string };

  private runFrame!: (
    t: number,
    limit: number,
    w: number,
    h: number,
  ) => {
    ok: boolean;
    pixels?: string;
    code?: LuaErrorCode;
    message?: string;
  };

  private fail(
    code: LuaErrorCode,
    message: string,
    durationMs = 0,
  ): { ok: false; error: LuaRuntimeError; durationMs: number } {
    return { ok: false, error: { code, message }, durationMs };
  }

  private setupPrint(): void {
    if (this.mode === "preview" && this.onPrint) {
      const emit = this.onPrint;
      const maxPrints = this.limits.maxPrintsPerSecond;
      let windowStart = performance.now();
      let printCount = 0;

      const checkWindow = () => {
        const now = performance.now();
        if (now - windowStart >= 1000) {
          windowStart = now;
          printCount = 0;
        }
      };

      this.lua.global.set("__can_print", () => {
        checkWindow();
        return printCount <= maxPrints;
      });

      this.lua.global.set("__emit_print", (message: string) => {
        checkWindow();
        if (printCount < maxPrints) {
          printCount++;
          emit(message);
        } else if (printCount === maxPrints) {
          printCount++;
          emit("[print limit reached]");
        }
      });

      this.lua.doStringSync(LUA_PRINT_WRAPPER_SCRIPT);
    } else {
      this.lua.doStringSync("function print() end");
    }
  }

  private setupSandbox(): void {
    this.lua.global.loadLibrary(LuaLibraries.Base);
    this.lua.global.loadLibrary(LuaLibraries.Math);
    this.lua.global.loadLibrary(LuaLibraries.Table);
    this.lua.global.loadLibrary(LuaLibraries.Debug);
    this.lua.global.setMemoryMax(this.limits.maxMemoryBytes);

    this.lua.global.set("W", this.width);
    this.lua.global.set("H", this.height);

    for (const [name, id] of Object.entries(COLORS)) {
      this.lua.global.set(name, id);
    }

    this.setupPrint();

    const stripGlobals = LUA_FORBIDDEN_GLOBALS.map(
      (name) => `${name} = nil`,
    ).join("\n");
    const stripMath = LUA_FORBIDDEN_MATH.map(
      (name) => `math.${name} = nil`,
    ).join("\n");
    const mathShortcuts = LUA_MATH_SHORTCUTS.filter((name) => name !== "round")
      .map((name) => `${name} = math.${name}`)
      .join("\n");

    this.lua.doStringSync(`
      PI = math.pi
      ${mathShortcuts}
      ${LUA_SHADER_HELPERS_SCRIPT}
      ${stripMath}
    `);

    const runners = this.lua.doStringSync(LUA_SANDBOX_RUNNER_SCRIPT);
    this.runInit = runners.run_init;
    this.runFrame = runners.run_frame;

    this.lua.doStringSync(stripGlobals);
  }

  dispose(): void {
    if (this.state === "disposed") {
      return;
    }
    this.state = "disposed";
    this.lua.global.close();
  }

  async load(code: string): Promise<InitResult> {
    if (this.state === "disposed") {
      return this.fail("RUNTIME_ERROR", "Engine has been disposed.");
    }

    if (this.state !== "idle") {
      return this.fail("RUNTIME_ERROR", "Engine has already been loaded.");
    }
    this.state = "failed";

    if (
      new TextEncoder().encode(code).length > this.limits.maxSourceSizeBytes
    ) {
      return this.fail(
        "SOURCE_TOO_LARGE",
        "Source code exceeds the maximum allowed size.",
      );
    }

    const start = performance.now();
    try {
      const res = this.runInit(code, this.limits.initInstructionLimit);
      const durationMs = performance.now() - start;

      if (!res.ok) {
        return this.fail(
          res.code ?? "RUNTIME_ERROR",
          String(res.message ?? "Unknown error"),
          durationMs,
        );
      }

      this.state = "ready";
      return { ok: true, durationMs };
    } catch (err) {
      this.state = "failed";
      return this.fail(
        "RUNTIME_ERROR",
        err instanceof Error ? err.message : String(err),
        performance.now() - start,
      );
    }
  }

  async renderFrame(t: number): Promise<RenderResult> {
    if (this.state === "disposed") {
      return this.fail("RUNTIME_ERROR", "Engine has been disposed.");
    }

    if (this.state === "idle") {
      return this.fail("RUNTIME_ERROR", "Engine has not been loaded.");
    }

    if (this.state === "failed") {
      return this.fail("RUNTIME_ERROR", "Engine failed to load.");
    }

    const start = performance.now();
    try {
      const res = this.runFrame(
        t,
        this.limits.frameInstructionLimit,
        this.width,
        this.height,
      );
      const durationMs = performance.now() - start;

      if (!res.ok || !res.pixels) {
        this.state = "failed";
        return this.fail(
          res.code ?? "RUNTIME_ERROR",
          String(res.message ?? "Unknown error"),
          durationMs,
        );
      }

      const indices = new Uint8Array(this.pixelCount);
      const rgba = new Uint8ClampedArray(this.rgbaBufferSize);

      const pixels = res.pixels;
      if (pixels.length !== this.pixelCount) {
        this.state = "failed";
        return this.fail(
          "RUNTIME_ERROR",
          `Expected ${this.pixelCount} pixels, got ${pixels.length}.`,
          durationMs,
        );
      }

      for (let i = 0; i < this.pixelCount; i++) {
        const colorId = pixels.charCodeAt(i) - 48;
        indices[i] = colorId;
        const rgb = PALETTE_RGB[colorId] ?? PALETTE_RGB[0];
        const offset = i * 4;
        rgba[offset] = rgb[0];
        rgba[offset + 1] = rgb[1];
        rgba[offset + 2] = rgb[2];
        rgba[offset + 3] = 255;
      }

      return {
        ok: true,
        frame: {
          indices,
          rgba,
          width: this.width,
          height: this.height,
        },
        durationMs,
      };
    } catch (err) {
      this.state = "failed";
      return this.fail(
        "RUNTIME_ERROR",
        err instanceof Error ? err.message : String(err),
        performance.now() - start,
      );
    }
  }
}

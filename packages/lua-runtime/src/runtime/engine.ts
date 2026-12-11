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
  PIXEL_COUNT,
  RGBA_BUFFER_SIZE,
} from "../constants/constants.js";
import { COLORS, PALETTE_RGB } from "../constants/palette.js";
import type {
  InitResult,
  LuaErrorCode,
  LuaShaderRuntime,
  RenderResult,
  RuntimeLimits,
  RuntimeMode,
  RuntimeOptions,
} from "../types/types.js";
import {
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
  readonly limits: RuntimeLimits;
  private readonly lua: LuaEngine;
  private readonly onPrint?: (message: string) => void;
  private state: EngineState = "idle";

  constructor(lua: LuaEngine, options?: Partial<RuntimeOptions>) {
    this.lua = lua;
    this.mode = options?.mode ?? "preview";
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
  ) => {
    ok: boolean;
    pixels?: string;
    code?: LuaErrorCode;
    message?: string;
  };

  private setupSandbox(): void {
    this.lua.global.loadLibrary(LuaLibraries.Base);
    this.lua.global.loadLibrary(LuaLibraries.Math);
    this.lua.global.loadLibrary(LuaLibraries.Table);
    this.lua.global.loadLibrary(LuaLibraries.Debug);
    this.lua.global.setMemoryMax(this.limits.maxMemoryBytes);

    this.lua.global.set("W", GRID_WIDTH);
    this.lua.global.set("H", GRID_HEIGHT);

    for (const [name, id] of Object.entries(COLORS)) {
      this.lua.global.set(name, id);
    }

    if (this.mode === "preview" && this.onPrint) {
      const emit = this.onPrint;
      const maxPrints = this.limits.maxPrintsPerSecond;
      let windowStart = performance.now();
      let printCount = 0;

      this.lua.global.set("__emit_print", (message: string) => {
        const now = performance.now();
        if (now - windowStart >= 1000) {
          windowStart = now;
          printCount = 0;
        }
        if (printCount < maxPrints) {
          printCount++;
          emit(message);
        } else if (printCount === maxPrints) {
          printCount++;
          emit("[print limit reached]");
        }
      });

      this.lua.doStringSync(`
        local _tostring = tostring
        local _select = select
        local _emitPrint = __emit_print
        __emit_print = nil

        function print(...)
          local n = _select("#", ...)
          local out = ""
          for i = 1, n do
            if i > 1 then out = out .. "\\t" end
            out = out .. _tostring((_select(i, ...)))
          end
          _emitPrint(out)
        end
      `);
    } else {
      this.lua.doStringSync("function print() end");
    }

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
      return {
        ok: false,
        error: {
          code: "RUNTIME_ERROR",
          message: "Engine has been disposed.",
        },
        durationMs: 0,
      };
    }

    if (this.state !== "idle") {
      return {
        ok: false,
        error: {
          code: "RUNTIME_ERROR",
          message: "Engine has already been loaded.",
        },
        durationMs: 0,
      };
    }
    this.state = "failed";

    if (
      new TextEncoder().encode(code).length > this.limits.maxSourceSizeBytes
    ) {
      return {
        ok: false,
        error: {
          code: "SOURCE_TOO_LARGE",
          message: "Source code exceeds the maximum allowed size.",
        },
        durationMs: 0,
      };
    }

    const start = performance.now();
    try {
      const res = this.runInit(code, this.limits.initInstructionLimit);
      const durationMs = performance.now() - start;

      if (!res.ok) {
        return {
          ok: false,
          error: {
            code: res.code ?? "RUNTIME_ERROR",
            message: String(res.message ?? "Unknown error"),
          },
          durationMs,
        };
      }

      this.state = "ready";
      return { ok: true, durationMs };
    } catch (err) {
      const durationMs = performance.now() - start;
      return {
        ok: false,
        error: {
          code: "RUNTIME_ERROR",
          message: err instanceof Error ? err.message : String(err),
        },
        durationMs,
      };
    }
  }

  async renderFrame(t: number): Promise<RenderResult> {
    if (this.state === "disposed") {
      return {
        ok: false,
        error: {
          code: "RUNTIME_ERROR",
          message: "Engine has been disposed.",
        },
        durationMs: 0,
      };
    }

    if (this.state === "idle") {
      return {
        ok: false,
        error: {
          code: "RUNTIME_ERROR",
          message: "Engine has not been loaded.",
        },
        durationMs: 0,
      };
    }

    if (this.state === "failed") {
      return {
        ok: false,
        error: {
          code: "RUNTIME_ERROR",
          message: "Engine failed to load.",
        },
        durationMs: 0,
      };
    }

    const start = performance.now();
    try {
      const res = this.runFrame(t, this.limits.frameInstructionLimit);
      const durationMs = performance.now() - start;

      if (!res.ok || !res.pixels) {
        return {
          ok: false,
          error: {
            code: res.code ?? "RUNTIME_ERROR",
            message: String(res.message ?? "Unknown error"),
          },
          durationMs,
        };
      }

      const indices = new Uint8Array(PIXEL_COUNT);
      const rgba = new Uint8ClampedArray(RGBA_BUFFER_SIZE);

      const pixels = res.pixels;
      for (let i = 0; i < PIXEL_COUNT; i++) {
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
          width: GRID_WIDTH,
          height: GRID_HEIGHT,
        },
        durationMs,
      };
    } catch (err) {
      const durationMs = performance.now() - start;
      return {
        ok: false,
        error: {
          code: "RUNTIME_ERROR",
          message: err instanceof Error ? err.message : String(err),
        },
        durationMs,
      };
    }
  }
}

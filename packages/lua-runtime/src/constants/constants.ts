export const GRID_WIDTH = 64;
export const GRID_HEIGHT = 64;
export const PIXEL_COUNT = GRID_WIDTH * GRID_HEIGHT;
export const RGBA_BUFFER_SIZE = PIXEL_COUNT * 4;
export const TARGET_FPS = 24;
export const ENTRY_FUNCTION = "main";

export const MAX_SOURCE_SIZE_BYTES = 16 * 1024;
export const INIT_INSTRUCTION_LIMIT = 100_000;
export const FRAME_INSTRUCTION_LIMIT = 4_000_000;
export const HARD_TIMEOUT_MS = 2_000;
export const MAX_MEMORY_BYTES = 16 * 1024 * 1024;
export const MAX_PRINTS_PER_SECOND = 64;

export const LUA_BUILTIN_CONSTANTS = ["W", "H", "PI"] as const;

export const LUA_ALLOWED_BASE_GLOBALS = [
  "ipairs",
  "pairs",
  "next",
  "tonumber",
  "type",
  "select",
  "assert",
  "error",
] as const;

export const LUA_MATH_SHORTCUTS = [
  "abs",
  "min",
  "max",
  "floor",
  "ceil",
  "round",
  "sqrt",
  "sin",
  "cos",
  "tan",
  "atan",
  "exp",
  "log",
] as const;

export const LUA_SHADER_HELPERS = [
  "clamp",
  "mix",
  "step",
  "smoothstep",
  "fract",
  "sign",
  "length",
  "dist",
  "dot",
  "hash",
] as const;

export const LUA_FORBIDDEN_GLOBALS = [
  "io",
  "os",
  "package",
  "require",
  "dofile",
  "loadfile",
  "load",
  "loadstring",
  "debug",
  "collectgarbage",
  "_G",
  "coroutine",
  "string",
  "utf8",
  "table",
  "setmetatable",
  "getmetatable",
  "rawget",
  "rawset",
  "rawequal",
  "rawlen",
  "warn",
  "tostring",
  "_VERSION",
] as const;

export const LUA_FORBIDDEN_MATH = ["random", "randomseed"] as const;

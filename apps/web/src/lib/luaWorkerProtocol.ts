import {
  LUA_BUILTIN_CONSTANTS,
  LUA_MATH_SHORTCUTS,
  MAX_SOURCE_SIZE_BYTES,
} from "@mixiblox/lua-runtime";
import type {
  LuaDocEntry,
  ShaderRunnerStatus,
  ShaderTemplate,
} from "../types/shader";
import type { BadgeVariant } from "../types/ui";

const utf8Encoder = new TextEncoder();

export const STARTER_LUA_CODE = `local RAMP = {DARK_BLUE, BLUE, SKY_BLUE, CYAN, WHITE}

function main(x, y, t)
  local d = dist(x, y, 31.5, 31.5)
  local w = sin(d * 0.35 - t * 4) * 0.5 + 0.5
  local idx = clamp(floor(w * #RAMP) + 1, 1, #RAMP)
  return RAMP[idx]
end`;

export const SANDBOX_TEMPLATES: ShaderTemplate[] = [
  {
    id: "ripples",
    label: "RIPPLES",
    description: "Concentric animated wave rings",
    animated: true,
    code: STARTER_LUA_CODE,
  },
  {
    id: "checker",
    label: "CHECKER",
    description: "Diagonal checkerboard gradient",
    animated: false,
    code: `function main(x, y, t)
  local cell = ((x // 8) + (y // 8)) % 2
  if cell == 0 then
    return DARK_TEAL + floor((x / W) * 2)
  end
  return DARK_GRAY + floor((y / H) * 2)
end`,
  },
  {
    id: "plasma",
    label: "PLASMA",
    description: "Animated interference plasma wave",
    animated: true,
    code: `local RAMP = {PURPLE, RED, ORANGE, YELLOW, WHITE}

function main(x, y, t)
  local u = x / W
  local v = y / H
  local s = sin(u * 8 + t * 2)
    + sin(v * 8 - t * 1.5)
    + sin((u + v) * 6 + t)
  local k = clamp((s / 3) * 0.5 + 0.5, 0, 0.999)
  return RAMP[floor(k * #RAMP) + 1]
end`,
  },
  {
    id: "heart",
    label: "HEART",
    description: "Static pixel heart icon",
    animated: false,
    code: `function main(x, y, t)
  local px = (x - 31.5) / 20
  local py = -(y - 29) / 20
  local a = px * px + py * py - 1
  local f = a * a * a - px * px * py * py * py
  if f <= 0 then
    if px + py > 0.35 and px < 0 then
      return ORANGE
    end
    return RED
  end
  if f < 0.25 then return BLACK end
  return DARK_GRAY
end`,
  },
];

export const LUA_HELPER_DOCS: LuaDocEntry[] = [
  {
    name: "clamp",
    signature: "clamp(v, lo, hi)",
    description: "Clamps v to [lo, hi].",
  },
  {
    name: "mix",
    signature: "mix(a, b, k)",
    description: "Linear interpolation a + (b - a) * k.",
  },
  {
    name: "step",
    signature: "step(edge, x)",
    description: "0 if x < edge, else 1.",
  },
  {
    name: "smoothstep",
    signature: "smoothstep(e0, e1, x)",
    description: "Smooth Hermite interpolation in [0, 1].",
  },
  {
    name: "fract",
    signature: "fract(x)",
    description: "Fractional part x - floor(x).",
  },
  {
    name: "sign",
    signature: "sign(x)",
    description: "Returns -1, 0, or 1.",
  },
  {
    name: "length",
    signature: "length(x, y)",
    description: "Euclidean length sqrt(x*x + y*y).",
  },
  {
    name: "dist",
    signature: "dist(x1, y1, x2, y2)",
    description: "Distance between (x1, y1) and (x2, y2).",
  },
  {
    name: "dot",
    signature: "dot(x1, y1, x2, y2)",
    description: "2D dot product x1*x2 + y1*y2.",
  },
  {
    name: "hash",
    signature: "hash(x, y)",
    description: "Deterministic float in [0, 1).",
  },
];

const BUILTIN_CONSTANT_DESCRIPTIONS: Record<string, string> = {
  W: "Grid width (64).",
  H: "Grid height (64).",
  PI: "math.pi constant.",
};

export const LUA_CONSTANT_DOCS: LuaDocEntry[] = [
  ...LUA_BUILTIN_CONSTANTS.map((name) => ({
    name,
    signature: name,
    description: BUILTIN_CONSTANT_DESCRIPTIONS[name] ?? "Built-in constant.",
  })),
  ...LUA_MATH_SHORTCUTS.map((name) => ({
    name,
    signature: `${name}(...)`,
    description:
      name === "round" ? "floor(x + 0.5)." : `Shortcut for math.${name}.`,
  })),
];

export function countUtf8Bytes(text: string): number {
  return utf8Encoder.encode(text).length;
}

export function formatFrameTime(t: number): string {
  return `${t.toFixed(2)}s`;
}

export const RUNNER_STATUS_BADGE: Record<ShaderRunnerStatus, BadgeVariant> = {
  idle: "neutral",
  loading: "amber-tint",
  ready: "success",
  error: "danger",
};

export function parseSandboxRouteState(state: unknown): {
  incomingCode: string | null;
  incomingTitle: string | null;
} {
  const routeState =
    typeof state === "object" && state !== null
      ? (state as Record<string, unknown>)
      : null;

  const incomingCode =
    typeof routeState?.luaCode === "string" && routeState.luaCode.length > 0
      ? routeState.luaCode
      : null;
  const incomingTitle =
    typeof routeState?.title === "string" && routeState.title.trim().length > 0
      ? routeState.title.trim()
      : null;

  return { incomingCode, incomingTitle };
}

export function toShaderFilename(title: string): string {
  return `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "shader"}.png`;
}

export function isSourceTooLarge(code: string): boolean {
  return countUtf8Bytes(code) > MAX_SOURCE_SIZE_BYTES;
}

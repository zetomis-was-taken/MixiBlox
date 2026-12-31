# MixiBlox — Lua Specification (v1.0)

This document defines the restricted Lua dialect, execution model, and built-in shader API shared by the Frontend Web Worker and Backend Judge Worker (`packages/lua-runtime`).

---

## 1. Runtime & Version

- **Engine:** Lua 5.4 via `wasmoon` (WASM).
- **Determinism:** Both browser preview and server grading run the exact same runtime version, sandbox environment, and helper implementations to guarantee pixel-for-pixel parity.

---

## 2. Execution Model

Users submit a single Lua script with two execution phases:

1. **Initialization (runs once on load):** Top-level code executes once to declare constants, lookup tables (e.g., color ramps, Bayer matrices, point lists), and helper functions.
2. **Per-Pixel Evaluation (runs 1,024 times per frame):** The runtime calls `main(x, y, t)` for every pixel in the 32×32 grid.

```lua
local RAMP = {0, 1, 2, 12, 7}

function main(x, y, t)
  local d = dist(x, y, 16, 16)
  local idx = clamp(floor((sin(d * 0.3 - t * 4) * 0.5 + 0.5) * #RAMP) + 1, 1, #RAMP)
  return RAMP[idx]
end
```

- **Required Entry Point:** `main` must be a global function; otherwise execution fails with an error.
- **Stateless Contract:** `main(x, y, t)` should be pure and must not rely on mutating global state across pixels or frames, ensuring deterministic keyframe grading.

---

## 3. Coordinate System & Inputs

| Parameter | Type | Range / Value | Description |
| :--- | :--- | :--- | :--- |
| `x` | `integer` | `0 .. 31` | Horizontal pixel coordinate (`0` = left) |
| `y` | `integer` | `0 .. 31` | Vertical pixel coordinate (`0` = top) |
| `t` | `number` | `>= 0.0` | Elapsed time in seconds (`0` for static challenges) |

- **Origin:** `(0, 0)` is at the **top-left** corner; `(31, 31)` is at the **bottom-right**.
- **Built-in Constants:**
  - Dimensions & Math: `W = 32`, `H = 32`, `PI = math.pi`.
  - Palette Color IDs (`0..15`, see [PALETTE.md](./PALETTE.md)): `BLACK`, `WHITE`, `DARK_GRAY`, `GRAY`, `LIGHT_GRAY`, `PURPLE`, `RED`, `ORANGE`, `YELLOW`, `DARK_TEAL`, `GREEN`, `LIME`, `DARK_BLUE`, `BLUE`, `SKY_BLUE`, `CYAN`.

---

## 4. Color Output (16-Color Palette)

`main(x, y, t)` returns a single palette index from **`0` to `15`** (see [PALETTE.md](./PALETTE.md) for the canonical 16-color mapping).

### Return Value Normalization
- `nil`, `NaN`, or unsupported types → `0`
- `boolean` → `false` maps to `0`, `true` maps to `1`
- `number` → `clamp(floor(v), 0, 15)` (`-inf` → `0`, `+inf` → `15`)

---

## 5. Allowed Lua Subset (Whitelist)

### Language Core
- Full Lua 5.4 syntax: `local`, functions, closures, `if/elseif/else`, `for`, `while`, `repeat`.
- Operators: arithmetic (`+ - * / // % ^`), bitwise (`& | ~ << >>`), logical (`and or not`), comparisons.
- Table literals (`{}`), indexing (`t[i]`), and length (`#t`).

### Base Globals
- `ipairs`, `pairs`, `next`, `tonumber`, `type`, `select`, `assert`, `error`.

### Math Library
- Standard Lua 5.4 `math.*` table **excluding** `math.random` and `math.randomseed`.
- **Global Math Shortcuts** (exposed directly for concise shader code):
  `abs`, `min`, `max`, `floor`, `ceil`, `sqrt`, `sin`, `cos`, `tan`, `atan`, `exp`, `log`.
- **Global Rounding Helper:** `round(x)` (`floor(x + 0.5)`) is exposed as a custom global function (`math.round` does **not** exist in Lua 5.4).

---

## 6. Built-in Shader Helpers (Global)

All helpers are pure, deterministic, and exposed globally. This API is designed to be extensible in future versions (e.g., 2D noise, additional SDF/color helpers).

| Function | Signature | Description |
| :--- | :--- | :--- |
| `clamp` | `clamp(v, lo, hi)` | Clamps `v` to `[lo, hi]`. |
| `mix` | `mix(a, b, k)` | Linear interpolation: `a + (b - a) * k`. |
| `step` | `step(edge, x)` | Returns `0` if `x < edge`, else `1`. |
| `smoothstep` | `smoothstep(e0, e1, x)` | Smooth Hermite interpolation between `0` and `1` (falls back to `step(e0, x)` when `e0 == e1`). |
| `fract` | `fract(x)` | Fractional part: `x - floor(x)`. |
| `sign` | `sign(x)` | Returns `-1`, `0`, or `1`. |
| `length` | `length(x, y)` | Euclidean length `sqrt(x*x + y*y)`. |
| `dist` | `dist(x1, y1, x2, y2)` | Euclidean distance between `(x1, y1)` and `(x2, y2)`. |
| `dot` | `dot(x1, y1, x2, y2)` | 2D dot product `x1*x2 + y1*y2`. |
| `hash` | `hash(x, y)` | Deterministic pseudo-random float in `[0, 1)` for `(x, y)`. |

---

## 7. Forbidden Features (Sandbox Blacklist)

The following globals and libraries are stripped from the user `_ENV` for security, determinism, and simplicity (`_ENV` itself remains accessible and contains only the whitelisted globals):

| Category | Removed | Reason |
| :--- | :--- | :--- |
| **System & I/O** | `io`, `os`, `package`, `require`, `dofile`, `loadfile` | Sandbox security; `os.time`/`os.clock` break determinism. |
| **Dynamic Code** | `load`, `loadstring` | Prevents arbitrary bytecode loading and VM exploits. |
| **Debug & GC** | `debug`, `collectgarbage`, host `_G` | `debug.sethook` is reserved for host instruction limiting; user access would break the sandbox. |
| **Coroutines** | `coroutine` | Unneeded for shaders and bypasses main-thread instruction hooks if unhandled. |
| **Non-deterministic RNG** | `math.random`, `math.randomseed` | Stateful PRNG breaks pixel-order independence; use `hash(x, y)` instead. |
| **Strings & Table Lib** | `string`, `utf8`, `table.*` | Prevents OOM/ReDoS (`string.rep`, pattern matching) and keeps the API minimal. |
| **Metatables** | `setmetatable`, `getmetatable`, `rawget`, `rawset`, `rawequal`, `rawlen` | Prevents metatable sandbox escapes (primitive metatables are also locked). |
| **Protected Calls & Misc** | `pcall`, `xpcall`, `tostring`, `warn`, `_VERSION` | Disallows catching internal `INSTRUCTION_LIMIT` aborts and strips unneeded Base/host globals (`print` uses a closed-over internal `_tostring`). |

---

## 8. Execution & Resource Limits

| Constraint | Limit | Notes |
| :--- | :--- | :--- |
| **Max Source Size** | `16 KB` | Rejected before compilation. |
| **Init Instruction Limit** | `100,000` VM instructions | Enforced via host `debug.sethook`. |
| **Per-Frame Instruction Limit** | `4,000,000` VM instructions | Covers all 1,024 calls to `main(x, y, t)`. |
| **Max Memory** | `16 MB` | Enforced via `setMemoryMax` (`RUNTIME_ERROR` on OOM). |
| **Hard Timeout (Judge)** | `2,000 ms` | Per submission (includes worker startup and all test frames); enforced via Node.js `worker_threads` termination. |
| **Debug `print(...)`** | Preview only (`64 calls / sec`) | Formats with an internal closed-over `_tostring`; no-op in Judge Worker. |

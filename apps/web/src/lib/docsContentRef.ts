import {
  FRAME_INSTRUCTION_LIMIT,
  HARD_TIMEOUT_MS,
  INIT_INSTRUCTION_LIMIT,
  LUA_ALLOWED_BASE_GLOBALS,
  LUA_FORBIDDEN_GLOBALS,
  LUA_FORBIDDEN_MATH,
  LUA_MATH_SHORTCUTS,
  MAX_MEMORY_BYTES,
  MAX_PRINTS_PER_SECOND,
  MAX_SOURCE_SIZE_BYTES,
  PIXEL_COUNT,
} from "@mixiblox/lua-runtime";
import type { DocsPageData } from "../types/docs";
import { createDocsPage } from "./docsNav";
import { LUA_HELPER_DOCS, SANDBOX_TEMPLATES } from "./luaWorkerProtocol";

const HELPER_FORMULAS: Record<string, string> = {
  clamp: "min(max(v, lo), hi) (returns lo if lo > hi)",
  mix: "a + (b - a) * k",
  step: "0 if x < edge else 1",
  smoothstep: "t = clamp((x - e0) / (e1 - e0), 0, 1); t*t*(3 - 2*t)",
  fract: "x - floor(x)",
  sign: "-1 if x < 0, 1 if x > 0, else 0",
  length: "sqrt(x*x + y*y)",
  dist: "sqrt((x2 - x1)^2 + (y2 - y1)^2)",
  dot: "x1*x2 + y1*y2",
  hash: "fract(sin(x*12.9898 + y*78.233) * 43758.5453)",
};

const HELPERS_SDF_DEMO_CODE = `local CX, CY = 15.5, 15.5

function main(x, y, t)
  local d = dist(x, y, CX, CY)
  local r = 10 + sin(t * 2) * 2
  local glow = smoothstep(r + 3, r - 3, d)
  return mix(DARK_BLUE, CYAN, glow)
end`;

const HASH_NOISE_DEMO_CODE = `local RAMP = {BLACK, DARK_GRAY, GRAY, LIGHT_GRAY, WHITE}

function main(x, y, t)
  local cellX = floor(x / 2)
  local cellY = floor(y / 2)
  local stepT = floor(t * 4)
  local n = hash(cellX + stepT * 13, cellY + stepT * 7)
  local idx = clamp(floor(n * #RAMP) + 1, 1, #RAMP)
  return RAMP[idx]
end`;

const RECIPE_GRADIENT_CODE = `local RAMP = {DARK_BLUE, BLUE, SKY_BLUE, CYAN, WHITE}

function main(x, y, t)
  local u = x / (W - 1)
  local v = y / (H - 1)
  local diag = (u + v) * 0.5
  local radial = clamp(dist(x, y, 15.5, 15.5) / 22, 0, 1)
  local k = mix(diag, 1 - radial, sin(t * 1.5) * 0.5 + 0.5)
  local idx = clamp(floor(k * #RAMP) + 1, 1, #RAMP)
  return RAMP[idx]
end`;

const RECIPE_SHAPES_SDF_CODE = `local function sdRoundedBox(px, py, bx, by, r)
  local dx = abs(px) - bx + r
  local dy = abs(py) - by + r
  local outside = length(max(dx, 0), max(dy, 0))
  local inside = min(max(dx, dy), 0)
  return outside + inside - r
end

function main(x, y, t)
  local px = x - 15.5
  local py = y - 15.5
  local box = sdRoundedBox(px, py, 10, 8, 3)
  local hole = abs(dist(px, py, 0, 0) - 5.5) - 1.2
  if hole < 0 then return YELLOW end
  if abs(box) < 0.7 then return WHITE end
  if box < 0 then return DARK_TEAL end
  return BLACK
end`;

const RECIPE_CHECKER_CODE = `function main(x, y, t)
  local u = fract((x + t * 6) / 8)
  local v = fract((y + t * 3) / 8)
  local tx = floor((x + t * 6) / 8)
  local ty = floor((y + t * 3) / 8)
  local isLight = (tx + ty) % 2 == 0
  local border = u < 0.125 or v < 0.125
  if border then return DARK_GRAY end
  return isLight and LIGHT_GRAY or GRAY
end`;

const RECIPE_PLASMA_CODE =
  SANDBOX_TEMPLATES.find((tpl) => tpl.id === "plasma")?.code ??
  `local RAMP = {PURPLE, RED, ORANGE, YELLOW, WHITE}

function main(x, y, t)
  local u = x / W
  local v = y / H
  local s = sin(u * 8 + t * 2) + sin(v * 8 - t * 1.5) + sin((u + v) * 6 + t)
  local k = clamp((s / 3) * 0.5 + 0.5, 0, 0.999)
  return RAMP[floor(k * #RAMP) + 1]
end`;

const RECIPE_GRAIN_CODE = `function main(x, y, t)
  local n = hash(x, y + floor(t * 6) * 31)
  if n > 0.92 then return WHITE end
  if n > 0.75 then return LIGHT_GRAY end
  if n > 0.45 then return GRAY end
  if n > 0.2 then return DARK_GRAY end
  return BLACK
end`;

const RECIPE_SMOOTH_RAMP_CODE = `local RAMP = {PURPLE, RED, ORANGE, YELLOW, WHITE}

function main(x, y, t)
  local d = dist(x, y, 15.5, 15.5)
  local r = 13
  local glow = smoothstep(r, 2, d)
  local pulse = sin(t * 2.5) * 0.12
  local k = clamp(glow + pulse, 0, 1)
  local idx = clamp(floor(k * #RAMP) + 1, 1, #RAMP)
  return RAMP[idx]
end`;

const DEBUG_DEMO_CODE = `local function colorFor(x, y, t)
  local d = dist(x, y, 15.5, 15.5)
  local k = smoothstep(14, 4, d)
  return floor(k * 2.999) + DARK_TEAL
end

function main(x, y, t)
  local col = colorFor(x, y, t)
  -- Print once at pixel (16, 16) on frame t == 0
  if x == 16 and y == 16 and t == 0 then
    print("pixel (16, 16) color:", col, "at t =", t)
  end
  return col
end`;

export const helpersPage: DocsPageData = createDocsPage("helpers", [
  {
    type: "paragraph",
    text: "MixiBlox injects 10 GLSL-inspired helper functions into every shader environment. You can call them directly without any prefix.",
  },
  {
    type: "heading",
    id: "reference-table",
    text: "Helper Reference",
    level: 2,
  },
  {
    type: "table",
    table: {
      headers: ["Signature", "Description", "Formula"],
      rows: LUA_HELPER_DOCS.map((doc) => [
        doc.signature,
        doc.description,
        HELPER_FORMULAS[doc.name] ?? "",
      ]),
      monoColumns: [0, 2],
    },
  },
  {
    type: "callout",
    tone: "info",
    title: "Edge Case: smoothstep(e0, e1, x)",
    body: "When `e0 == e1`, `smoothstep` does not divide by zero — it safely falls back to `step(e0, x)` (returning `0` if `x < e0`, else `1`). Reversed edges like `smoothstep(12, 4, d)` are also valid and smoothly invert the falloff.",
  },
  {
    type: "heading",
    id: "quick-examples",
    text: "Quick Examples",
    level: 2,
  },
  {
    type: "heading",
    id: "clamp-and-mix",
    text: "clamp & mix",
    level: 3,
  },
  {
    type: "code",
    title: "Range Limiting & Linear Blending",
    language: "lua",
    code: `clamp(12, 0, 10)                    -- 10 (keeps v inside [0, 10])
mix(0, 10, 0.5)                     -- 5 (halfway from 0 to 10)
mix(DARK_BLUE, CYAN, x / (W - 1))   -- blends indices 12..15`,
  },
  {
    type: "heading",
    id: "step-and-smoothstep",
    text: "step & smoothstep",
    level: 3,
  },
  {
    type: "code",
    title: "Hard & Smooth Thresholds",
    language: "lua",
    code: `step(16, x)            -- 0 on left half, 1 on right half
smoothstep(0, 31, x)   -- smooth 0 -> 1 curve across x
smoothstep(12, 4, d)   -- inverted: 1 near center, 0 outside`,
  },
  {
    type: "heading",
    id: "fract-and-sign",
    text: "fract & sign",
    level: 3,
  },
  {
    type: "code",
    title: "Repeating & Direction",
    language: "lua",
    code: `fract(x / 8)       -- repeats 0..0.875 every 8 pixels
sign(x - 15.5)     -- -1 on left half, 1 on right half`,
  },
  {
    type: "heading",
    id: "geometry-helpers",
    text: "length, dist & dot",
    level: 3,
  },
  {
    type: "code",
    title: "Vectors & Distance",
    language: "lua",
    code: `length(x - 15.5, y - 15.5)   -- distance from center (15.5, 15.5)
dist(x, y, 15.5, 15.5)       -- distance between two points
dot(x, y, 1, 0)              -- projects onto x-axis (= x)`,
  },
  {
    type: "heading",
    id: "shape-helpers-demo",
    text: "Combining dist, smoothstep & mix",
    level: 2,
  },
  {
    type: "paragraph",
    text: "Put `dist`, `smoothstep`, and `mix` together to turn distance from the center into a soft pulsing glow across the blue ramp (`12..15`):",
  },
  {
    type: "demo",
    title: "Pulsing Blue Glow",
    description: "Uses dist for center distance, smoothstep for a soft 0..1 falloff, and mix to blend DARK_BLUE (12) through CYAN (15).",
    code: HELPERS_SDF_DEMO_CODE,
    autoLoad: true,
    defaultPlaying: true,
    sandboxTitle: "Helper Glow Showcase",
  },
  {
    type: "heading",
    id: "hash-noise",
    text: "Deterministic Noise with hash(x, y)",
    level: 2,
  },
  {
    type: "paragraph",
    text: "Because `math.random` is disabled in the sandbox, use `hash(x, y)` whenever you need repeatable pseudo-random values in `[0, 1)`. The same inputs always produce the same output in both preview and judge.",
  },
  {
    type: "demo",
    title: "Hash Noise Blocks",
    description: "Quantizes coordinates into 2×2 blocks and offsets inputs by stepped time so the noise animates deterministically.",
    code: HASH_NOISE_DEMO_CODE,
    autoLoad: false,
    defaultPlaying: true,
    sandboxTitle: "Hash Noise",
  },
]);

export const luaSubsetAndMathPage: DocsPageData = createDocsPage(
  "lua-subset-and-math",
  [
    {
      type: "paragraph",
      text: "MixiBlox runs a locked-down **Lua 5.4** dialect. If you are coming from JavaScript or Python, keep the core Lua differences below in mind.",
    },
    {
      type: "heading",
      id: "lua-essentials",
      text: "Lua 5.4 Essentials",
      level: 2,
    },
    {
      type: "table",
      table: {
        headers: ["Concept", "Lua Syntax", "Watch Out For"],
        rows: [
          ["Variables", "local x = 1", "Always prefer `local`; globals pollute `_ENV` and are slower"],
          ["Not equal", "a ~= b", "Lua uses `~=` (not `!=`)"],
          ["Integer division", "x // 4", "Floor-divides to an integer, handy for pixel grids"],
          ["Tables & length", "local t = {5, 6, 7}; #t", "Tables are **1-based** (`t[1]` is `5`, not `t[0]`)"],
          ["Conditionals", "if a then ... elseif b then ... else ... end", "No curly braces; close blocks with `end`"],
          ["Loops", "for i = 1, 5 do ... end", "Inclusive upper bound; optional step: `for i = 5, 1, -1 do`"],
          ["While / repeat", "while cond do ... end", "Guard against infinite loops or you hit `INSTRUCTION_LIMIT`"],
          ["Bitwise ops", "x & 1, x | 2, x ~ 3, x << 1, x >> 1", "Built into Lua 5.4 — great for compact patterns"],
          ["Inline ternary", "cond and A or B", "Safe when `A` is truthy (e.g. color IDs including `0`, since `0` is truthy in Lua!)"],
        ],
        monoColumns: [1],
      },
    },
    {
      type: "callout",
      tone: "tip",
      title: "0 Is Truthy in Lua!",
      body: "In Lua, **only `false` and `nil`** are falsy. `0` (`BLACK`) is truthy, so `cond and BLACK or WHITE` correctly returns `BLACK` when `cond` is `true`!",
    },
    {
      type: "heading",
      id: "allowed-globals",
      text: "Allowed Base Globals",
      level: 2,
    },
    {
      type: "list",
      items: [
        `Base functions: ${LUA_ALLOWED_BASE_GLOBALS.map((g) => `\`${g}\``).join(", ")}.`,
        "`print(...)` is available in **preview mode** for debugging (rate-limited) and replaced with a silent no-op during judging.",
        "Built-in constants: `W`, `H`, `PI`, and Sweetie 16 color IDs `BLACK`..`CYAN`.",
      ],
    },
    {
      type: "heading",
      id: "math-and-shortcuts",
      text: "math.* Library & Global Shortcuts",
      level: 2,
    },
    {
      type: "paragraph",
      text: `The standard Lua 5.4 \`math\` library is available **except** ${LUA_FORBIDDEN_MATH.map((m) => `\`math.${m}\``).join(" and ")}. For shorter shader code, these global shortcuts are pre-bound:`,
    },
    {
      type: "code",
      language: "text",
      title: "Global Math Shortcuts",
      code: LUA_MATH_SHORTCUTS.filter((name) => name !== "round").join(", "),
    },
    {
      type: "callout",
      tone: "warning",
      title: "round(x) Is Global-Only (math.round Does NOT Exist)",
      body: "Lua 5.4 does not include `math.round`. MixiBlox defines `round(x)` directly as a custom global helper (`floor(x + 0.5)`). Calling `math.round(x)` raises a `RUNTIME_ERROR`.",
    },
    {
      type: "heading",
      id: "forbidden-globals",
      text: "Forbidden Globals",
      level: 2,
    },
    {
      type: "paragraph",
      text: "To keep execution deterministic and safe, the sandbox explicitly strips the following globals (all evaluate to `nil` in user code):",
    },
    {
      type: "code",
      language: "text",
      title: "Stripped Globals (LUA_FORBIDDEN_GLOBALS)",
      code: LUA_FORBIDDEN_GLOBALS.join(", "),
    },
    {
      type: "paragraph",
      text: "Note that this includes `tostring`, `pcall`, `xpcall`, `warn`, and `_VERSION`, as well as `string`, `table`, `io`, and `os`. Non-deterministic `math.random` / `math.randomseed` are stripped separately from `math.*` via `LUA_FORBIDDEN_MATH`.",
    },
  ],
);

export const limitsAndErrorsPage: DocsPageData = createDocsPage(
  "limits-and-errors",
  [
    {
      type: "paragraph",
      text: "Every shader runs under strict size, instruction, memory, and time caps so previews stay responsive and grading stays fair.",
    },
    {
      type: "heading",
      id: "resource-limits",
      text: "Resource Limits",
      level: 2,
    },
    {
      type: "table",
      table: {
        headers: ["Limit", "Value", "Where Enforced"],
        rows: [
          ["Source code size", `${MAX_SOURCE_SIZE_BYTES.toLocaleString()} bytes (UTF-8)`, "Preview & Judge (`SOURCE_TOO_LARGE`)"],
          ["Init instructions", `${INIT_INSTRUCTION_LIMIT.toLocaleString()} instructions`, "Top-level script load (`INSTRUCTION_LIMIT`)"],
          ["Frame instructions", `${FRAME_INSTRUCTION_LIMIT.toLocaleString()} instructions`, "Per rendered frame (`INSTRUCTION_LIMIT`)"],
          ["Memory ceiling", `${MAX_MEMORY_BYTES / (1024 * 1024)} MB`, "Lua VM via `setMemoryMax` (`RUNTIME_ERROR`)"],
          ["Hard timeout", `${HARD_TIMEOUT_MS.toLocaleString()} ms`, "Judge worker thread (`TIMEOUT`; includes worker startup and all test frames)"],
          ["print() rate limit", `${MAX_PRINTS_PER_SECOND} calls / sec`, "Preview only; silent no-op in Judge"],
        ],
        monoColumns: [1],
      },
    },
    {
      type: "callout",
      tone: "warning",
      title: "How print() Works Under the Hood",
      body: `In preview mode, \`print(...)\` formats arguments separated by tabs using a closed-over internal \`_tostring\` before \`tostring\` is stripped — so \`tostring\` itself is still \`nil\` in your shader. Exceeding ${MAX_PRINTS_PER_SECOND} prints in any 1-second window emits \`"[print limit reached]"\` once for that window. In judge mode, \`print()\` is a complete no-op.`,
    },
    {
      type: "heading",
      id: "error-codes",
      text: "Error Codes (LuaErrorCode)",
      level: 2,
    },
    {
      type: "table",
      table: {
        headers: ["Code", "Cause", "How to Fix"],
        rows: [
          ["SOURCE_TOO_LARGE", `UTF-8 byte length exceeds ${MAX_SOURCE_SIZE_BYTES.toLocaleString()} bytes.`, "Shorten code, remove unused comments, or reuse helper functions."],
          ["SYNTAX_ERROR", "Lua parser failed (missing `end`, bad token, typo).", "Check the reported line number for unclosed blocks, strings, or parentheses."],
          ["MISSING_MAIN", "No global `main` function was defined (or it was overwritten with a non-function).", "Define `function main(x, y, t) ... end` at top level (not `local function main`)."],
          ["INSTRUCTION_LIMIT", `Init exceeded ${INIT_INSTRUCTION_LIMIT.toLocaleString()} instructions or a frame exceeded ${FRAME_INSTRUCTION_LIMIT.toLocaleString()} instructions.`, "Fix infinite loops, move invariant math out of `main`, or simplify inner loops."],
          ["TIMEOUT", `Judge worker hit the ${HARD_TIMEOUT_MS.toLocaleString()} ms wall-clock cap (including worker startup and all test frames).`, "Reduce heavy per-pixel loops or trig calls so frames render much faster."],
          ["RUNTIME_ERROR", "Runtime exception, calling a `nil` forbidden global (like `tostring` or `math.round`), or OOM (`not enough memory`).", "Check spelling of globals, avoid allocating tables per pixel, and review [Allowed Lua & Math](/docs/lua-subset-and-math)."],
        ],
        monoColumns: [0],
      },
    },
    {
      type: "heading",
      id: "debugging-tips",
      text: "Avoiding Common Runtime Errors",
      level: 2,
    },
    {
      type: "list",
      items: [
        "Do **not** write `local function main(x, y, t)` — `main` must be global so the engine can find it.",
        "Do **not** call `math.round(x)` — call global `round(x)` instead.",
        "If you see `attempt to index a nil value (global 'table')` or `global 'string'`, remember those standard libraries are disabled.",
        `Do **not** allocate large tables inside \`main\`; staying well under the ${MAX_MEMORY_BYTES / (1024 * 1024)} MB memory cap keeps both preview and judge happy.`,
      ],
    },
  ],
);

export const recipesPage: DocsPageData = createDocsPage("recipes", [
  {
    type: "paragraph",
    text: "Six practical shader patterns built strictly with allowed MixiBlox globals. Run any recipe right here or click **Sandbox** to remix it.",
  },
  {
    type: "heading",
    id: "gradients",
    text: "1. Horizontal, Diagonal & Radial Gradients",
    level: 2,
  },
  {
    type: "paragraph",
    text: "Blend between linear and radial coordinates with `mix`, then map the `[0, 1]` result onto a palette ramp:",
  },
  {
    type: "demo",
    title: "Animated Gradient Mix",
    description: "Smoothly morphs between a diagonal gradient and a radial spotlight over time.",
    code: RECIPE_GRADIENT_CODE,
    autoLoad: true,
    defaultPlaying: true,
    sandboxTitle: "Recipe: Gradients",
  },
  {
    type: "heading",
    id: "sdf-shapes",
    text: "2. Circle, Ring & Rounded-Box SDF",
    level: 2,
  },
  {
    type: "paragraph",
    text: "A signed distance function (SDF) returns negative values inside a shape, `0` on its edge, and positive outside — making outlines (`abs(d) < thickness`) effortless:",
  },
  {
    type: "demo",
    title: "Rounded Box with Cutout Ring",
    description: "Combines a rounded-rectangle SDF with a ring SDF for crisp pixel-art geometry.",
    code: RECIPE_SHAPES_SDF_CODE,
    autoLoad: false,
    staticOnly: true,
    sandboxTitle: "Recipe: SDF Shapes",
  },
  {
    type: "heading",
    id: "checkerboard-tiling",
    text: "3. Checkerboard & Tiling with fract / %",
    level: 2,
  },
  {
    type: "paragraph",
    text: "Divide coordinates by tile size: `floor` gives the tile ID (for alternating colors with `% 2`), and `fract` gives the local coordinate inside each tile (for borders or nested shapes):",
  },
  {
    type: "demo",
    title: "Scrolling Tiled Checkerboard",
    description: "Uses floor + % 2 for alternating tiles and fract for 1-pixel borders.",
    code: RECIPE_CHECKER_CODE,
    autoLoad: false,
    defaultPlaying: true,
    sandboxTitle: "Recipe: Checkerboard",
  },
  {
    type: "heading",
    id: "animated-plasma",
    text: "4. Animated Plasma / Wave Interference",
    level: 2,
  },
  {
    type: "paragraph",
    text: "Sum multiple `sin` waves moving at different angles and speeds, normalize to `[0, 1)`, and index a warm palette ramp:",
  },
  {
    type: "demo",
    title: "Plasma Wave",
    description: "The classic Sandbox interference plasma mapped onto the Warm / Fire ramp.",
    code: RECIPE_PLASMA_CODE,
    autoLoad: false,
    defaultPlaying: true,
    sandboxTitle: "Recipe: Plasma",
  },
  {
    type: "heading",
    id: "grain-noise",
    text: "5. Deterministic Static & Grain Noise",
    level: 2,
  },
  {
    type: "paragraph",
    text: "Use `hash(x, y)` with threshold checks to create repeatable TV static, starfields, or subtle dithering:",
  },
  {
    type: "demo",
    title: "Stepped Static Grain",
    description: "Uses quantized time floor(t * 6) to animate deterministic grayscale noise.",
    code: RECIPE_GRAIN_CODE,
    autoLoad: false,
    defaultPlaying: true,
    sandboxTitle: "Recipe: Grain Noise",
  },
  {
    type: "heading",
    id: "smooth-ramp-shading",
    text: "6. Smooth Ramp Shading",
    level: 2,
  },
  {
    type: "paragraph",
    text: "Pair `smoothstep` with a top-level ramp table to turn harsh geometric edges into soft glowing falloffs:",
  },
  {
    type: "demo",
    title: "Pulsing Glow Ramp",
    description: "Maps a reversed smoothstep(13, 2, d) curve onto the Warm / Fire ramp plus WHITE.",
    code: RECIPE_SMOOTH_RAMP_CODE,
    autoLoad: false,
    defaultPlaying: true,
    sandboxTitle: "Recipe: Smooth Ramp",
  },
]);

export const solvingChallengesPage: DocsPageData = createDocsPage(
  "solving-challenges",
  [
    {
      type: "paragraph",
      text: "Solving a MixiBlox challenge means matching every target frame pixel-for-pixel. A disciplined workflow gets you to 100% match quickly — and lets you golf your code down afterward.",
    },
    {
      type: "heading",
      id: "step-by-step-workflow",
      text: "Step-by-Step Workflow",
      level: 2,
    },
    {
      type: "list",
      ordered: true,
      items: [
        "**Inspect the target first:** Note whether the challenge is static or animated, which Sweetie 16 color indices appear, and where symmetry axes lie (e.g. `15.5`, multiples of `4` or `8`).",
        "**Block out the base shape:** Get the silhouette or background right first using coarse bounds or `dist`. Don't worry about fine highlights yet.",
        "**Use the Diff overlay:** Toggle **Diff** in the Challenge workspace to spotlight every mismatched pixel instead of eyeballing side-by-side frames.",
        "**Use the Pixel Inspector:** Hover mismatched pixels to compare exact `(x, y)` coordinates, expected color ID vs your output ID.",
        "**Verify across timestamps:** For animated challenges, scrub `t` or step through preview frames to make sure motion speed, phase, and direction match at every timestamp.",
        "**Submit and refine:** Once all target frames match, check if you can shorten repeated expressions to climb the code-golf leaderboard.",
      ],
    },
    {
      type: "heading",
      id: "debugging-with-print",
      text: "Debugging with print() in Preview",
      level: 2,
    },
    {
      type: "paragraph",
      text: `Because \`main(x, y, t)\` runs ${PIXEL_COUNT.toLocaleString()} times per frame, **always gate \`print()\` calls** to a single pixel (for example \`if x == 16 and y == 16\`). Otherwise you will immediately hit the **${MAX_PRINTS_PER_SECOND} prints/sec** limit.`,
    },
    {
      type: "demo",
      title: "Gated print() Console Demo",
      description: `Logs pixel (16, 16)'s color index once on frame t = 0 without hitting the ${MAX_PRINTS_PER_SECOND} prints/sec limit.`,
      code: DEBUG_DEMO_CODE,
      autoLoad: true,
      defaultPlaying: false,
      showConsole: true,
      sandboxTitle: "Debug Console Demo",
    },
    {
      type: "heading",
      id: "common-pitfalls",
      text: "Common Pitfalls Checklist",
      level: 2,
    },
    {
      type: "list",
      items: [
        "**Off-by-one center:** A 32×32 grid runs `0..31`, so its center is `15.5`, **not** `16`.",
        "**`floor` vs `round`:** Returning `7.9` renders `7` (`ORANGE`), not `8` (`YELLOW`). Use `round()` if you want nearest-integer behavior.",
        "**1-based Lua tables:** `RAMP[0]` is `nil` (which normalizes to `BLACK`). Start tables at index `1`.",
        "**Forbidden globals:** Calling `tostring`, `math.random`, `math.round`, `string.*`, or `table.*` fails at runtime.",
        "**`local function main`:** Must be global `function main(x, y, t)`.",
      ],
    },
    {
      type: "heading",
      id: "code-golf-tips",
      text: "Concise Code-Golf Tips",
      level: 2,
    },
    {
      type: "list",
      items: [
        "Use numeric color IDs (`0..15`) instead of long constant names (`DARK_BLUE` -> `12`, `LIGHT_GRAY` -> `4`).",
        "Return booleans directly for black-and-white masks: `return x+y<32` is shorter than an `if/else` returning `WHITE`/`BLACK`.",
        "Use global math shortcuts (`sin`, `abs`, `floor`, `min`, `max`) instead of `math.sin`, `math.abs`, etc.",
        "Use inline `cond and a or b` instead of multi-line `if ... then return a else return b end` (remember `0` is truthy in Lua!).",
        "Use integer division `//` and bitwise ops (`&`, `|`, `~`, `>>`) for crisp grid patterns.",
      ],
    },
  ],
);

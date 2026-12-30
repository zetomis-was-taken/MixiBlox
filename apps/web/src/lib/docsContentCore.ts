import {
  GRID_HEIGHT,
  GRID_WIDTH,
  INIT_INSTRUCTION_LIMIT,
  PIXEL_COUNT,
} from "@mixiblox/lua-runtime";
import type { DocsPageData } from "../types/docs";
import { createDocsPage } from "./docsNav";

const MINIMAL_STATIC_CODE = `function main(x, y, t)
  if x == y or x + y == W - 1 then
    return CYAN
  end
  return BLACK
end`;

const SIMPLE_ANIMATION_CODE = `function main(x, y, t)
  local offset = floor(t * 8)
  if (x - offset) % W < 4 then
    return CYAN
  end
  return BLACK
end`;

const PRECOMPUTED_CONSTANTS_CODE = `local STRIPE_COLORS = {DARK_BLUE, BLUE, SKY_BLUE, CYAN}
local BAND_WIDTH = W // #STRIPE_COLORS

function main(x, y, t)
  local band = (x // BAND_WIDTH) + 1
  return STRIPE_COLORS[band]
end`;

const COORDINATES_DEMO_CODE = `function main(x, y, t)
  local u = x / (W - 1)
  local v = y / (H - 1)
  if x < 2 and y < 2 then return WHITE end
  if x >= W - 2 and y >= H - 2 then return YELLOW end
  local diag = (u + v) * 0.5 -- 0 at top-left, 1 at bottom-right
  if diag < 0.25 then return DARK_BLUE end
  if diag < 0.5 then return BLUE end
  if diag < 0.75 then return SKY_BLUE end
  return CYAN
end`;

const PALETTE_RAMPS_DEMO_CODE = `local GRAY = {BLACK, DARK_GRAY, GRAY, LIGHT_GRAY, WHITE}
local WARM = {PURPLE, RED, ORANGE, YELLOW}
local GREEN_R = {DARK_TEAL, GREEN, LIME}
local BLUE_R = {DARK_BLUE, BLUE, SKY_BLUE, CYAN}

function main(x, y, t)
  local row = y // 8
  if row == 0 then return GRAY[(x * #GRAY // W) + 1] end
  if row == 1 then return WARM[(x // 8) + 1] end
  if row == 2 then return GREEN_R[(x * #GREEN_R // W) + 1] end
  return BLUE_R[(x // 8) + 1]
end`;

export const introductionPage: DocsPageData = createDocsPage("", [
  {
    type: "paragraph",
    text: "MixiBlox is a competitive Lua 5.4 pixel-shader playground. You write a single `main(x, y, t)` function that computes a color index for every pixel on a **32×32** canvas using the canonical **Sweetie 16** palette.",
  },
  {
    type: "paragraph",
    text: "Every shader runs inside a deterministic, sandboxed WebAssembly Lua runtime — in your browser for live previews, and inside isolated worker threads when grading submissions.",
  },
  {
    type: "heading",
    id: "core-specs",
    text: "At a Glance",
    level: 2,
  },
  {
    type: "table",
    table: {
      headers: ["Property", "Value", "Notes"],
      rows: [
        ["Language", "Restricted Lua 5.4", "No I/O, OS, string, table, or RNG libraries"],
        ["Entry Point", "main(x, y, t)", "Global function called once per pixel per frame"],
        ["Resolution", `${GRID_WIDTH}×${GRID_HEIGHT} (${PIXEL_COUNT.toLocaleString()} px)`, `Origin (0, 0) at top-left, (${GRID_WIDTH - 1}, ${GRID_HEIGHT - 1}) at bottom-right`],
        ["Palette", "Sweetie 16 (0..15)", "0 = BLACK, 1 = WHITE, plus 4 dark-to-light ramps"],
        ["Time t", "Seconds (float)", "0 for static frames; increases smoothly in animations"],
      ],
      monoColumns: [1],
    },
  },
  {
    type: "heading",
    id: "explore-docs",
    text: "Where to Go Next",
    level: 2,
  },
  {
    type: "cards",
    columns: 3,
    cards: [
      {
        title: "Quick Start",
        description: "Run your first shader and learn the anatomy of main(x, y, t).",
        to: "/docs/quick-start",
        badge: "START",
      },
      {
        title: "Sweetie 16 Palette",
        description: "Browse indices 0..15, click to copy constants or hex values, and inspect ramps.",
        to: "/docs/palette",
        badge: "COLOR",
      },
      {
        title: "Built-in Helpers",
        description: "Use clamp, mix, step, smoothstep, fract, dist, length, dot, and hash.",
        to: "/docs/helpers",
        badge: "API",
      },
      {
        title: "Techniques & Recipes",
        description: "Ready-to-run gradients, SDF shapes, checkerboards, plasma, and noise.",
        to: "/docs/recipes",
        badge: "RECIPES",
      },
      {
        title: "Open Sandbox",
        description: "Experiment freely with live preview, playback controls, and print console.",
        to: "/sandbox",
        badge: "APP",
      },
      {
        title: "Browse Challenges",
        description: "Match target frames pixel-for-pixel and submit your shortest solution.",
        to: "/challenges",
        badge: "PLAY",
      },
    ],
  },
]);

export const quickStartPage: DocsPageData = createDocsPage("quick-start", [
  {
    type: "paragraph",
    text: "Every MixiBlox shader defines one global Lua function: `main(x, y, t)`. The runtime loops over every pixel in the **32×32** grid, passes its coordinates `(x, y)` and the elapsed time `t` in seconds, and turns the return value into a Sweetie 16 color.",
  },
  {
    type: "heading",
    id: "your-first-shader",
    text: "Your First Shader",
    level: 2,
  },
  {
    type: "paragraph",
    text: "Start with a static example that ignores `t` so it renders the same image on every frame. Edit the code below and press **Run** (or `Ctrl+Enter`) to see your changes immediately.",
  },
  {
    type: "demo",
    title: "Diagonal Cross",
    description: "Draws a crisp cyan X across a black canvas using x, y, and W.",
    code: MINIMAL_STATIC_CODE,
    autoLoad: true,
    defaultPlaying: false,
    staticOnly: true,
    sandboxTitle: "Diagonal Cross",
  },
  {
    type: "heading",
    id: "anatomy",
    text: "Anatomy of main(x, y, t)",
    level: 2,
  },
  {
    type: "list",
    ordered: true,
    items: [
      "**Inputs (`x, y, t`):** `x` runs `0..31` left-to-right, `y` runs `0..31` top-to-bottom, and `t` is the frame time in seconds.",
      "**Return value:** Return an integer color index `0..15` (or a named constant like `CYAN`). You can also return a boolean (`true` = `WHITE`, `false` = `BLACK`).",
      "**Top-level setup:** Constants or lookup tables declared outside `main` run once when the shader loads, which avoids rebuilding them for every pixel.",
    ],
  },
  {
    type: "heading",
    id: "adding-animation",
    text: "Adding Animation",
    level: 2,
  },
  {
    type: "paragraph",
    text: "Once you use `t`, the frame updates over time. This example shifts a 4-pixel-wide vertical stripe across the canvas at 8 pixels per second, using `% W` to wrap around:",
  },
  {
    type: "demo",
    title: "Moving Stripe",
    description: "Shifts a vertical cyan bar across the canvas using floor, subtraction, and % W.",
    code: SIMPLE_ANIMATION_CODE,
    autoLoad: false,
    defaultPlaying: true,
    sandboxTitle: "Moving Stripe",
  },
  {
    type: "heading",
    id: "workflow",
    text: "From Sandbox to Submission",
    level: 2,
  },
  {
    type: "list",
    ordered: true,
    items: [
      "Prototype freely in the [Sandbox](/sandbox) — use templates, scrub `t`, and inspect pixel colors.",
      "Pick a puzzle from [Challenges](/challenges) and inspect the target frames and palette indices used.",
      "Write your shader in the challenge editor, toggle the **Diff** overlay to catch mismatched pixels, and submit when every frame matches.",
    ],
  },
  {
    type: "callout",
    tone: "tip",
    title: "Quick Shortcut",
    body: "You can click **Sandbox** on any live demo or runnable code block in these docs to load it straight into `/sandbox` for full-size editing.",
  },
]);

export const howShadersWorkPage: DocsPageData = createDocsPage(
  "how-shaders-work",
  [
    {
      type: "paragraph",
      text: "MixiBlox executes your script inside a single-use sandboxed Lua 5.4 engine (`MixiLuaEngine` via WebAssembly). Knowing the two execution phases helps you write clean, fast shaders that pass strict instruction limits.",
    },
    {
      type: "heading",
      id: "lifecycle",
      text: "Engine Lifecycle",
      level: 2,
    },
    {
      type: "list",
      ordered: true,
      items: [
        "**Init phase (runs once):** Your top-level Lua code executes inside an isolated environment (`_ENV`). It must define a global function `main(x, y, t)`. If `main` is missing or not a function, loading fails with `MISSING_MAIN`.",
        `**Frame loop (runs per frame):** For each requested time \`t\`, the engine runs \`y = 0..H-1\` (outer loop) and \`x = 0..W-1\` (inner loop), calling \`main(x, y, t)\` **${PIXEL_COUNT.toLocaleString()} times** on a ${GRID_WIDTH}×${GRID_HEIGHT} canvas.`,
        "**Normalization & rendering:** Each return value is converted to a color index `0..15` and mapped to its Sweetie 16 RGBA tuple.",
        "**Single-use instance:** Each engine instance accepts one `load()` call (`idle -> ready | failed -> disposed`). Whenever you re-run edited code in the browser, a fresh engine is created.",
      ],
    },
    {
      type: "code",
      title: "Execution Order Inside the Runtime",
      language: "lua",
      code: `for y = 0, H - 1 do
  for x = 0, W - 1 do
    local color = normalize(main(x, y, t))
    -- write Sweetie 16 pixel at (x, y)
  end
end`,
    },
    {
      type: "heading",
      id: "stateless-contract",
      text: "Keep Shaders Stateless Across Frames",
      level: 2,
    },
    {
      type: "paragraph",
      text: "Treat `main(x, y, t)` as a **pure function** of `(x, y, t)`. Never store counters or accumulate state between pixels or frames.",
    },
    {
      type: "callout",
      tone: "warning",
      title: "Why Mutable Frame State Breaks",
      body: "The judge may render challenge timestamps `t` in any order or across separate engines. A shader that increments a global counter on each call will render differently in preview vs grading.",
    },
    {
      type: "heading",
      id: "precomputing",
      text: "Precompute Constants & Lookup Tables at Top Level",
      level: 2,
    },
    {
      type: "paragraph",
      text: `Anything created **outside** \`main\` runs once during the init phase (up to ${INIT_INSTRUCTION_LIMIT.toLocaleString()} instructions). Anything created **inside** \`main\` runs **${PIXEL_COUNT.toLocaleString()} times per frame**. Moving color ramps, grid centers, or precomputed math tables to the top level keeps frame times fast and saves memory.`,
    },
    {
      type: "demo",
      title: "Top-Level Constants & Color Table",
      description: `STRIPE_COLORS and BAND_WIDTH are computed once during init instead of recreated ${PIXEL_COUNT.toLocaleString()} times every frame.`,
      code: PRECOMPUTED_CONSTANTS_CODE,
      autoLoad: true,
      defaultPlaying: false,
      staticOnly: true,
      sandboxTitle: "Precomputed Constants",
    },
    {
      type: "list",
      items: [
        "**Good at top level:** `local RAMP = {...}`, `local CX = (W - 1) / 2`, lookup tables indexed by `x` or `y`, and small helper functions.",
        `**Avoid inside \`main\`:** Creating new tables like \`{RED, ORANGE, YELLOW}[i]\` on every pixel — it allocates ${PIXEL_COUNT.toLocaleString()} tables per frame!`,
        "**Note on `local` helpers:** In Lua, calling a `local` function or `local` variable is faster than looking up a global.",
      ],
    },
  ],
);

export const coordinatesAndColorsPage: DocsPageData = createDocsPage(
  "coordinates-and-colors",
  [
    {
      type: "paragraph",
      text: "Every call to `main(x, y, t)` receives pixel coordinates `x` and `y` along with elapsed time `t`. Understanding the coordinate convention and return normalization rules avoids subtle off-by-one bugs.",
    },
    {
      type: "heading",
      id: "coordinate-grid",
      text: "Coordinate Grid",
      level: 2,
    },
    {
      type: "list",
      items: [
        "**Origin `(0, 0)`** is the **top-left** pixel.",
        "**`(31, 0)`** is the top-right pixel; **`(0, 31)`** is the bottom-left pixel.",
        "**`(31, 31)`** is the **bottom-right** pixel.",
        "Because `0..31` has an even count (32 pixels), the exact geometric center is **`(15.5, 15.5)`**, or `((W - 1) / 2, (H - 1) / 2)`.",
        "`t` is the frame timestamp in **seconds** (floating-point number, starting at `0`).",
      ],
    },
    {
      type: "heading",
      id: "normalized-uvs",
      text: "Normalized UVs: x / (W - 1) vs x / W",
      level: 2,
    },
    {
      type: "paragraph",
      text: "When converting pixel indices into `[0, 1]` coordinates (`u`, `v`), pick the divisor that matches your goal:",
    },
    {
      type: "table",
      table: {
        headers: ["Formula", "Range on 32×32", "Best For"],
        rows: [
          ["u = x / (W - 1)", "0.0 to 1.0 inclusive", "Symmetric gradients & edge-to-edge interpolation (left=0, right=1)"],
          ["u = x / W", "0.0 to 31/32 (0.96875)", "Repeating tiles, `fract()`, and indexing a ramp table without hitting index `len + 1`"],
        ],
        monoColumns: [0],
      },
    },
    {
      type: "heading",
      id: "builtin-constants",
      text: "Built-in Constants",
      level: 2,
    },
    {
      type: "table",
      table: {
        headers: ["Constant", "Value", "Description"],
        rows: [
          ["W", String(GRID_WIDTH), "Canvas width in pixels"],
          ["H", String(GRID_HEIGHT), "Canvas height in pixels"],
          ["PI", "math.pi (3.14159...)", "Circle constant for trig and angle math"],
          ["BLACK .. CYAN", "0 .. 15", "All 16 Sweetie 16 color IDs (see [Palette](/docs/palette))"],
        ],
        monoColumns: [0, 1],
      },
    },
    {
      type: "heading",
      id: "return-normalization",
      text: "Return Value Normalization",
      level: 2,
    },
    {
      type: "paragraph",
      text: "Your `main` function never crashes the renderer if it returns a float, boolean, or `nil`. Every return value passes through `normalize(v)`:",
    },
    {
      type: "table",
      table: {
        headers: ["Return Type / Value", "Normalized ID", "Rendered Color"],
        rows: [
          ["integer 0..15", "Same integer", "Corresponding Sweetie 16 color"],
          ["float (e.g. 7.9)", "floor(v) -> 7", "ORANGE (floored, NOT rounded)"],
          ["negative number or -inf", "0", "BLACK (clamped to 0)"],
          ["number > 15 or +inf", "15", "CYAN (clamped to 15)"],
          ["NaN (e.g. 0 / 0)", "0", "BLACK"],
          ["true", "1", "WHITE"],
          ["false", "0", "BLACK"],
          ["nil", "0", "BLACK"],
          ["string (even \"7\")", "0", "BLACK"],
          ["table or function", "0", "BLACK"],
        ],
        monoColumns: [0, 1],
      },
    },
    {
      type: "callout",
      tone: "info",
      title: "Booleans Are Great for Binary Masks",
      body: "Because `true` maps to `1` (`WHITE`) and `false` maps to `0` (`BLACK`), simple silhouettes can return a condition directly: `return dist(x, y, 15.5, 15.5) < 10`.",
    },
    {
      type: "paragraph",
      text: "You can either branch with `if ... then return COLOR end` for clear thresholds, or return a computed number directly when you want concise formula-based shading.",
    },
    {
      type: "demo",
      title: "Coordinate Corners & UV Gradient",
      description: "WHITE marks top-left (0,0), YELLOW marks bottom-right (31,31), and explicit if-thresholds step across the blue ramp using u and v.",
      code: COORDINATES_DEMO_CODE,
      autoLoad: true,
      staticOnly: true,
      sandboxTitle: "Coordinate Grid",
    },
  ],
);

export const palettePage: DocsPageData = createDocsPage("palette", [
  {
    type: "paragraph",
    text: "MixiBlox uses the **Sweetie 16** palette (by GrafxKid), reordered so that `0 = BLACK` and `1 = WHITE` give instant contrast for boolean masks, while the remaining colors sit in contiguous dark-to-light ramps.",
  },
  {
    type: "heading",
    id: "swatches",
    text: "Interactive Swatch Table",
    level: 2,
  },
  {
    type: "paragraph",
    text: "Choose a copy mode below and click any swatch to copy its constant name, numeric index, or hex code.",
  },
  {
    type: "palette",
  },
  {
    type: "heading",
    id: "ramps",
    text: "Semantic Color Ramps",
    level: 2,
  },
  {
    type: "paragraph",
    text: "Because each hue family is ordered dark to light, simple linear math works without lookup tables:",
  },
  {
    type: "table",
    table: {
      headers: ["Ramp", "Indices", "Constants"],
      rows: [
        ["Grayscale", "0, 2..4, 1", "BLACK -> DARK_GRAY -> GRAY -> LIGHT_GRAY -> WHITE"],
        ["Warm / Fire", "5..8", "PURPLE -> RED -> ORANGE -> YELLOW"],
        ["Green / Foliage", "9..11", "DARK_TEAL -> GREEN -> LIME"],
        ["Blue / Water / Sky", "12..15", "DARK_BLUE -> BLUE -> SKY_BLUE -> CYAN"],
      ],
      monoColumns: [1],
    },
  },
  {
    type: "callout",
    tone: "tip",
    title: "Indexing Custom Ramp Tables Cleanly",
    body: "Lua tables are **1-based**. To map a normalized float `k` in `[0, 1]` onto a ramp table without going out of bounds at `k = 1`, use `clamp(floor(k * #RAMP) + 1, 1, #RAMP)` (or multiply `k` by `#RAMP` with `k < 1`).",
  },
  {
    type: "demo",
    title: "All Four Ramps Side by Side",
    description: "Four horizontal bands displaying Grayscale, Warm / Fire, Green / Foliage, and Blue / Water / Sky from dark to light.",
    code: PALETTE_RAMPS_DEMO_CODE,
    autoLoad: true,
    defaultPlaying: false,
    staticOnly: true,
    sandboxTitle: "Sweetie 16 Ramps",
  },
]);

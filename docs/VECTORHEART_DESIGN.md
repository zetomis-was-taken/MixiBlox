# MixiBlox — Vectorheart Design Guide

Actionable UI design system for `apps/web`, translating **Vectorheart / Neo-Vectorheart** graphic design into a crisp, modern, agent-executable web interface for MixiBlox (a 32×32 Lua pixel shader coding platform).

All color tokens and typography definitions live in [THEME.md](./THEME.md).

---

## 1. Aesthetic DNA & Reference Breakdown

### Origins & Core Ethos
- **Vectorheart (late 1990s–mid 2000s):** Pioneered by **The Designers Republic (tDR)** (*Wipeout*) and **Bionic Systems**; cataloged by CARI Institute (also known as *Flatheart*). It fuses Swiss Modernism's grid rigor with Y2K Futurism's velocity and pure 2D vector precision.
- **Neo-Vectorheart × Graphic Realism (1-Bit Bitmap Hybrid):** MixiBlox selectively juxtaposes **razor-sharp, high-resolution Vectorheart grids and Swiss typography** against **chunky, 1-bit / 2-color pixel-grid graphics**. Because MixiBlox is a 32×32 pixel shader platform, crisp bitmap accents on key triggers and signage bridge the clean Vectorheart chrome with the pixel-grid shaders—without turning the app into retro 8-bit clutter.
- **Strictly Flat & Clean:** Unlike *Metalheart* (3D chrome/gradients) or *Frutiger Aero* (gloss/glass), Vectorheart is **100% flat, hard-edged, and unblurred**. MixiBlox takes the clean vector and 1-bit pixel precision and omits all grunge, noise, CRT scanlines, or distressed textures.

### Reference Breakdown → MixiBlox Translation
| Reference Trait | MixiBlox Web Application |
| :--- | :--- |
| **Pure white negative space** with faint ghosted geometric backdrop blocks | `--vh-canvas` (`#FFFFFF`) primary canvas with generous breathing room (40–60%) and subtle `--vh-surface` / `--vh-surface-alt` structural blocks. |
| **High-contrast flat triad** (white + deep charcoal + punchy flat accent) | `#FFFFFF` canvas + `#0F171A` obsidian ink + **Teal** (`#007E85`) primary & **Amber** (`#F7A600`) highlight accents. |
| **45° / 60° diagonal thrust & speed-stripes** | Corner chamfers (`clip-path`), 45° hard-stop accent stripes, angled section transitions, and decorative hairline vectors. |
| **Technical micro-graphics** (`>>`, `↗`, `MC-202`, `A3`, `05`, circular counters, segmented meters) | Challenge index codes (`CH-01`, `A3`), directional chevrons (`>>`), circular rank badges, coordinate readouts (`x, y, t`), and frame/FPS telemetry bars. |
| **1-bit bitmap × Swiss type contrast** (`+EMPTY_ZONE`, pixel `X`, `[←`, data-matrix barcodes, ordered dither) | Reserved **strictly** for **special buttons** (primary CTAs) and **signage / placards** (hero plaques, zone headers, featured banners). |
| **Dense focal cluster vs. open space** | The 32×32 pixel shader canvas + Lua CodeMirror editor act as the high-contrast focal "machine" framed inside a clean, airy workspace. |

---

## 2. Color System & Clean-Contrast Rules

Use **only** the CSS custom properties defined in [THEME.md](./THEME.md) (`--vh-*`). Never invent ad-hoc grays, browns, or translucent black overlays.

### Usage Ratio (75 / 15 / 7 / 3)
- **~75% Light Canvas & Cool Surfaces:** `--vh-canvas` (`#FFFFFF`), `--vh-surface` (`#F5F8F9`), `--vh-surface-alt` (`#EAF0F2`). Open negative space makes Teal and Amber look refined rather than loud.
- **~15% Obsidian Ink & Structure:** `--vh-ink` / `--vh-ink-surface` (`#0F171A`), `--vh-border-strong` (`#0F171A`), `--vh-border` (`#CBD6DB`). Used for typography, `1px`/`2px` frames, and dark HUD/editor bands.
- **~7% Primary Teal:** `--vh-teal` (`#007E85`), `--vh-teal-deep` (`#005F66`), `--vh-teal-tint` (`#E6F8F8`), and `--vh-teal-bright` (`#14C8CC`, dark surfaces only). Used for primary CTAs, active nav states, links, and interactive focus.
- **~3% Secondary Amber:** `--vh-amber` (`#F7A600`), `--vh-amber-deep` (`#AE5200`), `--vh-amber-tint` (`#FFF7E3`). Reserved for high-signal callouts: top ranks, streaks, featured challenges, active playback/status markers.

### Anti-Mud Rules (Strict)
1. **No Teal–Amber Gradients:** Never interpolate `--vh-teal` and `--vh-amber` in any CSS gradient — mixing cyan (`183°`) and golden amber (`40°`) produces murky olive-swamp green. Use **flat solid fills only**.
2. **Always Buffer Teal & Amber:** Never place a solid `--vh-teal` block directly touching a solid `--vh-amber` block on a shared edge. Separate them with `--vh-canvas` (`#FFFFFF`) whitespace or a `--vh-ink` (`#0F171A`) divider.
3. **Never White Text on Amber:** `--vh-amber` (`#F7A600`) must **only** carry `--vh-ink` (`#0F171A`) text (`8.99:1` AAA). White on amber fails WCAG (`2.02:1`).
4. **Use Burnished Amber for Light-Surface Text:** Never use `--vh-amber` (`#F7A600`) for text on `#FFFFFF` or `#F5F8F9`. Use `--vh-amber-deep` (`#AE5200`, `5.24:1` AA on white).
5. **Cool Neutrals Only:** Never use warm/beige grays or `rgba(0, 0, 0, 0.2)` muddy overlays. Use `--vh-surface` (`#F5F8F9`), `--vh-surface-alt` (`#EAF0F2`), and `--vh-border` (`#CBD6DB`).
6. **Dark-Surface Accent Rule:** On `--vh-ink-surface` (`#0F171A`), use `--vh-ink-inverse` (`#FFFFFF`), `--vh-teal-bright` (`#14C8CC`, `8.78:1`), or `--vh-amber` (`#F7A600`, `8.99:1`). Never use `--vh-teal-deep` or `--vh-amber-deep` as text on dark surfaces.

---

## 3. Typography & Technical Micro-Copy

Map the 5 bundled fonts from [THEME.md](./THEME.md) strictly to their Vectorheart roles:

| Font | Weights | Vectorheart Role | Styling Rules |
| :--- | :--- | :--- | :--- |
| **Barlow Condensed** | `700`, `800` | Display headlines, section headers, oversized index/rank numbers (`01`, `A3`, `32×32`). | `text-transform: uppercase`; tight tracking (`-0.02em` to `0em`); tight line-height (`0.95–1.05`). |
| **Oxanium** | `600`, `700` | Brand wordmark, HUD status pills, chamfered badges, technical tags (`SYS // SHADER_04`). | `text-transform: uppercase`; wide tracking (`0.08em–0.14em`); crisp `11px–13px` for HUD labels. |
| **Space Grotesk** | `500`, `700` | Primary UI — body copy, nav items, buttons, form controls, card titles. | Clean Swiss-grotesk proportions; normal case for body (`14px–16px`, `line-height: 1.5`). |
| **JetBrains Mono** | `400`, `500`, `700` | Lua CodeMirror editor, coordinates `(x, y, t)`, code-golf byte counts, ms timings, micro-captions. | Always enable `font-variant-numeric: tabular-nums` on dynamic metrics/counters (`11px–14px`). |
| **Playfair Display** | `500`, `600` | Editorial counterpoint — short flavor quotes, artistic challenge subtitles. | Use **sparingly** (max 1 per view). Never use on buttons, nav, HUD chrome, or data tables. |

### Technical Micro-Copy Conventions
- Prefix section headers or challenge cards with compact technical indices: `01 //`, `CH-04`, `»`, `SYS::LUA5.4`.
- Pair primary labels with crisp monospace metadata in `--vh-ink-muted` (`#576B73`): e.g. `GRID 32×32 · 24 FPS · 16 COLORS`.
- Keep micro-copy scannable and utilitarian — short uppercase tokens, never long paragraphs inside HUD strips.

---

## 4. Geometry & Vector Motifs

Vectorheart identity comes from **sharp 2D vector geometry**, not decorative bloat.

### 45° / 60° Diagonals & Corner Chamfers
Use 45° chamfered corners (`8px–16px` cut) on primary containers, CTAs, and HUD panels. Prefer **asymmetric 1–2 corner cuts** (e.g., top-right + bottom-left) rather than cutting all 4 corners symmetrically:

```css
/* Standard 12px asymmetric chamfer (top-right & bottom-left) */
.vh-chamfer {
  clip-path: polygon(
    0 0,
    calc(100% - 12px) 0,
    100% 12px,
    100% 100%,
    12px 100%,
    0 calc(100% - 12px)
  );
}
```

### Critical CSS Rule: Crisp Borders on Chamfers
Standard CSS `border` gets sliced off along diagonal `clip-path` edges. When a chamfered element needs a visible `1px` or `2px` border, use one of these two patterns:

1. **Nested Wrapper Pattern (Preferred for buttons & cards):**
   ```css
   .vh-chamfer-frame {
     background: var(--vh-border-strong); /* Border color */
     padding: 2px;                        /* Border thickness */
     clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 12px 100%, 0 calc(100% - 12px));
   }
   .vh-chamfer-frame > .vh-chamfer-inner {
     background: var(--vh-canvas);
     clip-path: polygon(0 0, calc(100% - 11px) 0, 100% 11px, 100% 100%, 11px 100%, 0 calc(100% - 11px));
   }
   ```
2. **Inline SVG Frame Overlay:** Use `<svg>` with `vector-effect="non-scaling-stroke"` for exact `1px`/`2px` polygonal outlines, corner L-brackets, or crosshairs.

### Signature Vector Motifs
- **Directional Chevrons & Arrows:** Stacked `>>`, `>>>`, `↗`, `→` rendered as crisp inline SVGs or Oxanium glyphs next to CTAs and navigation states.
- **Hard-Stop Diagonal Accent Stripes:** Use `repeating-linear-gradient` with **0px blur hard color stops** (never soft fades) for slim `4px–8px` accent bars or inactive/loading strips:
  ```css
  .vh-hazard-stripe {
    background: repeating-linear-gradient(
      -45deg,
      var(--vh-ink) 0 6px,
      var(--vh-amber) 6px 12px
    );
  }
  ```
- **Hairline Dividers & Tick Marks:** `1px solid var(--vh-border)` structural rules accented with short `2px solid var(--vh-ink)` end-caps or `8px` corner L-brackets.
- **Circular Inverted Counters:** Solid `--vh-ink` or `--vh-teal` circles (`20px–28px`) containing high-contrast numerals/chevrons (the **only** place `border-radius: 9999px` is encouraged).
- **Coordinate & Grid Markers:** Subtle `+` crosshairs, `(0,0) → (31,31)` axis ticks, and `1px` orthogonal hairline grids around the shader canvas.

---

## 5. Pixel / Bitmap Hybrid Layer (Special Buttons & Signage Only)

Crisp 1-bit pixel/bitmap graphics are used selectively as a **high-contrast accent layer** against smooth Vectorheart typography and grids.

### Strict Scoping Rule
- **USE ONLY ON:**
  1. **Special Buttons:** High-priority primary action triggers (`RUN SHADER`, `SUBMIT`, `PLAY`, `CREATE`).
  2. **Signage & Placards:** Hero plaques, zone/section markers (`+ZONE_01`, `+DAILY_CHALLENGE`, `+SANDBOX`), and featured challenge banners.
- **DO NOT USE ON:** Regular secondary buttons, form inputs, dropdowns, checkboxes, nav links, pagination, dense data tables, modals, body copy, or code editor chrome. Those MUST stay pure, clean Vectorheart.
- **Density Cap:** Maximum **1–2 pixel motifs** per special button or placard.

### Approved 1-Bit Pixel Motifs
1. **Stepped Pixel Cross / `X`:** 5×5 square-grid `X` (e.g., overlapping a placard corner in `--vh-ink` on `--vh-amber` or `--vh-surface`).
2. **Pixel Directional Glyphs:** Chunky 1-bit arrows and bracket arrows (`[←`, `→`, `↗`, `▶`) on an `8×8` or `10×10` integer grid.
3. **1-Bit Data-Matrix / Hybrid Barcodes:** Compact 2-color vertical barcode + 2D pixel-matrix strip used as industrial placard telemetry.
4. **1-Bit Ordered Dither / Checker Strips:** Narrow `4px–12px` 2-color checker or stipple bands (for edge strips, hover/active reveals, or placard borders—never full-page backgrounds).
5. **Stepped Pixel Corner Notches:** Orthogonal 1-step `4px` pixel cutouts as a deliberate alternative to 45° chamfers on special buttons and placards.
6. **Pixel Index Numerals & Zone Tags:** Clean Vectorheart prefixes (`+ZONE_01`, `7AS`) paired with crisp bitmap index digits (`04`, `01`) or oversized clean `Barlow Condensed` numerals.

### Crisp-Edge Web Implementation Rules
- **Inline SVG (Preferred):** Always set `shape-rendering="crispEdges"`, use integer coordinates (`viewBox="0 0 10 10"`, `<rect width="2" height="2" />`), and render at integer pixel sizes (`16px`, `20px`, `24px`) so edges never blur.
- **Raster / Canvas Bitmaps:** Always apply `image-rendering: pixelated;` (with `image-rendering: crisp-edges;` fallback).
- **Pure CSS 1-Bit Checker Strip:**
  ```css
  .vh-px-checker {
    background-image: repeating-conic-gradient(var(--vh-ink) 0% 25%, transparent 0% 50%);
    background-size: 4px 4px;
  }
  ```
  For 25% stipple/Bayer dots, use a `4px × 4px` inline SVG data-URI `<rect width="1" height="1"/>`—**never** `radial-gradient` (which anti-aliases into blurry dots).
- **Stepped Pixel Corner (`clip-path`):**
  ```css
  /* 4px 1-step pixel notch (top-right & bottom-left) */
  .vh-px-notch {
    clip-path: polygon(
      0 0, calc(100% - 4px) 0, calc(100% - 4px) 4px, 100% 4px,
      100% 100%, 4px 100%, 4px calc(100% - 4px), 0 calc(100% - 4px)
    );
  }
  ```
- **2-Color Palette Discipline (Anti-Mud):** Every 1-bit motif must use strictly **2 existing `--vh-*` tokens** from these clean pairs: **Ink + Canvas**, **Ink + Amber**, **Canvas + Teal**, or **Ink + Surface**. **Never** alternate `--vh-teal` and `--vh-amber` pixels inside the same checker/dither pattern (creates optical olive mud).

---

## 6. Layout, Spacing & Visual Hierarchy

- **Orthogonal Grid, Diagonal Accents:** Keep all page layouts, text columns, and interactive controls on a clean orthogonal CSS Grid (`8px` base spacing scale). Reserve 45°/60° diagonals strictly for chamfers, divider bars, accent stripes, and subtle background vectors so readability and touch targets (`≥ 40px` height) stay solid.
- **Asymmetric Negative Space:** Preserve **40–60% open `--vh-canvas` (`#FFFFFF`) whitespace** on landing, challenge list, and leaderboard views. Let dense components (editor, 32×32 canvas, data tables) anchor against clean space.
- **Zero Soft Shadows:** Never use blurred `box-shadow` for elevation. Establish depth strictly via:
  1. Surface step (`--vh-canvas` → `--vh-surface` → `--vh-surface-alt` → `--vh-ink-surface`),
  2. Crisp borders (`1px solid var(--vh-border)` or `2px solid var(--vh-border-strong)`), or
  3. Optional **hard-offset 0-blur shadow** (`box-shadow: 3px 3px 0 var(--vh-ink)`) on rectangular interactive blocks.
- **Snappy Mechanical Motion:** Transitions must be fast and crisp (`80ms–150ms`, `cubic-bezier(0.2, 0, 0, 1)` or `linear`). Prefer instant flat fill/border inversions (e.g., outline → solid `--vh-ink` or `--vh-teal`) over bouncy springs, scaling pulses, or soft glows.

---

## 7. Core UI Component Patterns

All interactive controls must meet `≥ 40px` hit-target height (or `≥ 36px` in compact toolbars) and show a crisp `2px solid var(--vh-teal)` (or `--vh-amber` on dark surfaces) `:focus-visible` outline with `2px` offset.

### Buttons (Standard vs. Special Pixel-Hybrid)
- **Standard Primary Button:** Flat `--vh-teal` (`#007E85`) fill, `--vh-ink-inverse` (`#FFFFFF`) text, `Space Grotesk 700` or `Oxanium 700` uppercase, `0px` radius or `10px` top-right chamfer, optional trailing `>>` chevron. Hover: instant shift to `--vh-teal-deep` (`#005F66`).
- **Standard Secondary / Outline Button:** `--vh-canvas` (`#FFFFFF`) fill, `2px solid var(--vh-ink)`, `--vh-ink` text. Hover: flat invert to `--vh-ink` fill + `--vh-ink-inverse` text.
- **Special Action Button (Pixel-Hybrid — e.g., `RUN SHADER`, `SUBMIT`, `PLAY`):**
  - Uses `--vh-amber` (`#F7A600`) fill + `--vh-ink` (`#0F171A`) text (or `--vh-teal` + `--vh-ink-inverse`) with a `4px` stepped pixel corner notch (`.vh-px-notch`) or `10px` chamfer.
  - Pair the `Oxanium 700` label with **1 crisp inline SVG pixel glyph** (`shape-rendering="crispEdges"`, e.g. 1-bit `▶` or `[→` arrow) and an optional `6px` 1-bit checker edge strip (`.vh-px-checker`, Ink + Amber or Canvas + Teal) that appears or inverts on hover/active.
  - Hover: crisp flat inversion (`--vh-ink` fill + `--vh-amber` text, or `--vh-teal-deep` fill + `--vh-ink-inverse` text).

### Signage & Placards (Pixel-Hybrid — Hero Plaques, Zone Headers, Featured Banners)
- Flat high-contrast color block (`--vh-ink-surface`, `--vh-amber`, `--vh-teal`, or `--vh-surface` with `2px solid var(--vh-ink)` border) using `0px` corners, a `12px` chamfer, or a `4px` stepped pixel corner.
- Combine **high-res Vectorheart typography** (oversized `Barlow Condensed 800` index numeral like `01` / `45` + `Oxanium 700` zone tag like `+ZONE_01` or `+SANDBOX`) with **1–2 restrained 1-bit pixel motifs** (e.g., a 5×5 stepped pixel `X`, compact 1-bit data-matrix barcode strip, or narrow ordered-dither accent band).
- Maintain strict contrast rules from [THEME.md](./THEME.md) (e.g., `--vh-ink` only on `--vh-amber`; `--vh-ink-inverse`, `--vh-teal-bright`, or `--vh-amber` on `--vh-ink-surface`).

### Cards & Panels
- Sharp `0px` corners or `12px` chamfered corner (using nested wrapper if bordered).
- Background `--vh-canvas` or `--vh-surface`, `1px solid var(--vh-border)` (active/selected: `2px solid var(--vh-teal)` or `2px solid var(--vh-ink)`).
- Top technical header strip (`border-bottom: 1px solid var(--vh-border)`) carrying index code (`CH-01`) on the left and status badge/difficulty on the right.

### Navigation & Header
- Clean full-width bar (`56px` height) on `--vh-canvas` with `2px solid var(--vh-ink)` bottom rule, **or** inverted `--vh-ink-surface` (`#0F171A`) HUD bar with `--vh-ink-inverse` text and `--vh-teal-bright` / `--vh-amber` active indicators.
- Active nav link marked with a crisp `2px` bottom bar (`--vh-teal`) or solid inverted block — never a soft pill highlight.

### Badges & Status Pills
- Sharp rectangular (`border-radius: 0`) or `6px` single-corner chamfer; `Oxanium 700` uppercase (`11px`, `letter-spacing: 0.1em`).
- **Teal / Active:** `--vh-teal-tint` fill + `--vh-teal-deep` text + `1px solid var(--vh-teal)`.
- **Amber / Featured / Rank:** `--vh-amber` fill + `--vh-ink` text (high contrast), or `--vh-amber-tint` fill + `--vh-amber-deep` text + `1px solid var(--vh-amber)`.
- **Pass / Fail:** `--vh-success-tint` + `--vh-success` text (`PASSED`), `--vh-danger-tint` + `--vh-danger` text (`FAILED` / `ERROR`).
- **Circular Rank Counter:** `24px × 24px` solid `--vh-ink` circle with `--vh-amber` or `--vh-ink-inverse` `Barlow Condensed 800` numeral.

### Form Inputs & Controls
- `0px` border-radius, `--vh-canvas` background, `1px solid var(--vh-border)` (or `2px solid var(--vh-ink)` in high-emphasis bars), `--vh-ink` text, `--vh-ink-muted` placeholder.
- Focus: `border-color: var(--vh-teal)` and crisp `0`-blur ring (`box-shadow: 0 0 0 2px var(--vh-teal-tint)`).

### Code Editor & 32×32 Pixel Canvas Framing (MixiBlox Workspace)
- **Obsidian Instrument Frame:** Wrap the 32×32 `<canvas>` and Lua CodeMirror editor inside crisp `--vh-ink-surface` (`#0F171A`) containers with `2px solid var(--vh-border-strong)` outer edges so the Sweetie 16 pixel art pops with zero visual interference.
- **Pixel-Perfect Canvas:** Always apply `image-rendering: pixelated;` on the 32×32 `<canvas>`, framed by subtle corner L-brackets and a `JetBrains Mono` HUD bar showing `RES 32×32`, `t = 0.00s`, `24 FPS`, and match percentage in `--vh-teal-bright` / `--vh-amber`.
- **Editor Chrome:** Top HUD tab bar in `--vh-ink-surface` (`Oxanium 600` labels, `LUA 5.4 // main(x, y, t)`), live byte-count readout in `JetBrains Mono` (`tabular-nums`), and an explicit `--vh-amber` + `--vh-ink` **SUBMIT >>** trigger separated from secondary teal/outline controls by clean spacing.

---

## 8. Anti-Patterns (Strictly Forbidden)

- **No Generic Rounded SaaS Cards:** Never use `rounded-lg`, `rounded-xl`, or `rounded-2xl` on cards, buttons, inputs, or modals. Keep radii at `0px` (or chamfer/stepped-notch via `clip-path`). Only small circular HUD counters/avatars use `rounded-full`.
- **No Soft Drop Shadows or Glows:** Never use `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`, or neon `box-shadow` glows.
- **No Glassmorphism or Neumorphism:** Never use `backdrop-blur`, frosted translucent panels, or soft embossed surfaces.
- **No Muddy Gradients:** Never use multi-stop gradients, background mesh gradients, or Teal-to-Amber gradients.
- **No Unbuffered Teal + Amber Collision:** Never place solid Teal and solid Amber directly adjacent without a white (`#FFFFFF`) or obsidian (`#0F171A`) separator, and never alternate Teal and Amber pixels in the same 1-bit dither/checker pattern.
- **No White Text on Amber:** Never place `#FFFFFF` text or icons on `--vh-amber` (`#F7A600`).
- **No Low-Contrast Gray-on-Gray or Warm Beige Grays:** Stick strictly to `--vh-ink*` and cool `--vh-surface*` tokens.
- **No Pixel/Bitmap Overuse or Blur:** Never apply pixel/bitmap styling to regular form controls, body copy, nav links, or dense tables; never blur/anti-alias pixel SVGs (`shape-rendering="crispEdges"` required) or use `radial-gradient` for stipple dots; never turn the UI into noisy 8-bit retro RPG chrome, pixel body fonts, or CRT scanlines.
- **No Grunge, Noise, or Distressed Overlays:** Keep all edges vector-clean and mathematically sharp.

---

## 9. Agent Implementation Checklist

Before finishing any UI change in `apps/web/`, verify every item:

- [ ] **Tokens Only:** All colors reference `--vh-*` tokens from [THEME.md](./THEME.md) (no hardcoded ad-hoc grays, browns, or shadows).
- [ ] **Clean Contrast:** Amber fills (`--vh-amber`) use `--vh-ink` text only; light-surface amber text uses `--vh-amber-deep`; dark surfaces use `--vh-ink-inverse`, `--vh-teal-bright`, or `--vh-amber`.
- [ ] **No Mud:** Zero Teal–Amber gradients, zero direct Teal/Amber touching edges or mixed dithers, zero blurred shadows, zero `backdrop-blur`.
- [ ] **Vector Geometry:** `0px` border-radius on containers/buttons/inputs (chamfers or stepped pixel notches via `clip-path`, with nested wrapper or SVG if bordered); crisp `1px`/`2px` borders.
- [ ] **Selective Pixel Hybrid:** 1-bit pixel/bitmap motifs (`shape-rendering="crispEdges"`, `image-rendering: pixelated`, max 1–2 motifs) are used **only** on special CTA buttons and signage/placards—never on regular UI controls, tables, or body copy.
- [ ] **Typography Match:** `Barlow Condensed` for display/ranks, `Oxanium` for HUD/badges, `Space Grotesk` for UI/body, `JetBrains Mono` (`tabular-nums`) for code/metrics, `Playfair Display` rare & editorial only.
- [ ] **Negative Space & Ergonomics:** Generous `--vh-canvas` breathing room, orthogonal grid for readable content, `≥ 40px` touch targets, crisp `:focus-visible` outlines, snappy `80–150ms` transitions.
- [ ] **Canvas Fidelity:** 32×32 shader `<canvas>` uses `image-rendering: pixelated` inside a clean `--vh-ink-surface` instrument frame.

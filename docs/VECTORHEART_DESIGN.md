# MixiBlox — Vectorheart Design Guide

Actionable UI design system for `apps/web`, translating **Vectorheart / Neo-Vectorheart** graphic design into a crisp, modern, agent-executable web interface for MixiBlox (a 64×64 Lua pixel shader coding platform).

All color tokens and typography definitions live in [THEME.md](./THEME.md).

---

## 1. Aesthetic DNA & Reference Breakdown

### Origins & Core Ethos
- **Vectorheart (late 1990s–mid 2000s):** Pioneered by **The Designers Republic (tDR)** (*Wipeout*) and **Bionic Systems**; cataloged by CARI Institute (also known as *Flatheart*). It fuses Swiss Modernism's grid rigor with Y2K Futurism's velocity and pure 2D vector precision.
- **Neo-Vectorheart (modern UI):** Seen in competitive HUDs and technical interfaces — stark monochrome canvases, razor-sharp geometric framing, punchy flat accent blocks, and clean telemetry micro-copy.
- **Strictly Flat & Clean:** Unlike *Metalheart* (3D chrome/gradients) or *Frutiger Aero* (gloss/glass), Vectorheart is **100% flat, hard-edged, and unblurred**. MixiBlox takes the clean vector precision and omits all grunge, noise, or distressed textures.

### Reference Breakdown → MixiBlox Translation
| Reference Trait | MixiBlox Web Application |
| :--- | :--- |
| **Pure white negative space** with faint ghosted geometric backdrop blocks | `--vh-canvas` (`#FFFFFF`) primary canvas with generous breathing room (40–60%) and subtle `--vh-surface` / `--vh-surface-alt` structural blocks. |
| **High-contrast flat triad** (white + deep charcoal + punchy flat accent) | `#FFFFFF` canvas + `#0F171A` obsidian ink + **Teal** (`#007E85`) primary & **Amber** (`#F7A600`) highlight accents. |
| **45° / 60° diagonal thrust & speed-stripes** | Corner chamfers (`clip-path`), 45° hard-stop accent stripes, angled section transitions, and decorative hairline vectors. |
| **Technical micro-graphics** (`>>`, `↗`, `MC-202`, `A3`, `05`, circular counters, segmented meters) | Challenge index codes (`CH-01`, `A3`), directional chevrons (`>>`), circular rank badges, coordinate readouts (`x, y, t`), and frame/FPS telemetry bars. |
| **Dense focal cluster vs. open space** | The 64×64 pixel shader canvas + Lua CodeMirror editor act as the high-contrast focal "machine" framed inside a clean, airy workspace. |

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
| **Barlow Condensed** | `700`, `800` | Display headlines, section headers, oversized index/rank numbers (`01`, `A3`, `64×64`). | `text-transform: uppercase`; tight tracking (`-0.02em` to `0em`); tight line-height (`0.95–1.05`). |
| **Oxanium** | `600`, `700` | Brand wordmark, HUD status pills, chamfered badges, technical tags (`SYS // SHADER_04`). | `text-transform: uppercase`; wide tracking (`0.08em–0.14em`); crisp `11px–13px` for HUD labels. |
| **Space Grotesk** | `500`, `700` | Primary UI — body copy, nav items, buttons, form controls, card titles. | Clean Swiss-grotesk proportions; normal case for body (`14px–16px`, `line-height: 1.5`). |
| **JetBrains Mono** | `400`, `500`, `700` | Lua CodeMirror editor, coordinates `(x, y, t)`, code-golf byte counts, ms timings, micro-captions. | Always enable `font-variant-numeric: tabular-nums` on dynamic metrics/counters (`11px–14px`). |
| **Playfair Display** | `500`, `600` | Editorial counterpoint — short flavor quotes, artistic challenge subtitles. | Use **sparingly** (max 1 per view). Never use on buttons, nav, HUD chrome, or data tables. |

### Technical Micro-Copy Conventions
- Prefix section headers or challenge cards with compact technical indices: `01 //`, `CH-04`, `»`, `SYS::LUA5.4`.
- Pair primary labels with crisp monospace metadata in `--vh-ink-muted` (`#576B73`): e.g. `GRID 64×64 · 24 FPS · 16 COLORS`.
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
- **Coordinate & Grid Markers:** Subtle `+` crosshairs, `(0,0) → (63,63)` axis ticks, and `1px` orthogonal hairline grids around the shader canvas.

---

## 5. Layout, Spacing & Visual Hierarchy

- **Orthogonal Grid, Diagonal Accents:** Keep all page layouts, text columns, and interactive controls on a clean orthogonal CSS Grid (`8px` base spacing scale). Reserve 45°/60° diagonals strictly for chamfers, divider bars, accent stripes, and subtle background vectors so readability and touch targets (`≥ 40px` height) stay solid.
- **Asymmetric Negative Space:** Preserve **40–60% open `--vh-canvas` (`#FFFFFF`) whitespace** on landing, challenge list, and leaderboard views. Let dense components (editor, 64×64 canvas, data tables) anchor against clean space.
- **Zero Soft Shadows:** Never use blurred `box-shadow` for elevation. Establish depth strictly via:
  1. Surface step (`--vh-canvas` → `--vh-surface` → `--vh-surface-alt` → `--vh-ink-surface`),
  2. Crisp borders (`1px solid var(--vh-border)` or `2px solid var(--vh-border-strong)`), or
  3. Optional **hard-offset 0-blur shadow** (`box-shadow: 3px 3px 0 var(--vh-ink)`) on rectangular interactive blocks.
- **Snappy Mechanical Motion:** Transitions must be fast and crisp (`80ms–150ms`, `cubic-bezier(0.2, 0, 0, 1)` or `linear`). Prefer instant flat fill/border inversions (e.g., outline → solid `--vh-ink` or `--vh-teal`) over bouncy springs, scaling pulses, or soft glows.

---

## 6. Core UI Component Patterns

All interactive controls must meet `≥ 40px` hit-target height (or `≥ 36px` in compact toolbars) and show a crisp `2px solid var(--vh-teal)` (or `--vh-amber` on dark surfaces) `:focus-visible` outline with `2px` offset.

### Buttons
- **Primary CTA:** Flat `--vh-teal` (`#007E85`) fill, `--vh-ink-inverse` (`#FFFFFF`) text, `Space Grotesk 700` or `Oxanium 700` uppercase, `0px` radius or `10px` top-right chamfer, optional trailing `>>` chevron. Hover: instant shift to `--vh-teal-deep` (`#005F66`).
- **Secondary / Outline:** `--vh-canvas` (`#FFFFFF`) fill, `2px solid var(--vh-ink)`, `--vh-ink` text. Hover: flat invert to `--vh-ink` fill + `--vh-ink-inverse` text.
- **High-Signal Accent CTA (e.g., Submit / Run):** `--vh-amber` (`#F7A600`) fill + `--vh-ink` (`#0F171A`) text + `2px solid var(--vh-ink)` border (or hard-offset `3px 3px 0 var(--vh-ink)`). Hover: shift to `--vh-ink` fill + `--vh-amber` text.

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

### Code Editor & 64×64 Pixel Canvas Framing (MixiBlox Workspace)
- **Obsidian Instrument Frame:** Wrap the 64×64 `<canvas>` and Lua CodeMirror editor inside crisp `--vh-ink-surface` (`#0F171A`) containers with `2px solid var(--vh-border-strong)` outer edges so the Sweetie 16 pixel art pops with zero visual interference.
- **Pixel-Perfect Canvas:** Always apply `image-rendering: pixelated;` on the 64×64 `<canvas>`, framed by subtle corner L-brackets and a `JetBrains Mono` HUD bar showing `RES 64×64`, `t = 0.00s`, `24 FPS`, and match percentage in `--vh-teal-bright` / `--vh-amber`.
- **Editor Chrome:** Top HUD tab bar in `--vh-ink-surface` (`Oxanium 600` labels, `LUA 5.4 // main(x, y, t)`), live byte-count readout in `JetBrains Mono` (`tabular-nums`), and an explicit `--vh-amber` + `--vh-ink` **SUBMIT >>** trigger separated from secondary teal/outline controls by clean spacing.

---

## 7. Anti-Patterns (Strictly Forbidden)

- **No Generic Rounded SaaS Cards:** Never use `rounded-lg`, `rounded-xl`, or `rounded-2xl` on cards, buttons, inputs, or modals. Keep radii at `0px` (or chamfer via `clip-path`). Only small circular HUD counters/avatars use `rounded-full`.
- **No Soft Drop Shadows or Glows:** Never use `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`, or neon `box-shadow` glows.
- **No Glassmorphism or Neumorphism:** Never use `backdrop-blur`, frosted translucent panels, or soft embossed surfaces.
- **No Muddy Gradients:** Never use multi-stop gradients, background mesh gradients, or Teal-to-Amber gradients.
- **No Unbuffered Teal + Amber Collision:** Never place solid Teal and solid Amber directly adjacent without a white (`#FFFFFF`) or obsidian (`#0F171A`) separator.
- **No White Text on Amber:** Never place `#FFFFFF` text or icons on `--vh-amber` (`#F7A600`).
- **No Low-Contrast Gray-on-Gray or Warm Beige Grays:** Stick strictly to `--vh-ink*` and cool `--vh-surface*` tokens.
- **No Grunge, Noise, or Distressed Overlays:** Keep all edges vector-clean and mathematically sharp.

---

## 8. Agent Implementation Checklist

Before finishing any UI change in `apps/web/`, verify every item:

- [ ] **Tokens Only:** All colors reference `--vh-*` tokens from [THEME.md](./THEME.md) (no hardcoded ad-hoc grays, browns, or shadows).
- [ ] **Clean Contrast:** Amber fills (`--vh-amber`) use `--vh-ink` text only; light-surface amber text uses `--vh-amber-deep`; dark surfaces use `--vh-ink-inverse`, `--vh-teal-bright`, or `--vh-amber`.
- [ ] **No Mud:** Zero Teal–Amber gradients, zero direct Teal/Amber touching edges, zero blurred shadows, zero `backdrop-blur`.
- [ ] **Vector Geometry:** `0px` border-radius on containers/buttons/inputs (chamfers via `clip-path` with nested wrapper or SVG if bordered); crisp `1px`/`2px` borders.
- [ ] **Typography Match:** `Barlow Condensed` for display/ranks, `Oxanium` for HUD/badges, `Space Grotesk` for UI/body, `JetBrains Mono` (`tabular-nums`) for code/metrics, `Playfair Display` rare & editorial only.
- [ ] **Negative Space & Ergonomics:** Generous `--vh-canvas` breathing room, orthogonal grid for readable content, `≥ 40px` touch targets, crisp `:focus-visible` outlines, snappy `80–150ms` transitions.
- [ ] **Canvas Fidelity:** 64×64 shader `<canvas>` uses `image-rendering: pixelated` inside a clean `--vh-ink-surface` instrument frame.

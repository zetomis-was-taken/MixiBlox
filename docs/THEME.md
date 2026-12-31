# MixiBlox — Web Theme

Typography and visual tokens for `apps/web`.

---

## Typography

Fonts are bundled via `@fontsource/*` in `apps/web/src/main.tsx`.

| Font | Weights | Role |
| :--- | :--- | :--- |
| **Space Grotesk** | `500`, `700` | Primary UI — body copy, navigation, buttons, form controls, card headings. |
| **Barlow Condensed** | `700`, `800` | Display — hero titles, major section headers, large numeric stats & ranks. |
| **Oxanium** | `600`, `700` | Brand & HUD — logo/wordmark, badges, status pills, technical labels. |
| **Playfair Display** | `500`, `500 italic`, `600`, `700` | Editorial accent — featured callouts, flavor text, artistic subtitles. |
| **JetBrains Mono** | `400`, `500`, `700` | Code & data — Lua editor (CodeMirror), inline code, coordinates/metrics, tabular numbers. |
| **Silkscreen** | `400`, `700` | Pixel accent — special CTA buttons, signage/placards, pixel index tags. |

> **Landing-page-only font tokens:** `apps/web/src/index.css` also defines `--font-jp-heavy`, `--font-jp-pixel`, `--font-syne`, `--font-unbounded`, `--font-sc`, `--font-kr`, `--font-arabic`, `--font-thai`, and `--font-devanagari`, which are lazy-loaded exclusively for the landing page.

---

## Colors

MixiBlox uses a **Vectorheart** flat, high-contrast **Teal + Amber** palette built on a crisp light canvas (`#FFFFFF`) with cool slate-tinted neutrals and deep obsidian ink (`#0F171A`). For full layout, geometry, and component rules, see [VECTORHEART_DESIGN.md](./VECTORHEART_DESIGN.md).

### Color Tokens

| Category | Token | Hex | Role |
| :--- | :--- | :--- | :--- |
| **Canvas & Surfaces** | `--vh-canvas` | `#FFFFFF` | Primary light canvas (maximum airiness & negative space). |
| | `--vh-surface` | `#F5F8F9` | Elevated or recessed cool neutral panel (`H:195°`, zero warm/dingy gray). |
| | `--vh-surface-alt` | `#EAF0F2` | Secondary cool geometric block / subtle graphic fill. |
| | `--vh-ink-surface` | `#0F171A` | High-contrast obsidian dark band, HUD header strip, Lua editor/canvas frame. |
| **Ink / Text** | `--vh-ink` | `#0F171A` | Primary text, display headlines, bold Vectorheart geometry. |
| | `--vh-ink-secondary` | `#3A4B52` | Secondary body copy, descriptions. |
| | `--vh-ink-muted` | `#576B73` | Technical metadata, coordinates, axis/HUD micro-labels. |
| | `--vh-ink-inverse` | `#FFFFFF` | Text & icons on `--vh-ink-surface`, `--vh-teal`, and `--vh-teal-deep`. |
| **Borders** | `--vh-border` | `#CBD6DB` | Crisp `1px` structural hairline & grid dividers. |
| | `--vh-border-strong` | `#0F171A` | `2px` Vectorheart framing border, active cuts, hard offset edges. |
| **Primary Teal** | `--vh-teal` | `#007E85` | Primary brand accent, primary CTA fill, active links (`H:183°`, pure cyan-teal). |
| | `--vh-teal-deep` | `#005F66` | Teal hover/pressed state, high-contrast teal text on tints. |
| | `--vh-teal-bright` | `#14C8CC` | Luminous cyan-teal accent **exclusively** on `--vh-ink-surface` (`#0F171A`). |
| | `--vh-teal-tint` | `#E6F8F8` | Clean icy teal tint for active chips, selected rows, callout fills. |
| **Secondary Amber** | `--vh-amber` | `#F7A600` | Punchy golden-amber accent fill, highlight badges, dark-HUD highlight (`H:40°`). |
| | `--vh-amber-deep` | `#AE5200` | Burnished tangerine-amber (`H:28°`) for readable amber text on light surfaces & hover borders. |
| | `--vh-amber-tint` | `#FFF7E3` | Clean warm cream-gold tint for warning/featured callout fills. |
| **Semantic Status** | `--vh-success` | `#0A7D4D` | Crisp emerald-jade (`H:155°`, distinct from Teal) for pass/valid states. |
| | `--vh-success-tint` | `#E9F9F1` | Clean emerald tint surface. |
| | `--vh-warning` | `#F7A600` | Aliases `--vh-amber` (fill + `--vh-ink` text) or `--vh-amber-deep` on `--vh-amber-tint`. |
| | `--vh-danger` | `#CC1F31` | Crisp signal crimson (`H:354°`) for errors/fail states. |
| | `--vh-danger-tint` | `#FEF0F1` | Clean crimson tint surface. |

### CSS Custom Properties

```css
:root,
[data-theme="light"] {
  /* Canvas & Surfaces */
  --vh-canvas: #ffffff;
  --vh-surface: #f5f8f9;
  --vh-surface-alt: #eaf0f2;
  --vh-ink-surface: #0f171a;

  /* Ink / Text */
  --vh-ink: #0f171a;
  --vh-ink-secondary: #3a4b52;
  --vh-ink-muted: #576b73;
  --vh-ink-inverse: #ffffff;
  --vh-on-ink: #ffffff;
  --vh-on-amber: #0f171a;
  --vh-ink-surface-border: #3a4b52;

  /* Borders */
  --vh-border: #cbd6db;
  --vh-border-strong: #0f171a;

  /* Primary Teal */
  --vh-teal: #007e85;
  --vh-teal-deep: #005f66;
  --vh-teal-text: #005f66;
  --vh-teal-bright: #14c8cc;
  --vh-teal-tint: #e6f8f8;

  /* Secondary Amber */
  --vh-amber: #f7a600;
  --vh-amber-deep: #ae5200;
  --vh-amber-tint: #fff7e3;

  /* Semantic Status */
  --vh-success: #0a7d4d;
  --vh-success-tint: #e9f9f1;
  --vh-warning: #f7a600;
  --vh-danger: #cc1f31;
  --vh-danger-tint: #fef0f1;

  --vh-hard-shadow: #0f171a;
}

:root[data-theme="dark"] {
  --vh-canvas: #0d1316;
  --vh-surface: #141d21;
  --vh-surface-alt: #1c282e;
  --vh-ink-surface: #080c0e;
  --vh-ink: #eef4f6;
  --vh-ink-secondary: #b6c7ce;
  --vh-ink-muted: #8ba0a8;
  --vh-ink-inverse: #ffffff;
  --vh-on-ink: #0d1316;
  --vh-on-amber: #0f171a;
  --vh-ink-surface-border: #2a3b42;
  --vh-border: #2a3b42;
  --vh-border-strong: #c5d4da;
  --vh-teal: #007e85;
  --vh-teal-deep: #005f66;
  --vh-teal-text: #14c8cc;
  --vh-teal-bright: #14c8cc;
  --vh-teal-tint: #0d2a2e;
  --vh-amber: #f7a600;
  --vh-amber-deep: #f7b733;
  --vh-amber-tint: #2b2009;
  --vh-success: #2bb673;
  --vh-success-tint: #0e261c;
  --vh-warning: #f7a600;
  --vh-danger: #f05c6c;
  --vh-danger-tint: #2e1216;
  --vh-hard-shadow: #000000;
}
```

### Pairing Rules & WCAG 2.1 Contrast

| Surface | Allowed Foreground(s) | Contrast | WCAG | Forbidden |
| :--- | :--- | :--- | :--- | :--- |
| `--vh-canvas` (`#FFFFFF`) | `--vh-ink` (`#0F171A`) / `--vh-ink-secondary` (`#3A4B52`) / `--vh-ink-muted` (`#576B73`) | `18.14:1` / `9.10:1` / `5.59:1` | AAA / AAA / AA | `--vh-amber` or `--vh-teal-bright` as text |
| `--vh-canvas` (`#FFFFFF`) | `--vh-teal` (`#007E85`) / `--vh-teal-deep` (`#005F66`) / `--vh-amber-deep` (`#AE5200`) | `4.86:1` / `7.42:1` / `5.24:1` | AA / AAA / AA | `--vh-amber` (`#F7A600`) as text |
| `--vh-surface` (`#F5F8F9`) | `--vh-ink` / `--vh-ink-secondary` / `--vh-ink-muted` | `17.00:1` / `8.53:1` / `5.24:1` | AAA / AAA / AA | `--vh-amber` or `--vh-teal-bright` as text |
| `--vh-surface` (`#F5F8F9`) | `--vh-teal` / `--vh-amber-deep` / `--vh-success` / `--vh-danger` | `4.55:1` / `4.91:1` / `4.85:1` / `5.17:1` | AA (all) | — |
| `--vh-surface-alt` (`#EAF0F2`) | `--vh-ink` (`#0F171A`) | `15.76:1` | AAA | Muted or pastel text |
| `--vh-teal` (`#007E85`) | `--vh-ink-inverse` (`#FFFFFF`) | `4.86:1` | AA | `--vh-amber` text on Teal |
| `--vh-teal-deep` (`#005F66`) | `--vh-ink-inverse` (`#FFFFFF`) | `7.42:1` | AAA | — |
| `--vh-teal-tint` (`#E6F8F8`) | `--vh-ink` (`#0F171A`) / `--vh-teal-deep` (`#005F66`) | `16.54:1` / `6.77:1` | AAA / AA | `--vh-ink-inverse` |
| `--vh-amber` (`#F7A600`) | `--vh-ink` (`#0F171A`) **ONLY** | `8.99:1` | AAA | `--vh-ink-inverse` (`#FFFFFF` = `2.02:1` FAIL) |
| `--vh-amber-tint` (`#FFF7E3`) | `--vh-ink` (`#0F171A`) / `--vh-amber-deep` (`#AE5200`) | `16.99:1` / `4.91:1` | AAA / AA | `--vh-amber` as text |
| `--vh-ink-surface` (`#0F171A`) | `--vh-ink-inverse` (`#FFFFFF`) / `--vh-teal-bright` (`#14C8CC`) / `--vh-amber` (`#F7A600`) | `18.14:1` / `8.78:1` / `8.99:1` | AAA (all) | `--vh-teal-deep` or `--vh-amber-deep` as text |
| `--vh-success` (`#0A7D4D`) / `--vh-success-tint` (`#E9F9F1`) | `#FFFFFF` on `--vh-success` / `--vh-success` on `--vh-success-tint` | `5.18:1` / `4.76:1` | AA / AA | — |
| `--vh-danger` (`#CC1F31`) / `--vh-danger-tint` (`#FEF0F1`) | `#FFFFFF` on `--vh-danger` / `--vh-danger` on `--vh-danger-tint` | `5.51:1` / `4.98:1` | AA / AA | — |

### Core Color Rules

- **Ratio (75 / 15 / 7 / 3):** ~75% light canvas & cool surfaces, ~15% obsidian ink & structure, ~7% Teal (actions, nav, active state), ~3% Amber (high-signal highlights, ranks, badges).
- **100% Flat Fills:** Never blend Teal and Amber in gradients (interpolating cyan-teal and amber creates murky olive-brown).
- **Buffer Edges:** Never place solid `--vh-teal` directly touching solid `--vh-amber`; always separate with `--vh-canvas` (`#FFFFFF`) or `--vh-ink` (`#0F171A`).
- **Dark Text on Amber:** Always pair `--vh-amber` (`#F7A600`) fills with `--vh-ink` (`#0F171A`) text — never white.

# MixiBlox — 16-Color Palette

MixiBlox uses the **Sweetie 16** palette (by GrafxKid), reordered for shader ergonomics:
- **`0` = Black, `1` = White** so `false`/`nil` and `true` produce maximum contrast out of the box.
- **Monotonic dark-to-light ramps** grouped by neutral, warm, green, and blue hues for easy gradient math.

---

## Palette Table

| Index | Name | Hex | RGB | Group |
| :---: | :--- | :--- | :--- | :--- |
| `0` | Black | `#1a1c2c` | `(26, 28, 44)` | Neutral (`false` / default) |
| `1` | White | `#f4f4f4` | `(244, 244, 244)` | Neutral (`true`) |
| `2` | Dark Gray | `#333c57` | `(51, 60, 87)` | Neutral (dark → light) |
| `3` | Gray | `#566c86` | `(86, 108, 134)` | Neutral |
| `4` | Light Gray | `#94b0c2` | `(148, 176, 194)` | Neutral |
| `5` | Purple | `#5d275d` | `(93, 39, 93)` | Warm (dark → light) |
| `6` | Red | `#b13e53` | `(177, 62, 83)` | Warm |
| `7` | Orange | `#ef7d57` | `(239, 125, 87)` | Warm |
| `8` | Yellow | `#ffcd75` | `(255, 205, 117)` | Warm |
| `9` | Dark Teal | `#257179` | `(37, 113, 121)` | Green (dark → light) |
| `10` | Green | `#38b764` | `(56, 183, 100)` | Green |
| `11` | Lime | `#a7f070` | `(167, 240, 112)` | Green |
| `12` | Dark Blue | `#29366f` | `(41, 54, 111)` | Blue (dark → light) |
| `13` | Blue | `#3b5dc9` | `(59, 93, 201)` | Blue |
| `14` | Sky Blue | `#41a6f6` | `(65, 166, 246)` | Blue |
| `15` | Cyan | `#73eff7` | `(115, 239, 247)` | Blue |

---

## Built-in Ramp Slices

Because each color family is contiguous and ordered dark → light, common gradients need no lookup tables:

- **Grayscale:** `0`, `2..4`, `1`
- **Fire / Warm:** `5..8` (Purple → Red → Orange → Yellow)
- **Foliage / Green:** `9..11` (Dark Teal → Green → Lime)
- **Water / Ice / Sky:** `12..15` (Dark Blue → Blue → Sky Blue → Cyan)

---

## Runtime Constant (TypeScript)

```ts
export const PALETTE_HEX = [
  "#1a1c2c", // 0: Black
  "#f4f4f4", // 1: White
  "#333c57", // 2: Dark Gray
  "#566c86", // 3: Gray
  "#94b0c2", // 4: Light Gray
  "#5d275d", // 5: Purple
  "#b13e53", // 6: Red
  "#ef7d57", // 7: Orange
  "#ffcd75", // 8: Yellow
  "#257179", // 9: Dark Teal
  "#38b764", // 10: Green
  "#a7f070", // 11: Lime
  "#29366f", // 12: Dark Blue
  "#3b5dc9", // 13: Blue
  "#41a6f6", // 14: Sky Blue
  "#73eff7", // 15: Cyan
] as const;
```

import type {
  FunWordSeed,
  FunWordTile,
  InspirationItem,
  LandingNavItem,
  WhatWordmarkLetter,
  WhyTileMotion,
  WipeDirection,
} from "../types/landing";

export const LANDING_NAV_ITEMS: readonly LandingNavItem[] = [
  {
    id: "what",
    label: "WHAT?",
    subheading: "it start's with a desire",
    subheadingFontClass: "font-editorial font-medium italic",
  },
  {
    id: "why",
    label: "WHY?",
    subheading: "なぜ？楽しい",
    subheadingFontClass: "font-jp-pixel",
  },
  {
    id: "inspiration",
    label: "inspiraTION",
    featured: true,
  },
];

export const WHAT_WORDMARK_LETTERS: readonly WhatWordmarkLetter[] = [
  { char: "M", className: "font-display font-extrabold" },
  { char: "i", className: "font-editorial font-medium italic text-[0.9em]" },
  { char: "X", className: "font-pixel font-bold text-[0.72em]" },
  { char: "I", className: "font-hud font-bold text-[0.88em]" },
  { char: "B", className: "font-editorial font-bold text-[0.88em]" },
  { char: "L", className: "font-mono font-bold text-[0.84em]" },
  { char: "ロ", className: "font-jp-pixel font-normal text-[0.86em]" },
  { char: "X", className: "font-display font-extrabold" },
];

export const WHAT_TAGLINE_LINES = [
  { verb: "imagine", rest: "what you" },
  { verb: "paint", rest: "what you" },
  { verb: "get", rest: "what you" },
] as const;

export const WHAT_PARAGRAPH_WORDS =
  "There is a canvas of 64 by 64 pixels. Paint for yourself, or paint with others. Either way, the choice is ultimately yours for what you want to paint.".split(
    " ",
  );

export const INSPIRATION_ITEMS: readonly InspirationItem[] = [
  {
    tag: "FANTASY CONSOLE",
    title: "PICO-8",
    summary:
      "Proved that strict, playful constraints—a tiny pixel screen, a fixed 16-color palette, and lightweight Lua scripting—unlock endless visual creativity.",
    accent: "amber",
  },
  {
    tag: "INTERACTIVE SHADERS",
    title: "SHADER ACADEMY",
    summary:
      "Turned fragment shader mathematics into bite-sized visual puzzles where thinking per-pixel with (x, y, t) builds real intuition frame by frame.",
    accent: "teal",
  },
];

const FUN_WORD_SEEDS: readonly FunWordSeed[] = [
  { text: "FUN", lang: "en", fontClass: "font-display font-extrabold" },
  { text: "楽しい", lang: "ja", fontClass: "font-jp-heavy" },
  { text: "VUI VẺ", lang: "vi", fontClass: "font-unbounded font-bold" },
  { text: "好玩", lang: "zh", fontClass: "font-sc font-bold" },
  { text: "재미", lang: "ko", fontClass: "font-kr font-bold" },
  { text: "AMUSANT", lang: "fr", fontClass: "font-editorial font-bold italic" },
  { text: "DIVERTIDO", lang: "es", fontClass: "font-syne font-extrabold" },
  { text: "SPASS", lang: "de", fontClass: "font-hud font-bold" },
  { text: "ВЕСЕЛО", lang: "ru", fontClass: "font-unbounded font-bold" },
  { text: "ممتع", lang: "ar", fontClass: "font-arabic font-bold" },
  { text: "สนุก", lang: "th", fontClass: "font-thai font-bold" },
  { text: "मज़ा", lang: "hi", fontClass: "font-devanagari font-bold" },
  { text: "DIVERTENTE", lang: "it", fontClass: "font-display font-extrabold" },
  { text: "DIVERSÃO", lang: "pt", fontClass: "font-syne font-bold" },
  { text: "ΔΙΑΣΚΕΔΑΣΗ", lang: "el", fontClass: "font-mono font-bold" },
  { text: "ZABAWA", lang: "pl", fontClass: "font-pixel font-bold" },
  { text: "כיף", lang: "he", fontClass: "font-sans font-bold" },
  { text: "PLEZIER", lang: "nl", fontClass: "font-hud font-bold" },
  { text: "KUL", lang: "sv", fontClass: "font-display font-extrabold" },
  { text: "EĞLENCE", lang: "tr", fontClass: "font-unbounded font-bold" },
  { text: "SERU", lang: "id", fontClass: "font-pixel font-bold" },
  { text: "HAUSKAA", lang: "fi", fontClass: "font-syne font-extrabold" },
  { text: "ZÁBAVA", lang: "cs", fontClass: "font-editorial font-bold" },
  { text: "ВЕСЕЛОЩІ", lang: "uk", fontClass: "font-mono font-bold" },
  { text: "GØY", lang: "no", fontClass: "font-display font-extrabold" },
  { text: "SJOV", lang: "da", fontClass: "font-hud font-bold" },
  { text: "MASAYA", lang: "tl", fontClass: "font-syne font-bold" },
  { text: "سرگرمی", lang: "fa", fontClass: "font-arabic font-bold" },
  { text: "SZÓRAKOZÁS", lang: "hu", fontClass: "font-display font-bold" },
  { text: "DISTRACȚIE", lang: "ro", fontClass: "font-sans font-bold" },
  { text: "GAMAN", lang: "is", fontClass: "font-pixel font-bold" },
  { text: "SPRAOI", lang: "ga", fontClass: "font-editorial font-bold italic" },
  { text: "HWYL", lang: "cy", fontClass: "font-unbounded font-bold" },
  { text: "FURAHA", lang: "sw", fontClass: "font-hud font-bold" },
  { text: "LUDUS", lang: "la", fontClass: "font-editorial font-bold" },
  { text: "SERONOK", lang: "ms", fontClass: "font-syne font-bold" },
  { text: "DIVERSIÓ", lang: "ca", fontClass: "font-display font-extrabold" },
  { text: "ЗАБАВА", lang: "sr", fontClass: "font-unbounded font-bold" },
  { text: "AMUZO", lang: "eo", fontClass: "font-mono font-bold" },
  { text: "გართობა", lang: "ka", fontClass: "font-sans font-bold" },
  { text: "ԶՎԱՐՃԱՆՔ", lang: "hy", fontClass: "font-sans font-bold" },
  { text: "মজা", lang: "bn", fontClass: "font-sans font-bold" },
  { text: "மகிழ்ச்சி", lang: "ta", fontClass: "font-sans font-bold" },
  { text: "ХӨГЖИЛТЭЙ", lang: "mn", fontClass: "font-mono font-bold" },
  { text: "SRANDA", lang: "sk", fontClass: "font-hud font-bold" },
  { text: "ЗАБАВЛЕНИЕ", lang: "bg", fontClass: "font-editorial font-bold" },
  { text: "ZABAVA", lang: "hr", fontClass: "font-display font-extrabold" },
  { text: "ZABAVNO", lang: "sl", fontClass: "font-syne font-bold" },
  { text: "VESELJE", lang: "bs", fontClass: "font-unbounded font-bold" },
  { text: "ЗАБАВНО", lang: "mk", fontClass: "font-mono font-bold" },
  { text: "ARGËTIM", lang: "sq", fontClass: "font-hud font-bold" },
  { text: "SMAGU", lang: "lt", fontClass: "font-pixel font-bold" },
  { text: "JAUTRI", lang: "lv", fontClass: "font-display font-extrabold" },
  { text: "LÕBUS", lang: "et", fontClass: "font-syne font-extrabold" },
  { text: "ВЕСЯЛОСЦЬ", lang: "be", fontClass: "font-unbounded font-bold" },
  { text: "ƏYLƏNCƏ", lang: "az", fontClass: "font-sans font-bold" },
  { text: "ҚЫЗЫҚТЫ", lang: "kk", fontClass: "font-mono font-bold" },
  { text: "QIZIQARLI", lang: "uz", fontClass: "font-hud font-bold" },
  { text: "КЫЗЫКТУУ", lang: "ky", fontClass: "font-unbounded font-bold" },
  { text: "DIBERTIGARRIA", lang: "eu", fontClass: "font-display font-bold" },
  {
    text: "DIVERSIÓN",
    lang: "gl",
    fontClass: "font-editorial font-bold italic",
  },
  { text: "SPÒRS", lang: "gd", fontClass: "font-syne font-bold" },
  { text: "PJAĊIR", lang: "mt", fontClass: "font-hud font-bold" },
  { text: "SPAASS", lang: "lb", fontClass: "font-pixel font-bold" },
  { text: "WILLE", lang: "fy", fontClass: "font-display font-extrabold" },
  { text: "ÌGBÀDÙN", lang: "yo", fontClass: "font-sans font-bold" },
  { text: "UBUMNANDI", lang: "zu", fontClass: "font-syne font-extrabold" },
  { text: "PRET", lang: "af", fontClass: "font-pixel font-bold" },
  { text: "NISHAƊI", lang: "ha", fontClass: "font-hud font-bold" },
  { text: "MADADAALO", lang: "so", fontClass: "font-display font-bold" },
  { text: "ደስታ", lang: "am", fontClass: "font-sans font-bold" },
  { text: "MAHAFINARITRA", lang: "mg", fontClass: "font-mono font-bold" },
  { text: "NGĀHAU", lang: "mi", fontClass: "font-syne font-bold" },
  {
    text: "LEʻALEʻA",
    lang: "haw",
    fontClass: "font-editorial font-bold italic",
  },
  { text: "MALIE", lang: "sm", fontClass: "font-unbounded font-bold" },
  { text: "సరదా", lang: "te", fontClass: "font-sans font-bold" },
  { text: "मजा", lang: "mr", fontClass: "font-devanagari font-bold" },
  { text: "મજા", lang: "gu", fontClass: "font-sans font-bold" },
  { text: "ಮೋಜು", lang: "kn", fontClass: "font-sans font-bold" },
  { text: "രസം", lang: "ml", fontClass: "font-sans font-bold" },
  { text: "ਮਜ਼ਾ", lang: "pa", fontClass: "font-sans font-bold" },
  { text: "مزہ", lang: "ur", fontClass: "font-arabic font-bold" },
  { text: "रमाइलो", lang: "ne", fontClass: "font-devanagari font-bold" },
  { text: "විනෝදය", lang: "si", fontClass: "font-sans font-bold" },
  { text: "ມ່ວນ", lang: "lo", fontClass: "font-sans font-bold" },
  { text: "សប្បាយ", lang: "km", fontClass: "font-sans font-bold" },
  { text: "ပျော်စရာ", lang: "my", fontClass: "font-sans font-bold" },
  { text: "LINGAW", lang: "ceb", fontClass: "font-hud font-bold" },
  { text: "SENENG", lang: "jv", fontClass: "font-pixel font-bold" },
  { text: "BUNGAH", lang: "su", fontClass: "font-display font-extrabold" },
];

const FUN_SIZES = [
  "text-3xl sm:text-5xl px-4 py-3",
  "text-xl sm:text-2xl px-3 py-2",
  "text-4xl sm:text-6xl px-5 py-3.5",
  "text-2xl sm:text-3xl px-3.5 py-2.5",
  "text-lg sm:text-xl px-3 py-2",
  "text-3xl sm:text-4xl px-4 py-3",
] as const;

const FUN_TONES = [
  "bg-vh-surface-alt text-vh-ink",
  "bg-vh-ink-surface text-vh-ink-inverse",
  "bg-vh-teal text-vh-ink-inverse",
  "bg-vh-ink-surface text-vh-amber",
  "bg-vh-amber text-vh-on-amber",
  "bg-vh-surface-alt text-vh-ink",
  "bg-vh-ink-surface text-vh-teal-bright",
  "bg-vh-teal-deep text-vh-ink-inverse",
] as const;

export const FUN_WALL_TILES: readonly FunWordTile[] = FUN_WORD_SEEDS.map(
  (seed, index) => ({
    text: seed.text,
    lang: seed.lang,
    fontClass: seed.fontClass,
    sizeClass: FUN_SIZES[(index * 5 + 1) % FUN_SIZES.length],
    toneClass: FUN_TONES[(index * 3 + 2) % FUN_TONES.length],
  }),
);

export const LANDING_INTRO_HOLD_MS = 1500;
export const LANDING_INTRO_FADE_OUT_MS = 600;

export const WHAT_PALETTE_START_MS = 200;
const WHAT_PALETTE_STEP_MS = 35;
export const WHAT_WANT_START_MS = 860;
export const WHAT_TAGLINES_START_MS = 1140;
export const WHAT_TAGLINE_STEP_MS = 120;
export const WHAT_PARAGRAPH_START_MS = 1650;
export const WHAT_PARAGRAPH_WORD_STEP_MS = 35;
export const WHAT_WORDMARK_START_MS =
  WHAT_PARAGRAPH_START_MS +
  WHAT_PARAGRAPH_WORDS.length * WHAT_PARAGRAPH_WORD_STEP_MS +
  120;
export const WHAT_WORDMARK_DURATION_MS = 520;
export const WHAT_ANIMATION_TOTAL_MS =
  WHAT_WORDMARK_START_MS + WHAT_WORDMARK_DURATION_MS;

export function createWhatPaletteDelays(count: number): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order.map((rank) => WHAT_PALETTE_START_MS + 20 + rank * WHAT_PALETTE_STEP_MS);
}

export const WHY_INTRO_WORDS = ["LIFE", "SHOULD", "BE"] as const;
export const WHY_INTRO_INITIAL_DELAY_MS = 200;
export const WHY_INTRO_STEP_MS = 380;
export const WHY_TILES_START_MS =
  WHY_INTRO_INITIAL_DELAY_MS +
  (WHY_INTRO_WORDS.length - 1) * WHY_INTRO_STEP_MS +
  420;
export const WHY_TILES_SPREAD_MS = 1800;
export const WHY_TILE_WIPE_DURATION_MS = 320;

const WIPE_DIRECTIONS: readonly WipeDirection[] = ["ltr", "rtl", "ttb", "btt"];

export function createWhyTileMotions(count: number): WhyTileMotion[] {
  return Array.from({ length: count }, () => ({
    delayMs: Math.floor(Math.random() * WHY_TILES_SPREAD_MS),
    direction:
      WIPE_DIRECTIONS[Math.floor(Math.random() * WIPE_DIRECTIONS.length)],
  }));
}

import { COLORS, PALETTE_HEX } from "@mixiblox/lua-runtime";
import { basicSetup, EditorView } from "codemirror";
import {
  defaultHighlightStyle,
  HighlightStyle,
  StreamLanguage,
  syntaxHighlighting,
} from "@codemirror/language";
import { lua } from "@codemirror/legacy-modes/mode/lua";
import type { ThemeMode } from "../types/theme";

const LIGHT_COLOR_MAP: Record<string, string> = {
  "#404740": "#576b73",
  "#708": "#005f66",
  "#219": "#1e4fa3",
  "#164": "#0a7d4d",
  "#a11": "#ae5200",
  "#e40": "#b85a00",
  "#00f": "#006d77",
  "#30a": "#0f171a",
  "#085": "#0f171a",
  "#167": "#7b2d8e",
  "#256": "#1e4fa3",
  "#00c": "#006d77",
  "#940": "#6b7f87",
  "#f00": "#cc1f31",
};

const DARK_COLOR_MAP: Record<string, string> = {
  "#404740": PALETTE_HEX[COLORS.LIGHT_GRAY],
  "#708": "var(--vh-teal-bright)",
  "#219": PALETTE_HEX[COLORS.YELLOW],
  "#164": PALETTE_HEX[COLORS.LIME],
  "#a11": PALETTE_HEX[COLORS.ORANGE],
  "#e40": "var(--vh-amber)",
  "#00f": PALETTE_HEX[COLORS.CYAN],
  "#30a": PALETTE_HEX[COLORS.WHITE],
  "#085": PALETTE_HEX[COLORS.CYAN],
  "#167": PALETTE_HEX[COLORS.YELLOW],
  "#256": PALETTE_HEX[COLORS.SKY_BLUE],
  "#00c": PALETTE_HEX[COLORS.SKY_BLUE],
  "#940": "#7e96a1",
  "#f00": "#ff5c6c",
};

function buildHighlightStyle(colorMap: Record<string, string>) {
  return HighlightStyle.define(
    defaultHighlightStyle.specs.map((spec) =>
      spec.color && colorMap[spec.color]
        ? { ...spec, color: colorMap[spec.color] }
        : spec,
    ),
  );
}

const lightHighlightStyle = buildHighlightStyle(LIGHT_COLOR_MAP);
const darkHighlightStyle = buildHighlightStyle(DARK_COLOR_MAP);

const luaLanguage = StreamLanguage.define(lua);

interface LuaEditorExtensionOptions {
  readOnly: boolean;
  onChange?: (value: string) => void;
  onRunShortcut?: () => void;
}

interface LuaThemeExtensionOptions {
  height: string;
  theme: ThemeMode;
}

export function createLuaThemeExtensions({
  height,
  theme,
}: LuaThemeExtensionOptions) {
  const isDark = theme === "dark";

  const editorTheme = EditorView.theme(
    {
      "&": {
        backgroundColor: "var(--vh-canvas)",
        color: "var(--vh-ink)",
        fontFamily: "var(--font-mono)",
        fontSize: "13px",
        height,
      },
      ".cm-scroller": {
        fontFamily: "var(--font-mono)",
        lineHeight: "1.55",
        overflow: "auto",
      },
      ".cm-content": {
        caretColor: "var(--vh-teal-text)",
        padding: "10px 0",
      },
      ".cm-cursor, .cm-dropCursor": {
        borderLeftColor: "var(--vh-teal-text)",
        borderLeftWidth: "2px",
      },
      ".cm-gutters": {
        backgroundColor: "var(--vh-surface)",
        color: "var(--vh-ink-muted)",
        borderRight: "1px solid var(--vh-border)",
      },
      ".cm-activeLine": {
        backgroundColor: "var(--vh-surface)",
      },
      ".cm-activeLineGutter": {
        backgroundColor: "var(--vh-surface-alt)",
        color: "var(--vh-teal-text)",
      },
      "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
        {
          backgroundColor: "var(--vh-teal-tint)",
        },
      "&.cm-focused": {
        outline: "none",
      },
      ".cm-matchingBracket": {
        backgroundColor: "var(--vh-amber-tint)",
        color: "var(--vh-amber-deep)",
        outline: "none",
      },
      ".cm-panels": {
        backgroundColor: "var(--vh-surface)",
        color: "var(--vh-ink)",
        borderColor: "var(--vh-border)",
      },
    },
    { dark: isDark },
  );

  return [
    syntaxHighlighting(isDark ? darkHighlightStyle : lightHighlightStyle),
    editorTheme,
  ];
}

export function createLuaEditorExtensions({
  readOnly,
  onChange,
  onRunShortcut,
}: LuaEditorExtensionOptions) {
  return [
    basicSetup,
    luaLanguage,
    EditorView.editable.of(!readOnly),
    EditorView.contentAttributes.of({
      "aria-readonly": readOnly ? "true" : "false",
    }),
    EditorView.domEventHandlers({
      keydown(event) {
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
          if (onRunShortcut) {
            event.preventDefault();
            onRunShortcut();
            return true;
          }
        }
        return false;
      },
    }),
    EditorView.updateListener.of((update) => {
      if (update.docChanged && onChange) {
        onChange(update.state.doc.toString());
      }
    }),
  ];
}

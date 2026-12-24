import { COLORS, PALETTE_HEX } from "@mixiblox/lua-runtime";
import { basicSetup, EditorView } from "codemirror";
import {
  defaultHighlightStyle,
  HighlightStyle,
  StreamLanguage,
  syntaxHighlighting,
} from "@codemirror/language";
import { lua } from "@codemirror/legacy-modes/mode/lua";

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

const obsidianHighlightStyle = HighlightStyle.define(
  defaultHighlightStyle.specs.map((spec) =>
    spec.color && DARK_COLOR_MAP[spec.color]
      ? { ...spec, color: DARK_COLOR_MAP[spec.color] }
      : spec,
  ),
);

const luaLanguage = StreamLanguage.define(lua);

export interface LuaEditorExtensionOptions {
  readOnly: boolean;
  height: string;
  onChange?: (value: string) => void;
  onRunShortcut?: () => void;
}

export function createLuaEditorExtensions({
  readOnly,
  height,
  onChange,
  onRunShortcut,
}: LuaEditorExtensionOptions) {
  const obsidianTheme = EditorView.theme(
    {
      "&": {
        backgroundColor: "var(--vh-ink-surface)",
        color: "var(--vh-ink-inverse)",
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
        caretColor: "var(--vh-teal-bright)",
        padding: "10px 0",
      },
      ".cm-cursor, .cm-dropCursor": {
        borderLeftColor: "var(--vh-teal-bright)",
        borderLeftWidth: "2px",
      },
      ".cm-gutters": {
        backgroundColor: "var(--vh-ink-surface)",
        color: "var(--vh-ink-muted)",
        borderRight: "1px solid var(--vh-ink-surface-border)",
      },
      ".cm-activeLine": {
        backgroundColor: "rgba(255, 255, 255, 0.04)",
      },
      ".cm-activeLineGutter": {
        backgroundColor: "rgba(255, 255, 255, 0.06)",
        color: "var(--vh-teal-bright)",
      },
      "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
        {
          backgroundColor: "rgba(20, 200, 204, 0.25)",
        },
      "&.cm-focused": {
        outline: "none",
      },
      ".cm-matchingBracket": {
        backgroundColor: "rgba(247, 166, 0, 0.25)",
        color: "var(--vh-amber)",
        outline: "none",
      },
      ".cm-panels": {
        backgroundColor: "var(--vh-ink-surface)",
        color: "var(--vh-ink-inverse)",
        borderColor: "var(--vh-ink-surface-border)",
      },
    },
    { dark: true },
  );

  return [
    basicSetup,
    luaLanguage,
    syntaxHighlighting(obsidianHighlightStyle),
    obsidianTheme,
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

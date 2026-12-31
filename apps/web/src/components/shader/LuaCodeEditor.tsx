import { useEffect, useRef } from "react";
import { Compartment } from "@codemirror/state";
import { EditorView } from "codemirror";
import { MAX_SOURCE_SIZE_BYTES } from "@mixiblox/lua-runtime";
import { useTheme } from "../../hooks/useTheme";
import { cn } from "../../lib/cn";
import {
  createLuaEditorExtensions,
  createLuaThemeExtensions,
} from "../../lib/luaEditorExtensions";
import { countUtf8Bytes } from "../../lib/luaWorkerProtocol";
import type { LuaCodeEditorProps } from "../../types/shader";
import { Badge } from "../ui";

export function LuaCodeEditor({
  value,
  onChange,
  readOnly = false,
  onInsertReady,
  className,
  height = "420px",
  label = "Lua",
  hideHeader = false,
  onRunShortcut,
}: LuaCodeEditorProps) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeCompartmentRef = useRef(new Compartment());
  const valueRef = useRef(value);
  const heightRef = useRef(height);
  const themeRef = useRef(theme);
  const onChangeRef = useRef(onChange);
  const onRunShortcutRef = useRef(onRunShortcut);
  const onInsertReadyRef = useRef(onInsertReady);

  useEffect(() => {
    valueRef.current = value;
    heightRef.current = height;
    themeRef.current = theme;
    onChangeRef.current = onChange;
    onRunShortcutRef.current = onRunShortcut;
    onInsertReadyRef.current = onInsertReady;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const view = new EditorView({
      doc: valueRef.current,
      extensions: [
        ...createLuaEditorExtensions({
          readOnly,
          onChange: (next) => {
            onChangeRef.current?.(next);
          },
          onRunShortcut: () => {
            onRunShortcutRef.current?.();
          },
        }),
        themeCompartmentRef.current.of(
          createLuaThemeExtensions({
            height: heightRef.current,
            theme: themeRef.current,
          }),
        ),
      ],
      parent: container,
    });

    viewRef.current = view;

    onInsertReadyRef.current?.((text: string) => {
      const current = viewRef.current;
      if (!current || readOnly) return;
      const { from, to } = current.state.selection.main;
      current.dispatch({
        changes: { from, to, insert: text },
        selection: { anchor: from + text.length },
      });
      current.focus();
    });

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [readOnly]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartmentRef.current.reconfigure(
        createLuaThemeExtensions({ height, theme }),
      ),
    });
  }, [height, theme]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const current = view.state.doc.toString();
    if (current === value) return;
    view.dispatch({
      changes: { from: 0, to: current.length, insert: value },
    });
  }, [value]);

  const byteCount = countUtf8Bytes(value);
  const isOverLimit = byteCount > MAX_SOURCE_SIZE_BYTES;

  return (
    <div
      className={cn(
        "flex flex-col rounded-none border border-vh-border bg-vh-canvas",
        className,
      )}
    >
      {!hideHeader && (
        <div className="flex items-center justify-between gap-2 border-b border-vh-border bg-vh-surface px-3 py-2">
          <div className="flex items-center gap-3">
            <span className="font-hud text-xs font-bold uppercase tracking-[0.08em] text-vh-ink-secondary">
              {label}
            </span>
            {readOnly && <Badge variant="neutral">Read only</Badge>}
          </div>
          <span
            className={cn(
              "font-mono text-[11px] tabular-nums",
              isOverLimit ? "text-vh-danger font-bold" : "text-vh-ink-muted",
            )}
          >
            {byteCount} / {MAX_SOURCE_SIZE_BYTES} B
          </span>
        </div>
      )}
      <div ref={containerRef} className="w-full overflow-hidden" />
    </div>
  );
}

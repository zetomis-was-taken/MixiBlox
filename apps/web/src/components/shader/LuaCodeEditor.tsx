import { useEffect, useRef } from "react";
import { EditorView } from "codemirror";
import { MAX_SOURCE_SIZE_BYTES } from "@mixiblox/lua-runtime";
import { cn } from "../../lib/cn";
import { createLuaEditorExtensions } from "../../lib/luaEditorExtensions";
import { countUtf8Bytes } from "../../lib/luaWorkerProtocol";
import type { LuaCodeEditorProps } from "../../types/shader";

export function LuaCodeEditor({
  value,
  onChange,
  readOnly = false,
  onInsertReady,
  className,
  height = "420px",
  label = "LUA 5.4",
  onRunShortcut,
}: LuaCodeEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const onRunShortcutRef = useRef(onRunShortcut);
  const onInsertReadyRef = useRef(onInsertReady);

  useEffect(() => {
    valueRef.current = value;
    onChangeRef.current = onChange;
    onRunShortcutRef.current = onRunShortcut;
    onInsertReadyRef.current = onInsertReady;
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const view = new EditorView({
      doc: valueRef.current,
      extensions: createLuaEditorExtensions({
        readOnly,
        height,
        onChange: (next) => {
          onChangeRef.current?.(next);
        },
        onRunShortcut: () => {
          onRunShortcutRef.current?.();
        },
      }),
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
  }, [readOnly, height]);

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
        "flex flex-col rounded-none border-2 border-vh-border-strong bg-vh-ink-surface",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-vh-ink-surface-border px-3 py-1.5">
        <div className="flex items-center gap-2">
          <span className="font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-vh-teal-bright">
            {label}
          </span>
          {readOnly && (
            <span className="font-hud text-[10px] font-bold uppercase tracking-[0.1em] text-vh-amber">
              READ ONLY
            </span>
          )}
        </div>
        <span
          className={cn(
            "font-mono text-[11px] tabular-nums",
            isOverLimit ? "text-vh-amber font-bold" : "text-vh-ink-muted",
          )}
        >
          {byteCount} / {MAX_SOURCE_SIZE_BYTES} B
        </span>
      </div>
      <div ref={containerRef} className="w-full overflow-hidden" />
    </div>
  );
}

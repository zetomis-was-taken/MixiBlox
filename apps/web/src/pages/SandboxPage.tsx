import { MAX_SOURCE_SIZE_BYTES } from "@mixiblox/shared";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router";
import { AuthAlert } from "../components/auth/AuthAlert";
import {
  LuaCodeEditor,
  PlaybackControls,
  PrintConsole,
  ShaderCanvas,
  ShaderReferenceBar,
} from "../components/shader";
import { Badge, Button, Heading } from "../components/ui";
import { useLuaRunner } from "../hooks/useLuaRunner";
import {
  RUNNER_STATUS_BADGE,
  SANDBOX_TEMPLATES,
  STARTER_LUA_CODE,
  countUtf8Bytes,
  parseSandboxRouteState,
  toShaderFilename,
} from "../lib/luaWorkerProtocol";
import { exportFramePng } from "../lib/shaderPreview";

export function SandboxPage() {
  const location = useLocation();
  const { incomingCode, incomingTitle } = parseSandboxRouteState(
    location.state,
  );

  const initialCode = incomingCode ?? STARTER_LUA_CODE;
  const title = incomingTitle ?? "Lua Sandbox";

  const [code, setCode] = useState(initialCode);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(
    incomingCode ? null : (SANDBOX_TEMPLATES[0]?.id ?? null),
  );
  const [copied, setCopied] = useState(false);

  const insertRef = useRef<((text: string) => void) | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const {
    state,
    load,
    togglePlay,
    resetTime,
    setTime,
    clearPrints,
  } = useLuaRunner({
    initialCode,
    initialPlaying: true,
    autoLoad: true,
  });

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleRun = useCallback(() => {
    load(code);
  }, [code, load]);

  const handleSelectTemplate = useCallback(
    (templateId: string) => {
      const template = SANDBOX_TEMPLATES.find((t) => t.id === templateId);
      if (!template) return;
      setSelectedTemplateId(template.id);
      setCode(template.code);
      load(template.code);
    },
    [load],
  );

  const handleReset = useCallback(() => {
    const activeTemplate = selectedTemplateId
      ? SANDBOX_TEMPLATES.find((t) => t.id === selectedTemplateId)
      : null;
    const nextCode = activeTemplate ? activeTemplate.code : initialCode;
    setCode(nextCode);
    load(nextCode);
  }, [initialCode, load, selectedTemplateId]);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 1500);
    } catch {
      setCopied(false);
    }
  }, [code]);

  const handleInsertReady = useCallback((insert: (text: string) => void) => {
    insertRef.current = insert;
  }, []);

  const handleInsert = useCallback((text: string) => {
    insertRef.current?.(text);
  }, []);

  const handleExportPng = useCallback(() => {
    if (!state.frame) return;
    exportFramePng(state.frame, toShaderFilename(title));
  }, [state.frame, title]);

  const byteCount = useMemo(() => countUtf8Bytes(code), [code]);
  const tooLarge = byteCount > MAX_SOURCE_SIZE_BYTES;
  const statusVariant = RUNNER_STATUS_BADGE[state.status];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-4 border-b-2 border-vh-border-strong pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <Heading as="h1" variant="section" className="truncate">
              {title}
            </Heading>
            <Badge variant={statusVariant}>{state.status}</Badge>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              disabled={tooLarge}
              onClick={handleRun}
            >
              Run
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void handleCopy()}
            >
              {copied ? "Copied" : "Copy Lua"}
            </Button>
            <Button variant="secondary" size="sm" onClick={handleReset}>
              Reset
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.08em] text-vh-ink-muted mr-1">
            Templates
          </span>
          {SANDBOX_TEMPLATES.map((tpl) => (
            <Button
              key={tpl.id}
              variant={selectedTemplateId === tpl.id ? "primary" : "secondary"}
              size="sm"
              onClick={() => handleSelectTemplate(tpl.id)}
              title={tpl.description}
            >
              {tpl.label}
            </Button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 flex flex-col gap-4 min-w-0">
          <LuaCodeEditor
            value={code}
            onChange={setCode}
            onInsertReady={handleInsertReady}
            onRunShortcut={handleRun}
            label="main.lua"
            height="440px"
          />
          <ShaderReferenceBar onInsert={handleInsert} />
        </div>

        <div className="lg:col-span-5 flex flex-col gap-4 min-w-0">
          <div className="flex flex-col border border-vh-border bg-vh-canvas">
            <div className="flex items-center justify-between gap-2 border-b border-vh-border bg-vh-surface px-3 py-2">
              <span className="font-hud text-xs font-bold uppercase tracking-[0.08em] text-vh-ink-secondary">
                Output
              </span>
              <div className="flex items-center gap-3">
                <span
                  className={
                    tooLarge
                      ? "font-mono text-[11px] font-bold tabular-nums text-vh-danger"
                      : "font-mono text-[11px] tabular-nums text-vh-ink-muted"
                  }
                >
                  {byteCount} / {MAX_SOURCE_SIZE_BYTES} B
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!state.frame}
                  onClick={handleExportPng}
                  className="min-h-8 px-2 text-[11px]"
                >
                  PNG
                </Button>
              </div>
            </div>

            <div className="p-3 bg-vh-canvas">
              <ShaderCanvas
                frame={state.frame}
                bare
                emptyLabel={state.status === "loading" ? "Loading..." : "No frame"}
                className="border border-vh-border"
              />
            </div>

            <PlaybackControls
              embedded
              isPlaying={state.isPlaying}
              t={state.t}
              fps={state.fps}
              lastFrameMs={state.lastFrameMs}
              isAnimated
              onTogglePlay={togglePlay}
              onReset={resetTime}
              onSeek={setTime}
            />
          </div>

          {tooLarge && (
            <AuthAlert
              tone="danger"
              message={`Source exceeds maximum size of ${MAX_SOURCE_SIZE_BYTES} bytes.`}
            />
          )}

          {state.error && (
            <AuthAlert
              tone="danger"
              message={`[${state.error.code}] ${state.error.message}`}
            />
          )}

          <PrintConsole
            prints={state.prints}
            onClear={clearPrints}
            emptyMessage="No print output."
          />
        </div>
      </div>
    </div>
  );
}

import { MAX_SOURCE_SIZE_BYTES } from "@mixiblox/shared";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { AuthAlert } from "../components/auth/AuthAlert";
import {
  LuaCodeEditor,
  PlaybackControls,
  ShaderCanvas,
  ShaderReferenceBar,
} from "../components/shader";
import { Badge, Button, Heading, Panel } from "../components/ui";
import { useLuaRunner } from "../hooks/useLuaRunner";
import {
  SANDBOX_TEMPLATES,
  STARTER_LUA_CODE,
  countUtf8Bytes,
  isSourceTooLarge,
} from "../lib/luaWorkerProtocol";

export function SandboxPage() {
  const location = useLocation();
  const routeState =
    typeof location.state === "object" && location.state !== null
      ? (location.state as Record<string, unknown>)
      : null;

  const incomingCode =
    typeof routeState?.luaCode === "string" && routeState.luaCode.length > 0
      ? routeState.luaCode
      : null;
  const incomingTitle =
    typeof routeState?.title === "string" && routeState.title.trim().length > 0
      ? routeState.title.trim()
      : null;

  const initialCode = incomingCode ?? STARTER_LUA_CODE;
  const title = incomingTitle ?? "LUA SANDBOX";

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

  const byteCount = countUtf8Bytes(code);
  const tooLarge = isSourceTooLarge(code);
  const statusVariant =
    state.status === "error"
      ? "danger"
      : state.status === "ready"
        ? "success"
        : state.status === "loading"
          ? "amber-tint"
          : "neutral";

  return (
    <div className="w-full max-w-7xl px-5 py-6 sm:px-10 sm:py-8 flex flex-col gap-6">
      <div className="flex flex-col gap-4 border-b-2 border-vh-border-strong pb-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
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
          <span className="font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted mr-1">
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="flex flex-col gap-4 min-w-0">
          <LuaCodeEditor
            value={code}
            onChange={setCode}
            onInsertReady={handleInsertReady}
            onRunShortcut={handleRun}
            label="main.lua"
            height="420px"
          />
          <ShaderReferenceBar onInsert={handleInsert} />
        </div>

        <div className="flex flex-col gap-4 min-w-0">
          <Panel
            code="PREVIEW // 64x64"
            headerRight={
              <span
                className={
                  tooLarge
                    ? "font-mono text-[11px] font-bold tabular-nums text-vh-danger"
                    : "font-mono text-[11px] tabular-nums text-vh-ink-muted"
                }
              >
                {byteCount} / {MAX_SOURCE_SIZE_BYTES} B
              </span>
            }
            bodyClassName="p-4 flex flex-col items-center gap-4"
          >
            <ShaderCanvas
              frame={state.frame}
              label="OUTPUT"
              scale={5}
              showDownload
              downloadFilename={`${title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "shader"}.png`}
              emptyLabel={state.status === "loading" ? "LOADING..." : "NO FRAME"}
            />

            <PlaybackControls
              isPlaying={state.isPlaying}
              t={state.t}
              fps={state.fps}
              lastFrameMs={state.lastFrameMs}
              isAnimated
              onTogglePlay={togglePlay}
              onReset={resetTime}
              onSeek={setTime}
              className="w-full"
            />
          </Panel>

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

          <Panel
            code="CONSOLE // PRINT"
            headerRight={
              <Button
                variant="ghost"
                size="sm"
                disabled={state.prints.length === 0}
                onClick={clearPrints}
                className="min-h-6 px-2 text-[10px]"
              >
                Clear
              </Button>
            }
            bodyClassName="p-3 bg-vh-ink-surface text-vh-ink-inverse font-mono text-xs max-h-48 overflow-y-auto"
          >
            {state.prints.length === 0 ? (
              <p className="text-vh-ink-muted">No print output.</p>
            ) : (
              <ul className="flex flex-col gap-1">
                {state.prints.map((entry) => (
                  <li key={entry.id} className="whitespace-pre-wrap break-words">
                    {entry.message}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}

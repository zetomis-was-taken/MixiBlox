import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  Play,
  RotateCcw,
} from "lucide-react";
import { useClipboard } from "../../hooks/useClipboard";
import { useLuaRunner } from "../../hooks/useLuaRunner";
import { buttonClassName } from "../../lib/buttonStyles";
import { cn } from "../../lib/cn";
import {
  LuaCodeEditor,
  PlaybackControls,
  PrintConsole,
  ShaderCanvas,
} from "../shader";
import { Badge, Button } from "../ui";

interface DocsShaderDemoProps {
  title: string;
  description?: string;
  code: string;
  autoLoad?: boolean;
  defaultPlaying?: boolean;
  staticOnly?: boolean;
  showConsole?: boolean;
  sandboxTitle?: string;
  className?: string;
}

interface DemoHeaderProps {
  title: string;
  description?: string;
  draftCode: string;
  sandboxTitle?: string;
  isLive: boolean;
  isLoading: boolean;
  copied: boolean;
  copyError: boolean;
  onRun: () => void;
  onReset: () => void;
  onCopy: () => void;
}

interface ActiveShaderDemoProps {
  title: string;
  description?: string;
  initialCode: string;
  draftCode: string;
  onDraftChange: (value: string) => void;
  defaultPlaying: boolean;
  staticOnly: boolean;
  showConsole: boolean;
  sandboxTitle?: string;
  editorHeight: number;
  copied: boolean;
  copyError: boolean;
  onReset: () => void;
  onCopy: () => void;
}

const PREVIEW_GRID_STYLE = {
  backgroundImage:
    "linear-gradient(to right, var(--vh-border) 1px, transparent 1px), linear-gradient(to bottom, var(--vh-border) 1px, transparent 1px)",
  backgroundSize: "16px 16px",
};

function DemoHeader({
  title,
  description,
  draftCode,
  sandboxTitle,
  isLive,
  isLoading,
  copied,
  copyError,
  onRun,
  onReset,
  onCopy,
}: DemoHeaderProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-vh-border bg-vh-surface px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="font-sans text-sm font-bold text-vh-ink">{title}</h3>
          <Badge variant={isLive ? "teal" : "neutral"}>
            {isLive ? "Live" : "Idle"}
          </Badge>
        </div>
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-vh-ink-secondary">
            {description}
          </p>
        )}
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-1.5">
        <Button
          size="sm"
          variant="primary"
          disabled={isLoading}
          onClick={onRun}
          className="min-h-9 px-2.5 text-[10px]"
        >
          <Play className="h-3 w-3" aria-hidden="true" />
          {isLoading ? "Loading" : "Run"}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={onReset}
          className="min-h-9 px-2.5 text-[10px]"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Reset
        </Button>
        <Button
          size="sm"
          variant="ghost"
          onClick={onCopy}
          aria-label="Copy shader code"
          className="min-h-9 px-2.5 text-[10px]"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3 text-vh-success" aria-hidden="true" />
              <span className="text-vh-success">Copied</span>
            </>
          ) : copyError ? (
            <>
              <AlertCircle className="h-3 w-3 text-vh-danger" aria-hidden="true" />
              <span className="text-vh-danger">Failed</span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" aria-hidden="true" />
              Copy
            </>
          )}
        </Button>
        <Link
          to="/sandbox"
          state={{ luaCode: draftCode, title: sandboxTitle ?? title }}
          className={buttonClassName({
            variant: "secondary",
            size: "sm",
            className: "min-h-9 px-2.5 text-[10px]",
          })}
        >
          <ExternalLink className="h-3 w-3" aria-hidden="true" />
          Sandbox
        </Link>
      </div>
    </div>
  );
}

function ActiveShaderDemo({
  title,
  description,
  initialCode,
  draftCode,
  onDraftChange,
  defaultPlaying,
  staticOnly,
  showConsole,
  sandboxTitle,
  editorHeight,
  copied,
  copyError,
  onReset,
  onCopy,
}: ActiveShaderDemoProps) {
  const { state, load, togglePlay, resetTime, setTime, clearPrints } =
    useLuaRunner({
      initialCode: draftCode,
      initialPlaying: defaultPlaying,
      autoLoad: true,
      staticOnly,
    });

  const handleRun = () => {
    load(draftCode);
  };

  const handleReset = () => {
    onReset();
    load(initialCode);
    if (!staticOnly) {
      resetTime();
    }
  };

  return (
    <>
      <DemoHeader
        title={title}
        description={description}
        draftCode={draftCode}
        sandboxTitle={sandboxTitle}
        isLive
        isLoading={state.status === "loading"}
        copied={copied}
        copyError={copyError}
        onRun={handleRun}
        onReset={handleReset}
        onCopy={onCopy}
      />

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_272px]">
        <LuaCodeEditor
          value={draftCode}
          onChange={onDraftChange}
          onRunShortcut={handleRun}
          label="Lua 5.4"
          height={`${editorHeight}px`}
          className="border-0 lg:border-r lg:border-vh-border"
        />

        <div className="flex flex-col justify-between border-t border-vh-border bg-vh-canvas lg:border-t-0">
          <div className="p-2">
            <ShaderCanvas
              frame={state.frame}
              mode="interactable"
              showRulers
              emptyLabel={state.status === "loading" ? "Compiling" : "No frame"}
              className="border-0"
            />
          </div>

          {staticOnly ? (
            <div className="flex items-center justify-between gap-2 border-t border-vh-border bg-vh-surface px-3 py-2 font-mono text-[11px] tabular-nums text-vh-ink-muted">
              <span className="text-vh-ink-secondary">STATIC · t=0.00</span>
              <span>
                {state.lastFrameMs === null
                  ? "— ms"
                  : `${state.lastFrameMs.toFixed(1)} ms`}
              </span>
            </div>
          ) : (
            <PlaybackControls
              isPlaying={state.isPlaying}
              t={state.t}
              fps={state.fps}
              lastFrameMs={state.lastFrameMs}
              isAnimated
              embedded
              onTogglePlay={togglePlay}
              onReset={resetTime}
              onSeek={setTime}
            />
          )}
        </div>
      </div>

      {state.error && (
        <div
          role="alert"
          className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 border-t border-vh-danger bg-vh-danger-tint px-4 py-2.5 font-mono text-xs text-vh-danger"
        >
          <span className="font-hud text-[10px] font-bold uppercase tracking-[0.08em]">
            {state.error.code}
          </span>
          <span className="whitespace-pre-wrap break-words">
            {state.error.message}
          </span>
        </div>
      )}

      {showConsole && (
        <PrintConsole
          prints={state.prints}
          onClear={clearPrints}
          emptyMessage="Call print(...) in your shader to log debug values (preview only)."
          className="border-0 border-t border-vh-border"
        />
      )}
    </>
  );
}

export function DocsShaderDemo({
  title,
  description,
  code,
  autoLoad = false,
  defaultPlaying = false,
  staticOnly = false,
  showConsole = false,
  sandboxTitle,
  className,
}: DocsShaderDemoProps) {
  const [draftCode, setDraftCode] = useState(code);
  const [activated, setActivated] = useState(autoLoad);
  const { copied, error: copyError, copy, reset: resetCopy } = useClipboard();

  useEffect(() => {
    setDraftCode(code);
    setActivated(autoLoad);
    resetCopy();
  }, [code, autoLoad, resetCopy]);

  const lineCount = draftCode.split(/\r?\n/).length;
  const editorHeight = Math.min(
    380,
    Math.max(180, Math.ceil(lineCount * 20.5 + 28)),
  );

  const handleCopy = () => {
    void copy(draftCode);
  };

  const handleReset = () => {
    setDraftCode(code);
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-none border border-vh-border bg-vh-canvas",
        className,
      )}
    >
      {activated ? (
        <ActiveShaderDemo
          key={code}
          title={title}
          description={description}
          initialCode={code}
          draftCode={draftCode}
          onDraftChange={setDraftCode}
          defaultPlaying={defaultPlaying}
          staticOnly={staticOnly}
          showConsole={showConsole}
          sandboxTitle={sandboxTitle}
          editorHeight={editorHeight}
          copied={copied}
          copyError={copyError}
          onReset={handleReset}
          onCopy={handleCopy}
        />
      ) : (
        <>
          <DemoHeader
            title={title}
            description={description}
            draftCode={draftCode}
            sandboxTitle={sandboxTitle}
            isLive={false}
            isLoading={false}
            copied={copied}
            copyError={copyError}
            onRun={() => setActivated(true)}
            onReset={handleReset}
            onCopy={handleCopy}
          />

          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_272px]">
            <LuaCodeEditor
              value={draftCode}
              onChange={setDraftCode}
              onRunShortcut={() => setActivated(true)}
              label="Lua 5.4"
              height={`${editorHeight}px`}
              className="border-0 lg:border-r lg:border-vh-border"
            />

            <div className="flex flex-col border-t border-vh-border bg-vh-surface lg:border-t-0">
              <div
                className="flex aspect-square w-full flex-col items-center justify-center gap-3 p-4"
                style={PREVIEW_GRID_STYLE}
              >
                <Button
                  size="md"
                  variant="primary"
                  onClick={() => setActivated(true)}
                  className="shadow-vh-hard"
                >
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  Run live preview
                </Button>
              </div>
              <div className="border-t border-vh-border bg-vh-surface px-3 py-2 text-center font-mono text-[10px] uppercase tracking-[0.06em] text-vh-ink-muted">
                Runs Lua 5.4 in browser · 32×32
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

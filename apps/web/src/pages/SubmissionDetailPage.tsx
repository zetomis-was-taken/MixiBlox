import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import {
  LuaCodeEditor,
  PlaybackControls,
  ShaderCanvas,
} from "../components/shader";
import { SubmissionStatusBadge } from "../components/submissions/SubmissionStatusBadge";
import {
  ErrorState,
  Heading,
  LoadingState,
  Panel,
  SegmentedFilter,
} from "../components/ui";
import { useLuaRunner } from "../hooks/useLuaRunner";
import { useSubmissionDetail } from "../hooks/useSubmissionDetail";
import { buttonClassName } from "../lib/buttonStyles";
import { SHADER_GRID_OPTIONS } from "../lib/shaderPreview";
import {
  formatCodeBytes,
  formatExecutionMs,
  formatMatchPercent,
  formatSubmissionDate,
} from "../lib/submissionMeta";
import type { ShaderGridOption } from "../types/shader";

export function SubmissionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { loading, error, submission, retry } = useSubmissionDetail(id);
  const [gridOption, setGridOption] = useState<ShaderGridOption>("off");
  const { state, load, togglePlay, resetTime, setTime } = useLuaRunner({
    initialCode: "",
    initialPlaying: false,
    autoLoad: false,
  });

  const luaCode = submission?.luaCode;

  useEffect(() => {
    if (luaCode !== undefined) {
      load(luaCode);
    }
  }, [luaCode, load]);

  if (loading) {
    return <LoadingState label="Loading submission..." />;
  }

  if (error || !submission) {
    return (
      <div className="flex flex-col gap-4">
        <Link
          to="/submissions"
          className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.08em] text-vh-ink-secondary hover:text-vh-teal-text"
        >
          ← Back to Submissions
        </Link>
        <ErrorState
          message={error ?? "Submission not found."}
          onRetry={retry}
          className="mx-0"
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          to="/submissions"
          className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.08em] text-vh-ink-secondary hover:text-vh-teal-text"
        >
          ← Back to Submissions
        </Link>
      </div>

      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-vh-border pb-5">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-3">
            <Heading as="h1" variant="display">
              <Link
                to={`/challenges/${submission.challengeSlug}`}
                className="transition-colors duration-100 hover:text-vh-teal-text"
              >
                {submission.challengeTitle}
              </Link>
            </Heading>
            <SubmissionStatusBadge status={submission.status} />
          </div>
          <p className="font-mono text-xs text-vh-ink-muted">
            Submitted {formatSubmissionDate(submission.createdAt)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/challenges/${submission.challengeSlug}`}
            className={buttonClassName({ variant: "secondary", size: "sm" })}
          >
            Open Challenge
          </Link>
          <Link
            to="/sandbox"
            state={{
              luaCode: submission.luaCode,
              title: submission.challengeTitle,
            }}
            className={buttonClassName({ variant: "primary", size: "sm" })}
          >
            Open in Sandbox
          </Link>
        </div>
      </header>

      <section
        aria-label="Submission metrics"
        className="grid grid-cols-2 sm:grid-cols-4 border border-vh-border bg-vh-canvas"
      >
        <div className="p-4 border-b sm:border-b-0 border-r border-vh-border">
          <div className="font-hud text-[11px] font-semibold uppercase tracking-[0.08em] text-vh-ink-muted">
            Match
          </div>
          <div className="mt-1 font-mono text-sm font-bold tabular-nums text-vh-ink">
            {formatMatchPercent(submission.matchPercent)}
          </div>
        </div>
        <div className="p-4 border-b sm:border-b-0 sm:border-r border-vh-border">
          <div className="font-hud text-[11px] font-semibold uppercase tracking-[0.08em] text-vh-ink-muted">
            Size
          </div>
          <div className="mt-1 font-mono text-sm font-bold tabular-nums text-vh-ink">
            {formatCodeBytes(submission.codeLength)}
          </div>
        </div>
        <div className="p-4 border-r border-vh-border">
          <div className="font-hud text-[11px] font-semibold uppercase tracking-[0.08em] text-vh-ink-muted">
            Execution
          </div>
          <div className="mt-1 font-mono text-sm font-bold tabular-nums text-vh-ink">
            {formatExecutionMs(submission.executionMs)}
          </div>
        </div>
        <div className="p-4">
          <div className="font-hud text-[11px] font-semibold uppercase tracking-[0.08em] text-vh-ink-muted">
            Submitted
          </div>
          <div className="mt-1 font-mono text-xs font-bold tabular-nums text-vh-ink">
            {formatSubmissionDate(submission.createdAt)}
          </div>
        </div>
      </section>

      {submission.errorMessage && (
        <Panel
          variant="canvas"
          title="Error Details"
          className="border-vh-danger"
          bodyClassName="p-4"
        >
          <pre className="whitespace-pre-wrap font-mono text-xs text-vh-danger">
            {submission.errorMessage}
          </pre>
        </Panel>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className="flex flex-col gap-3">
          <LuaCodeEditor
            value={submission.luaCode}
            readOnly
            height="420px"
            label="Submitted Lua"
          />
        </section>

        <section className="flex flex-col border border-vh-border bg-vh-canvas">
          <ShaderCanvas
            frame={state.frame}
            mode="interactable"
            showRulers
            gridSize={gridOption === "off" ? null : Number(gridOption)}
            label="Output Preview"
            showDownload
            downloadFilename={`${submission.challengeSlug}-${submission.id.slice(0, 8)}.png`}
            emptyLabel={state.error?.message ?? "No frame rendered"}
            className="border-0"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-vh-border bg-vh-surface px-3 py-2">
            <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.08em] text-vh-ink-muted">
              Grid
            </span>
            <SegmentedFilter
              label="Grid layout"
              hideLabel
              options={SHADER_GRID_OPTIONS}
              value={gridOption}
              onChange={setGridOption}
            />
          </div>
          <PlaybackControls
            isPlaying={state.isPlaying}
            t={state.t}
            fps={state.fps}
            lastFrameMs={state.lastFrameMs}
            embedded
            onTogglePlay={togglePlay}
            onReset={resetTime}
            onSeek={setTime}
          />
          {state.error && (
            <p className="border-t border-vh-border px-3 py-2 font-mono text-xs text-vh-danger">
              {state.error.message}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

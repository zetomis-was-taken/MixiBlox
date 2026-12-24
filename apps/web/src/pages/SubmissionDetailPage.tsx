import { useEffect } from "react";
import { Link, useParams } from "react-router";
import {
  LuaCodeEditor,
  PlaybackControls,
  ShaderCanvas,
} from "../components/shader";
import { SubmissionStatusBadge } from "../components/submissions/SubmissionStatusBadge";
import { ErrorState, Heading, LoadingState, Panel } from "../components/ui";
import { useLuaRunner } from "../hooks/useLuaRunner";
import { useSubmissionDetail } from "../hooks/useSubmissionDetail";
import { buttonClassName } from "../lib/buttonStyles";
import {
  formatCodeBytes,
  formatExecutionMs,
  formatMatchPercent,
  formatSubmissionDate,
} from "../lib/submissionMeta";

export function SubmissionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { loading, error, submission, retry } = useSubmissionDetail(id);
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
    return (
      <div className="w-full max-w-7xl px-5 py-6 sm:px-10 sm:py-10">
        <LoadingState label="Loading submission..." />
      </div>
    );
  }

  if (error || !submission) {
    return (
      <div className="w-full max-w-7xl px-5 py-6 sm:px-10 sm:py-10 flex flex-col gap-4">
        <Link
          to="/submissions"
          className="font-hud text-xs font-bold uppercase tracking-[0.08em] text-vh-ink-secondary hover:text-vh-teal"
        >
          &lt;&lt; Back to History
        </Link>
        <ErrorState
          code="SYS // SUBMISSION"
          message={error ?? "Submission not found."}
          onRetry={retry}
          className="mx-0"
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl px-5 py-6 sm:px-10 sm:py-10 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/submissions"
          className="font-hud text-xs font-bold uppercase tracking-[0.08em] text-vh-ink-secondary hover:text-vh-teal"
        >
          &lt;&lt; Back to History
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            to={`/challenges/${submission.challengeSlug}`}
            className={buttonClassName({ variant: "secondary", size: "sm" })}
          >
            OPEN CHALLENGE
          </Link>
          <Link
            to="/sandbox"
            state={{
              luaCode: submission.luaCode,
              title: submission.challengeTitle,
            }}
            className={buttonClassName({ variant: "primary", size: "sm" })}
          >
            OPEN IN SANDBOX
          </Link>
        </div>
      </div>

      <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-vh-border-strong pb-4">
        <div className="flex flex-col gap-1">
          <Heading as="h1" variant="section" meta={submission.id.slice(0, 8)}>
            <Link
              to={`/challenges/${submission.challengeSlug}`}
              className="hover:text-vh-teal"
            >
              {submission.challengeTitle}
            </Link>
          </Heading>
        </div>
        <SubmissionStatusBadge status={submission.status} />
      </header>

      <section
        aria-label="Submission metrics"
        className="grid grid-cols-2 sm:grid-cols-4 border-2 border-vh-border-strong bg-vh-surface"
      >
        <div className="p-4 border-b sm:border-b-0 border-r border-vh-border">
          <div className="font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
            Match
          </div>
          <div className="font-mono text-sm font-bold tabular-nums text-vh-ink">
            {formatMatchPercent(submission.matchPercent)}
          </div>
        </div>
        <div className="p-4 border-b sm:border-b-0 sm:border-r border-vh-border">
          <div className="font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
            Size
          </div>
          <div className="font-mono text-sm font-bold tabular-nums text-vh-ink">
            {formatCodeBytes(submission.codeLength)}
          </div>
        </div>
        <div className="p-4 border-r border-vh-border">
          <div className="font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
            Time
          </div>
          <div className="font-mono text-sm font-bold tabular-nums text-vh-ink">
            {formatExecutionMs(submission.executionMs)}
          </div>
        </div>
        <div className="p-4">
          <div className="font-hud text-[10px] font-bold uppercase tracking-[0.12em] text-vh-ink-muted">
            Created
          </div>
          <div className="font-mono text-xs font-bold tabular-nums text-vh-ink">
            {formatSubmissionDate(submission.createdAt)}
          </div>
        </div>
      </section>

      {submission.errorMessage && (
        <Panel
          variant="strong"
          code="SYS // ERROR"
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
            label="SUBMITTED LUA"
          />
        </section>

        <section className="flex flex-col gap-3 border-2 border-vh-border-strong bg-vh-surface p-4">
          <ShaderCanvas
            frame={state.frame}
            label="OUTPUT PREVIEW"
            scale={4}
            showDownload
            downloadFilename={`${submission.challengeSlug}-${submission.id.slice(0, 8)}.png`}
            emptyLabel={state.error?.message ?? "No frame rendered"}
          />
          <PlaybackControls
            isPlaying={state.isPlaying}
            t={state.t}
            fps={state.fps}
            lastFrameMs={state.lastFrameMs}
            onTogglePlay={togglePlay}
            onReset={resetTime}
            onSeek={setTime}
          />
          {state.error && (
            <p className="font-mono text-xs text-vh-danger">
              {state.error.message}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

import { Tabs } from "@base-ui/react/tabs";
import type { Submission } from "@mixiblox/shared";
import { useQueryClient } from "@tanstack/react-query";
import { Download } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { AuthAlert } from "../components/auth/AuthAlert";
import {
  LuaCodeEditor,
  PlaybackControls,
  PrintConsole,
  ShaderCanvas,
  ShaderReferenceBar,
} from "../components/shader";
import {
  Badge,
  Button,
  ErrorState,
  Heading,
  LoadingState,
  Panel,
  SegmentedFilter,
} from "../components/ui";
import { ChallengeLeaderboard } from "../components/workspace/ChallengeLeaderboard";
import { ChallengeSubmissionsList } from "../components/workspace/ChallengeSubmissionsList";
import { GradingStatusBanner } from "../components/workspace/GradingStatusBanner";
import { useAuth } from "../hooks/useAuth";
import { useChallengeDetail } from "../hooks/useChallengeDetail";
import { useLuaRunner } from "../hooks/useLuaRunner";
import { useSubmissionRealtime } from "../hooks/useSubmissionRealtime";
import { ApiError } from "../lib/api";
import { buttonClassName } from "../lib/buttonStyles";
import {
  DIFFICULTY_BADGE,
  DIFFICULTY_LABELS,
  formatChallengeMode,
} from "../lib/challengeMeta";
import { cn } from "../lib/cn";
import {
  WORKSPACE_TABS,
  clearChallengeDraft,
  getDefaultChallengeStarterCode,
  loadChallengeDraft,
  saveChallengeDraft,
} from "../lib/leaderboardData";
import { isSourceTooLarge } from "../lib/luaWorkerProtocol";
import { computeFrameDiff } from "../lib/pixelDiff";
import { queryKeys } from "../lib/queryClient";
import {
  PREVIEW_FPS,
  PREVIEW_VIEW_OPTIONS,
  SHADER_GRID_OPTIONS,
  decodePreviewFrame,
  exportFramePng,
} from "../lib/shaderPreview";
import type { ShaderGridOption } from "../types/shader";
import { createSubmission } from "../lib/submissionMeta";
import type {
  ChallengeWorkspaceProps,
  GradingBannerSubmission,
  PreviewViewMode,
  WorkspaceTab,
} from "../types/workspace";

function ChallengeWorkspace({ challenge }: ChallengeWorkspaceProps) {
  const { user } = useAuth();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("preview");
  const [previewMode, setPreviewMode] = useState<PreviewViewMode>("output");
  const [gridOption, setGridOption] = useState<ShaderGridOption>("off");
  const [code, setCode] = useState(() =>
    loadChallengeDraft(challenge.slug, challenge.isAnimated),
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [rateLimitUntilMs, setRateLimitUntilMs] = useState<number | null>(null);
  const [retryAfterSeconds, setRetryAfterSeconds] = useState(0);
  const [activeSubmission, setActiveSubmission] =
    useState<GradingBannerSubmission | null>(null);

  const insertRef = useRef<((text: string) => void) | null>(null);
  const skipNextDraftSaveRef = useRef(false);
  const lastTerminalIdRef = useRef<string | null>(null);
  const lastLoadedCodeRef = useRef(code);

  const referenceFrames = useMemo(
    () => challenge.previewFrames.map(decodePreviewFrame),
    [challenge.previewFrames],
  );

  const loopDuration =
    challenge.isAnimated && referenceFrames.length > 0
      ? referenceFrames.length / PREVIEW_FPS
      : undefined;

  const userRunner = useLuaRunner({
    initialCode: code,
    initialPlaying: false,
    autoLoad: true,
    staticOnly: !challenge.isAnimated,
    loopDuration,
  });

  const referenceFrame = useMemo(() => {
    if (referenceFrames.length === 0) return null;
    if (!challenge.isAnimated) return referenceFrames[0];
    const index =
      Math.floor(userRunner.state.t * PREVIEW_FPS) % referenceFrames.length;
    return referenceFrames[index] ?? referenceFrames[0];
  }, [challenge.isAnimated, referenceFrames, userRunner.state.t]);

  useEffect(() => {
    if (skipNextDraftSaveRef.current) {
      skipNextDraftSaveRef.current = false;
      return;
    }
    saveChallengeDraft(challenge.slug, code);
  }, [challenge.slug, code]);

  const loadUserCode = userRunner.load;

  useEffect(() => {
    if (code === lastLoadedCodeRef.current) return;
    const timer = window.setTimeout(() => {
      lastLoadedCodeRef.current = code;
      loadUserCode(code);
    }, 1000);
    return () => {
      window.clearTimeout(timer);
    };
  }, [code, loadUserCode]);

  const diffResult = useMemo(() => {
    if (!userRunner.state.frame || !referenceFrame) {
      return null;
    }
    return computeFrameDiff(userRunner.state.frame, referenceFrame);
  }, [userRunner.state.frame, referenceFrame]);

  const handleRealtimeUpdate = useCallback(
    (updated: Submission) => {
      setActiveSubmission({
        id: updated.id,
        status: updated.status,
        matchPercent: updated.matchPercent,
        executionMs: updated.executionMs,
        errorMessage: updated.errorMessage,
      });

      if (
        updated.status !== "PENDING" &&
        lastTerminalIdRef.current !== updated.id
      ) {
        lastTerminalIdRef.current = updated.id;
        void queryClient.invalidateQueries({
          queryKey: queryKeys.submissions.all,
        });
        if (updated.status === "PASSED") {
          void queryClient.invalidateQueries({
            queryKey: queryKeys.leaderboard.byChallenge(challenge.slug),
          });
        }
      }
    },
    [challenge.slug, queryClient],
  );

  useSubmissionRealtime({
    submissionId: activeSubmission?.id ?? null,
    enabled: Boolean(user && activeSubmission?.status === "PENDING"),
    isPending: activeSubmission?.status === "PENDING",
    onUpdate: handleRealtimeUpdate,
  });

  const handleInsertReady = useCallback((insert: (text: string) => void) => {
    insertRef.current = insert;
  }, []);

  const handleInsert = useCallback((text: string) => {
    insertRef.current?.(text);
  }, []);

  const handleResetDraft = useCallback(() => {
    clearChallengeDraft(challenge.slug);
    skipNextDraftSaveRef.current = true;
    const starter = getDefaultChallengeStarterCode(challenge.isAnimated);
    lastLoadedCodeRef.current = starter;
    setCode(starter);
    userRunner.load(starter);
  }, [challenge.slug, challenge.isAnimated, userRunner.load]);

  const handleSeek = useCallback(
    (t: number) => {
      userRunner.setTime(t);
    },
    [userRunner.setTime],
  );

  const handleResetTime = useCallback(() => {
    userRunner.resetTime();
  }, [userRunner.resetTime]);

  const codeTooLarge = useMemo(() => isSourceTooLarge(code), [code]);
  const codeEmpty = code.trim().length === 0;

  useEffect(() => {
    if (rateLimitUntilMs === null) {
      return;
    }

    let timer: number | undefined;

    const tick = () => {
      const remainingMs = rateLimitUntilMs - Date.now();
      if (remainingMs <= 0) {
        setRateLimitUntilMs(null);
        setRetryAfterSeconds(0);
        setSubmitError(null);
        return;
      }

      const nextSeconds = Math.ceil(remainingMs / 1000);
      setRetryAfterSeconds(nextSeconds);
      const delayMs = remainingMs - (nextSeconds - 1) * 1000;
      timer = window.setTimeout(tick, Math.max(50, delayMs));
    };

    const initialRemainingMs = rateLimitUntilMs - Date.now();
    const initialSeconds = Math.ceil(initialRemainingMs / 1000);
    const initialDelayMs = initialRemainingMs - (initialSeconds - 1) * 1000;
    timer = window.setTimeout(tick, Math.max(50, initialDelayMs));

    return () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, [rateLimitUntilMs]);

  const handleSubmit = useCallback(async () => {
    if (!user || submitting || retryAfterSeconds > 0 || codeEmpty || codeTooLarge) {
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const created = await createSubmission(challenge.id, code);
      lastTerminalIdRef.current = null;
      setActiveSubmission({
        id: created.id,
        status: created.status,
        matchPercent: null,
        executionMs: null,
        errorMessage: null,
      });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.submissions.all,
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 429) {
        const cooldownSeconds =
          err.retryAfterSeconds !== undefined && err.retryAfterSeconds > 0
            ? err.retryAfterSeconds
            : 60;
        setRateLimitUntilMs(Date.now() + cooldownSeconds * 1000);
        setRetryAfterSeconds(cooldownSeconds);
      }
      setSubmitError(
        err instanceof Error ? err.message : "Failed to submit solution",
      );
    } finally {
      setSubmitting(false);
    }
  }, [
    user,
    submitting,
    retryAfterSeconds,
    code,
    codeEmpty,
    codeTooLarge,
    challenge.id,
    queryClient,
  ]);

  const activeFrame =
    previewMode === "reference"
      ? referenceFrame
      : previewMode === "diff"
        ? (diffResult?.diffFrame ?? null)
        : userRunner.state.frame;

  const activeEmptyLabel =
    previewMode === "reference"
      ? "No frame"
      : previewMode === "diff"
        ? "No diff"
        : userRunner.state.status === "loading"
          ? "Loading..."
          : "No frame";

  const handleExportPng = useCallback(() => {
    if (!activeFrame) return;
    const suffix = previewMode === "output" ? "" : `-${previewMode}`;
    exportFramePng(activeFrame, `${challenge.slug}${suffix}.png`);
  }, [activeFrame, previewMode, challenge.slug]);

  const modeLabel = formatChallengeMode(challenge.isAnimated);

  return (
    <Tabs.Root
      value={activeTab}
      onValueChange={(value) => setActiveTab(value as WorkspaceTab)}
      className="flex flex-col gap-6"
    >
      <header className="flex flex-col gap-4 border-b-2 border-vh-border-strong pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/challenges"
            className="font-hud text-xs font-semibold uppercase tracking-[0.08em] text-vh-ink-muted hover:text-vh-ink"
          >
            ← Challenges
          </Link>

          <div className="flex flex-wrap items-center gap-4">
            <Badge variant={DIFFICULTY_BADGE[challenge.difficulty]}>
              {DIFFICULTY_LABELS[challenge.difficulty]}
            </Badge>
            <Badge variant="neutral">{modeLabel}</Badge>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <Heading as="h1" variant="display">
            {challenge.title}
          </Heading>

          <Tabs.List
            aria-label="Challenge views"
            className="inline-flex border border-vh-border bg-vh-canvas self-start sm:self-auto"
          >
            {WORKSPACE_TABS.map((tab, idx) => (
              <Tabs.Tab
                key={tab.id}
                value={tab.id}
                className={({ active }) =>
                  cn(
                    "min-h-9 px-3.5 font-hud text-[11px] font-bold uppercase tracking-[0.08em] rounded-none transition-colors duration-100 ease-vh cursor-pointer",
                    "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-vh-teal",
                    idx > 0 && "border-l border-vh-border",
                    active
                      ? "bg-vh-ink text-vh-on-ink"
                      : "bg-vh-canvas text-vh-ink-secondary hover:bg-vh-surface hover:text-vh-ink",
                  )
                }
              >
                {tab.label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
        </div>
      </header>

      <Tabs.Panel value="preview">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 flex flex-col gap-4 min-w-0">
            <LuaCodeEditor
              value={code}
              onChange={setCode}
              onInsertReady={handleInsertReady}
              height="420px"
            />

            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="secondary" onClick={handleResetDraft}>
                Reset draft
              </Button>

              <div className="ml-auto flex items-center gap-2">
                {user ? (
                  <Button
                    size="sm"
                    variant="accent"
                    disabled={
                      submitting || retryAfterSeconds > 0 || codeEmpty || codeTooLarge
                    }
                    onClick={() => void handleSubmit()}
                  >
                    {submitting
                      ? "Submitting..."
                      : retryAfterSeconds > 0
                        ? `Retry in ${retryAfterSeconds}s`
                        : "Submit"}
                  </Button>
                ) : (
                  <Link
                    to="/login"
                    state={{ from: location }}
                    className={buttonClassName({ variant: "accent", size: "sm" })}
                  >
                    Log in to submit
                  </Link>
                )}
              </div>
            </div>

            {activeSubmission && (
              <GradingStatusBanner submission={activeSubmission} />
            )}

            {userRunner.state.prints.length > 0 && (
              <PrintConsole
                prints={userRunner.state.prints}
                onClear={userRunner.clearPrints}
              />
            )}

            <ShaderReferenceBar onInsert={handleInsert} />
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4 min-w-0">
            <div className="flex flex-col border border-vh-border bg-vh-canvas">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-vh-border bg-vh-surface px-3 py-2">
                <SegmentedFilter
                  label="Preview mode"
                  hideLabel
                  options={PREVIEW_VIEW_OPTIONS}
                  value={previewMode}
                  onChange={setPreviewMode}
                />

                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "font-mono text-xs font-bold tabular-nums",
                      diffResult && diffResult.matchPercent >= 100
                        ? "text-vh-success"
                        : "text-vh-ink",
                    )}
                  >
                    {diffResult
                      ? `${diffResult.matchPercent.toFixed(1)}% match`
                      : "—"}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={!activeFrame}
                    onClick={handleExportPng}
                    className="min-h-8 gap-1.5 px-2 text-[11px]"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    PNG
                  </Button>
                </div>
              </div>

              <div className="p-3 bg-vh-canvas">
                <ShaderCanvas
                  frame={activeFrame}
                  mode="interactable"
                  showRulers
                  gridSize={gridOption === "off" ? null : Number(gridOption)}
                  inspectFrame={
                    previewMode === "diff"
                      ? userRunner.state.frame
                      : undefined
                  }
                  compareFrame={
                    previewMode === "diff"
                      ? (referenceFrame ?? undefined)
                      : undefined
                  }
                  bare
                  emptyLabel={activeEmptyLabel}
                  className="border border-vh-border"
                />
                {previewMode === "diff" && diffResult && (
                  <div className="mt-2 flex items-center justify-between font-mono text-[11px] tabular-nums text-vh-ink-muted">
                    <span>Mismatched pixels</span>
                    <span className="font-semibold text-vh-ink">
                      {diffResult.diffCount}
                    </span>
                  </div>
                )}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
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
              </div>

              {challenge.isAnimated && (
                <PlaybackControls
                  embedded
                  isPlaying={userRunner.state.isPlaying}
                  t={userRunner.state.t}
                  fps={userRunner.state.fps}
                  lastFrameMs={userRunner.state.lastFrameMs}
                  isAnimated
                  maxTime={
                    referenceFrames.length > 0
                      ? (referenceFrames.length - 1) / PREVIEW_FPS
                      : 0
                  }
                  step={1 / PREVIEW_FPS}
                  onTogglePlay={userRunner.togglePlay}
                  onReset={handleResetTime}
                  onSeek={handleSeek}
                />
              )}
            </div>

            {(retryAfterSeconds > 0 || submitError) && (
              <AuthAlert
                tone="danger"
                message={
                  retryAfterSeconds > 0
                    ? "Too many submissions. Please retry after the cooldown."
                    : submitError!
                }
              />
            )}

            {userRunner.state.error && (
              <Panel
                variant="canvas"
                title="Runtime error"
                className="border-vh-danger"
                headerRight={
                  <Badge variant="danger">{userRunner.state.error.code}</Badge>
                }
                bodyClassName="p-3"
              >
                <pre className="overflow-x-auto font-mono text-xs text-vh-danger whitespace-pre-wrap">
                  {userRunner.state.error.message}
                </pre>
              </Panel>
            )}
          </div>
        </div>
      </Tabs.Panel>

      <Tabs.Panel value="leaderboard">
        <ChallengeLeaderboard slug={challenge.slug} />
      </Tabs.Panel>

      <Tabs.Panel value="submissions">
        <ChallengeSubmissionsList challengeId={challenge.id} />
      </Tabs.Panel>
    </Tabs.Root>
  );
}

export function ChallengeDetailPage() {
  const { slug } = useParams();
  const { loading, error, challenge, retry } = useChallengeDetail(slug);

  if (loading) {
    return <LoadingState label="Loading challenge..." className="min-h-96" />;
  }

  if (error || !challenge) {
    return (
      <ErrorState
        title="Challenge unavailable"
        message={error ?? "Challenge not found."}
        onRetry={retry}
        className="mx-0"
      >
        <div>
          <Link
            to="/challenges"
            className="font-hud text-xs font-semibold uppercase tracking-[0.08em] text-vh-teal-text hover:underline"
          >
            ← Back to challenges
          </Link>
        </div>
      </ErrorState>
    );
  }

  return <ChallengeWorkspace key={challenge.id} challenge={challenge} />;
}

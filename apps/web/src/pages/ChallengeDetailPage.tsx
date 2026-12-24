import type { ChallengeDetail, Submission } from "@mixiblox/shared";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import {
  LuaCodeEditor,
  PlaybackControls,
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
} from "../components/ui";
import { ChallengeLeaderboard } from "../components/workspace/ChallengeLeaderboard";
import { ChallengeSubmissionsList } from "../components/workspace/ChallengeSubmissionsList";
import { GradingStatusBanner } from "../components/workspace/GradingStatusBanner";
import { useAuth } from "../hooks/useAuth";
import { useChallengeDetail } from "../hooks/useChallengeDetail";
import { useLuaRunner } from "../hooks/useLuaRunner";
import { useSubmissionRealtime } from "../hooks/useSubmissionRealtime";
import { buttonClassName } from "../lib/buttonStyles";
import {
  DIFFICULTY_BADGE,
  formatChallengeCode,
  formatChallengeMode,
} from "../lib/challengeMeta";
import {
  clearChallengeDraft,
  getDefaultChallengeStarterCode,
  loadChallengeDraft,
  saveChallengeDraft,
} from "../lib/leaderboardData";
import { isSourceTooLarge } from "../lib/luaWorkerProtocol";
import { computeFrameDiff } from "../lib/pixelDiff";
import { createSubmission } from "../lib/submissionMeta";
import type {
  GradingBannerSubmission,
  PreviewViewMode,
  WorkspaceTab,
} from "../types/workspace";

const WORKSPACE_TABS: readonly { id: WorkspaceTab; label: string }[] = [
  { id: "preview", label: "Workspace" },
  { id: "leaderboard", label: "Leaderboard" },
  { id: "submissions", label: "My Submissions" },
];

function ChallengeWorkspace({ challenge }: { challenge: ChallengeDetail }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>("preview");
  const [previewMode, setPreviewMode] =
    useState<PreviewViewMode>("side-by-side");
  const [code, setCode] = useState(() =>
    loadChallengeDraft(challenge.slug, challenge.isAnimated),
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [activeSubmission, setActiveSubmission] =
    useState<GradingBannerSubmission | null>(null);
  const [leaderboardRefreshKey, setLeaderboardRefreshKey] = useState(0);
  const [submissionsRefreshKey, setSubmissionsRefreshKey] = useState(0);

  const insertRef = useRef<((text: string) => void) | null>(null);
  const lastTerminalIdRef = useRef<string | null>(null);

  const userRunner = useLuaRunner({
    initialCode: code,
    initialPlaying: false,
    autoLoad: true,
    staticOnly: !challenge.isAnimated,
  });

  const referenceRunner = useLuaRunner({
    initialCode: challenge.referenceLua,
    initialPlaying: false,
    autoLoad: true,
    staticOnly: true,
    fixedTime: 0,
  });

  useEffect(() => {
    saveChallengeDraft(challenge.slug, code);
  }, [challenge.slug, code]);

  const refSetTime = referenceRunner.setTime;
  const refStatus = referenceRunner.state.status;
  const refT = referenceRunner.state.t;
  const userT = userRunner.state.t;

  useEffect(() => {
    if (!challenge.isAnimated || refStatus !== "ready") return;
    if (Math.abs(refT - userT) > 0.001) {
      refSetTime(userT);
    }
  }, [challenge.isAnimated, refStatus, refT, userT, refSetTime]);

  const diffResult = useMemo(() => {
    if (!userRunner.state.frame || !referenceRunner.state.frame) {
      return null;
    }
    return computeFrameDiff(
      userRunner.state.frame,
      referenceRunner.state.frame,
    );
  }, [userRunner.state.frame, referenceRunner.state.frame]);

  const handleRealtimeUpdate = useCallback((updated: Submission) => {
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
      setSubmissionsRefreshKey((k) => k + 1);
      if (updated.status === "PASSED") {
        setLeaderboardRefreshKey((k) => k + 1);
      }
    }
  }, []);

  useSubmissionRealtime({
    submissionId: activeSubmission?.id ?? null,
    enabled: Boolean(user && activeSubmission),
    isPending: activeSubmission?.status === "PENDING",
    onUpdate: handleRealtimeUpdate,
  });

  const handleInsertReady = useCallback((insert: (text: string) => void) => {
    insertRef.current = insert;
  }, []);

  const handleInsert = useCallback((text: string) => {
    insertRef.current?.(text);
  }, []);

  const handleRun = useCallback(() => {
    userRunner.load(code);
  }, [userRunner.load, code]);

  const handleResetDraft = useCallback(() => {
    clearChallengeDraft(challenge.slug);
    const starter = getDefaultChallengeStarterCode(challenge.isAnimated);
    setCode(starter);
    userRunner.load(starter);
  }, [challenge.slug, challenge.isAnimated, userRunner.load]);

  const handleOpenSandbox = useCallback(() => {
    navigate("/sandbox", {
      state: { luaCode: code, title: challenge.title },
    });
  }, [navigate, code, challenge.title]);

  const handleSeek = useCallback(
    (t: number) => {
      userRunner.setTime(t);
      if (challenge.isAnimated) {
        referenceRunner.setTime(t);
      }
    },
    [userRunner.setTime, referenceRunner.setTime, challenge.isAnimated],
  );

  const handleResetTime = useCallback(() => {
    userRunner.resetTime();
    if (challenge.isAnimated) {
      referenceRunner.resetTime();
    }
  }, [userRunner.resetTime, referenceRunner.resetTime, challenge.isAnimated]);

  const handleSubmit = useCallback(async () => {
    if (!user || submitting || code.trim().length === 0 || isSourceTooLarge(code)) {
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
      setSubmissionsRefreshKey((k) => k + 1);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to submit solution",
      );
    } finally {
      setSubmitting(false);
    }
  }, [user, submitting, code, challenge.id]);

  const codeTooLarge = isSourceTooLarge(code);
  const codeEmpty = code.trim().length === 0;
  const challengeCode = formatChallengeCode(challenge.orderIndex);
  const modeLabel = formatChallengeMode(challenge.isAnimated);

  return (
    <div className="w-full max-w-7xl px-5 py-6 sm:px-10 sm:py-8 flex flex-col gap-6">
      <header className="flex flex-col gap-4 border-b-2 border-vh-border-strong pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/challenges"
            className="font-hud text-xs font-bold uppercase tracking-[0.12em] text-vh-ink-muted hover:text-vh-ink"
          >
            &lt;&lt; CHALLENGES
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="ink">{challengeCode}</Badge>
            <Badge variant={DIFFICULTY_BADGE[challenge.difficulty]}>
              {challenge.difficulty}
            </Badge>
            <Badge variant="neutral">{modeLabel}</Badge>
            <Badge variant="neutral">
              {challenge.gridSize}×{challenge.gridSize}
            </Badge>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <Heading as="h1" variant="display">
            {challenge.title}
          </Heading>

          <div
            role="tablist"
            aria-label="Challenge views"
            className="flex items-center gap-1.5"
          >
            {WORKSPACE_TABS.map((tab) => (
              <Button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                size="sm"
                variant={activeTab === tab.id ? "primary" : "secondary"}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </div>
      </header>

      {activeTab === "preview" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 flex flex-col gap-4">
            <LuaCodeEditor
              value={code}
              onChange={setCode}
              onInsertReady={handleInsertReady}
              onRunShortcut={handleRun}
              height="400px"
            />

            <ShaderReferenceBar onInsert={handleInsert} />

            <div className="flex flex-wrap items-center gap-2">
              <Button size="sm" variant="primary" onClick={handleRun}>
                RUN
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleResetDraft}
              >
                RESET DRAFT
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={handleOpenSandbox}
              >
                OPEN IN SANDBOX
              </Button>

              <div className="ml-auto flex items-center gap-2">
                {user ? (
                  <Button
                    size="sm"
                    variant="accent"
                    disabled={submitting || codeEmpty || codeTooLarge}
                    onClick={() => void handleSubmit()}
                  >
                    {submitting ? "SUBMITTING..." : "SUBMIT"}
                  </Button>
                ) : (
                  <Link
                    to="/login"
                    state={{ from: location }}
                    className={buttonClassName({ variant: "accent", size: "sm" })}
                  >
                    LOGIN TO SUBMIT &gt;&gt;
                  </Link>
                )}
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="border-2 border-vh-danger bg-vh-danger-tint px-3 py-2 font-mono text-xs text-vh-danger"
              >
                {submitError}
              </div>
            )}

            {activeSubmission && (
              <GradingStatusBanner submission={activeSubmission} />
            )}

            {userRunner.state.error && (
              <Panel
                variant="strong"
                code="RUNTIME // ERROR"
                headerRight={<Badge variant="danger">{userRunner.state.error.code}</Badge>}
                bodyClassName="p-3"
              >
                <pre className="overflow-x-auto font-mono text-xs text-vh-danger whitespace-pre-wrap">
                  {userRunner.state.error.message}
                </pre>
              </Panel>
            )}

            {userRunner.state.prints.length > 0 && (
              <Panel
                variant="obsidian"
                code="CONSOLE // PRINT"
                headerRight={
                  <Button
                    size="sm"
                    variant="ghost"
                    tone="dark"
                    onClick={userRunner.clearPrints}
                    className="min-h-6 px-2 text-[10px]"
                  >
                    CLEAR
                  </Button>
                }
                bodyClassName="p-3 max-h-40 overflow-y-auto"
              >
                <div className="flex flex-col gap-1 font-mono text-xs text-vh-ink-inverse">
                  {userRunner.state.prints.map((entry) => (
                    <div key={entry.id} className="whitespace-pre-wrap">
                      {entry.message}
                    </div>
                  ))}
                </div>
              </Panel>
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-vh-border-strong bg-vh-canvas px-3 py-2">
              <div className="flex items-center gap-1.5">
                <Button
                  size="sm"
                  variant={previewMode === "side-by-side" ? "primary" : "secondary"}
                  onClick={() => setPreviewMode("side-by-side")}
                >
                  SIDE-BY-SIDE
                </Button>
                <Button
                  size="sm"
                  variant={previewMode === "diff" ? "primary" : "secondary"}
                  onClick={() => setPreviewMode("diff")}
                >
                  DIFF
                </Button>
              </div>

              <span className="font-mono text-xs font-bold uppercase tabular-nums text-vh-ink">
                MATCH:{" "}
                {diffResult ? `${diffResult.matchPercent.toFixed(1)}%` : "--"}
              </span>
            </div>

            <div
              className={
                previewMode === "diff"
                  ? "grid grid-cols-3 items-start gap-3"
                  : "grid grid-cols-2 items-start gap-3"
              }
            >
              <ShaderCanvas
                frame={referenceRunner.state.frame}
                label="REFERENCE"
                scale={4}
                className="w-full"
                emptyLabel={
                  referenceRunner.state.status === "loading"
                    ? "LOADING..."
                    : "NO FRAME"
                }
              />
              <ShaderCanvas
                frame={userRunner.state.frame}
                label="YOUR OUTPUT"
                scale={4}
                className="w-full"
                showDownload
                downloadFilename={`${challenge.slug}.png`}
                emptyLabel={
                  userRunner.state.status === "loading"
                    ? "LOADING..."
                    : "NO FRAME"
                }
              />
              {previewMode === "diff" && (
                <ShaderCanvas
                  frame={diffResult?.diffFrame ?? null}
                  label={
                    diffResult
                      ? `DIFF (${diffResult.diffCount} px)`
                      : "DIFF"
                  }
                  scale={4}
                  className="w-full"
                  emptyLabel="NO DIFF"
                />
              )}
            </div>

            {referenceRunner.state.error && (
              <div
                role="alert"
                className="border border-vh-danger bg-vh-danger-tint px-3 py-2 font-mono text-xs text-vh-danger"
              >
                Reference render error: {referenceRunner.state.error.message}
              </div>
            )}

            <PlaybackControls
              isPlaying={userRunner.state.isPlaying}
              t={userRunner.state.t}
              fps={userRunner.state.fps}
              lastFrameMs={userRunner.state.lastFrameMs}
              isAnimated={challenge.isAnimated}
              onTogglePlay={userRunner.togglePlay}
              onReset={handleResetTime}
              onSeek={handleSeek}
            />
          </div>
        </div>
      )}

      {activeTab === "leaderboard" && (
        <ChallengeLeaderboard
          slug={challenge.slug}
          refreshKey={leaderboardRefreshKey}
        />
      )}

      {activeTab === "submissions" && (
        <ChallengeSubmissionsList
          challengeId={challenge.id}
          refreshKey={submissionsRefreshKey}
        />
      )}
    </div>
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
      <div className="w-full max-w-7xl px-5 py-10 sm:px-10">
        <ErrorState
          code="SYS // CHALLENGE"
          message={error ?? "Challenge not found."}
          onRetry={retry}
        >
          <div>
            <Link
              to="/challenges"
              className="font-hud text-xs font-bold uppercase tracking-[0.1em] text-vh-teal hover:underline"
            >
              &lt;&lt; Back to challenges
            </Link>
          </div>
        </ErrorState>
      </div>
    );
  }

  return <ChallengeWorkspace key={challenge.id} challenge={challenge} />;
}

import { Tabs } from "@base-ui/react/tabs";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import type { Submission } from "@mixiblox/shared";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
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
  WORKSPACE_TABS,
  clearChallengeDraft,
  getDefaultChallengeStarterCode,
  loadChallengeDraft,
  saveChallengeDraft,
} from "../lib/leaderboardData";
import { isSourceTooLarge } from "../lib/luaWorkerProtocol";
import { computeFrameDiff } from "../lib/pixelDiff";
import { createSubmission } from "../lib/submissionMeta";
import type {
  ChallengeWorkspaceProps,
  GradingBannerSubmission,
  PreviewViewMode,
  WorkspaceTab,
} from "../types/workspace";

function ChallengeWorkspace({ challenge }: ChallengeWorkspaceProps) {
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

  const codeTooLarge = useMemo(() => isSourceTooLarge(code), [code]);
  const codeEmpty = code.trim().length === 0;

  const handleSubmit = useCallback(async () => {
    if (!user || submitting || codeEmpty || codeTooLarge) {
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
  }, [user, submitting, code, codeEmpty, codeTooLarge, challenge.id]);

  const challengeCode = formatChallengeCode(challenge.orderIndex);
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
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <Heading as="h1" variant="display">
            {challenge.title}
          </Heading>

          <Tabs.List
            aria-label="Challenge views"
            className="flex items-center gap-1.5"
          >
            {WORKSPACE_TABS.map((tab) => (
              <Tabs.Tab
                key={tab.id}
                value={tab.id}
                className={({ active }) =>
                  buttonClassName({
                    size: "sm",
                    variant: active ? "primary" : "secondary",
                  })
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

            {submitError && <AuthAlert tone="danger" message={submitError} />}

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
              <PrintConsole
                prints={userRunner.state.prints}
                onClear={userRunner.clearPrints}
                variant="obsidian"
                clearTone="dark"
                clearLabel="CLEAR"
              />
            )}
          </div>

          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-vh-border-strong bg-vh-canvas px-3 py-2">
              <ToggleGroup
                multiple={false}
                value={[previewMode]}
                onValueChange={(next) => {
                  if (next[0]) setPreviewMode(next[0]);
                }}
                aria-label="Preview mode"
                className="flex items-center gap-1.5"
              >
                <Toggle
                  value="side-by-side"
                  className={({ pressed }) =>
                    buttonClassName({
                      size: "sm",
                      variant: pressed ? "primary" : "secondary",
                    })
                  }
                >
                  SIDE-BY-SIDE
                </Toggle>
                <Toggle
                  value="diff"
                  className={({ pressed }) =>
                    buttonClassName({
                      size: "sm",
                      variant: pressed ? "primary" : "secondary",
                    })
                  }
                >
                  DIFF
                </Toggle>
              </ToggleGroup>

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
              <AuthAlert
                tone="danger"
                message={`Reference render error: ${referenceRunner.state.error.message}`}
              />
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
      </Tabs.Panel>

      <Tabs.Panel value="leaderboard">
        <ChallengeLeaderboard
          slug={challenge.slug}
          refreshKey={leaderboardRefreshKey}
        />
      </Tabs.Panel>

      <Tabs.Panel value="submissions">
        <ChallengeSubmissionsList
          challengeId={challenge.id}
          refreshKey={submissionsRefreshKey}
        />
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
        code="SYS // CHALLENGE"
        message={error ?? "Challenge not found."}
        onRetry={retry}
        className="mx-0"
      >
        <div>
          <Link
            to="/challenges"
            className="font-hud text-xs font-bold uppercase tracking-[0.1em] text-vh-teal-text hover:underline"
          >
            &lt;&lt; Back to challenges
          </Link>
        </div>
      </ErrorState>
    );
  }

  return <ChallengeWorkspace key={challenge.id} challenge={challenge} />;
}

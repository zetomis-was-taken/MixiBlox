import { SubmissionRealtimeSchema } from "@mixiblox/shared";
import { useEffect, useRef } from "react";
import { ApiError, isAbortError } from "../lib/api";
import { fetchSubmissionById } from "../lib/submissionMeta";
import { supabase } from "../lib/supabase";
import type { UseSubmissionRealtimeOptions } from "../types/submission";

const POLL_INTERVAL_MS = 1500;
const MAX_POLL_BACKOFF_MS = 30_000;
let channelCounter = 0;

export function useSubmissionRealtime({
  submissionId,
  userId,
  enabled = true,
  isPending = false,
  onUpdate,
  onSync,
}: UseSubmissionRealtimeOptions): void {
  const onUpdateRef = useRef(onUpdate);
  const onSyncRef = useRef(onSync);
  const isPendingRef = useRef(isPending);
  const startPollingRef = useRef<() => void>(() => {});

  useEffect(() => {
    onUpdateRef.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    onSyncRef.current = onSync;
  }, [onSync]);

  useEffect(() => {
    isPendingRef.current = isPending;
    if (isPending) {
      startPollingRef.current();
    }
  }, [isPending]);

  useEffect(() => {
    if (!enabled) return;

    const filter = submissionId
      ? `id=eq.${submissionId}`
      : userId
        ? `user_id=eq.${userId}`
        : null;
    if (!filter) return;

    const controller = new AbortController();
    let cancelled = false;
    let resolved = false;
    let subscribed = false;
    let inFlight = false;
    let needsResync = false;
    let timerId: number | undefined;
    let pollDelayMs = POLL_INTERVAL_MS;

    function stopPolling() {
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
        timerId = undefined;
      }
    }

    function markResolved() {
      resolved = true;
      stopPolling();
    }

    function shouldSync() {
      return (
        !cancelled &&
        !resolved &&
        isPendingRef.current &&
        Boolean(submissionId || onSyncRef.current)
      );
    }

    async function syncSubmission() {
      if (!shouldSync()) return;
      if (inFlight) {
        needsResync = true;
        return;
      }

      inFlight = true;
      needsResync = false;
      try {
        if (!submissionId) {
          await onSyncRef.current?.();
          pollDelayMs = POLL_INTERVAL_MS;
          return;
        }
        const detail = await fetchSubmissionById(
          submissionId,
          controller.signal,
        );
        pollDelayMs = POLL_INTERVAL_MS;
        if (cancelled) return;
        if (detail.status !== "PENDING") {
          markResolved();
        }
        onUpdateRef.current({
          id: detail.id,
          userId: detail.userId,
          challengeId: detail.challengeId,
          luaCode: detail.luaCode,
          codeLength: detail.codeLength,
          status: detail.status,
          matchPercent: detail.matchPercent,
          executionMs: detail.executionMs,
          errorMessage: detail.errorMessage,
          createdAt: detail.createdAt,
        });
      } catch (err) {
        if (cancelled || isAbortError(err)) return;
        if (err instanceof ApiError && err.status === 429) {
          pollDelayMs =
            err.retryAfterSeconds !== undefined && err.retryAfterSeconds > 0
              ? Math.min(err.retryAfterSeconds * 1000, MAX_POLL_BACKOFF_MS)
              : Math.min(pollDelayMs * 2, MAX_POLL_BACKOFF_MS);
        }
      } finally {
        inFlight = false;
        if (needsResync && shouldSync()) {
          void syncSubmission();
        }
      }
    }

    async function poll() {
      timerId = undefined;
      if (subscribed || !shouldSync()) {
        return;
      }
      await syncSubmission();
      if (!subscribed && shouldSync()) {
        timerId = window.setTimeout(() => {
          void poll();
        }, pollDelayMs);
      }
    }

    function startPolling() {
      if (subscribed || !shouldSync() || timerId !== undefined) {
        return;
      }
      timerId = window.setTimeout(() => {
        void poll();
      }, pollDelayMs);
    }

    const channel = supabase
      .channel(`submissions:${filter}:${++channelCounter}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "submissions",
          filter,
        },
        (payload) => {
          const parsed = SubmissionRealtimeSchema.safeParse(payload.new);
          if (parsed.success) {
            if (submissionId && parsed.data.status !== "PENDING") {
              markResolved();
            }
            onUpdateRef.current(parsed.data);
          }
        },
      )
      .subscribe((status) => {
        if (cancelled) return;
        if (status === "SUBSCRIBED") {
          subscribed = true;
          stopPolling();
          void syncSubmission();
        } else if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          subscribed = false;
          startPolling();
        }
      });

    startPollingRef.current = startPolling;
    startPolling();

    return () => {
      cancelled = true;
      startPollingRef.current = () => {};
      stopPolling();
      controller.abort();
      void supabase.removeChannel(channel);
    };
  }, [enabled, submissionId, userId]);
}

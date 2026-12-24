import { SubmissionRealtimeSchema } from "@mixiblox/shared";
import { useEffect, useRef } from "react";
import { isAbortError } from "../lib/api";
import { fetchSubmissionById } from "../lib/submissionMeta";
import { supabase } from "../lib/supabase";
import type { UseSubmissionRealtimeOptions } from "../types/submission";

const POLL_INTERVAL_MS = 1500;
let channelCounter = 0;

export function useSubmissionRealtime({
  submissionId,
  userId,
  enabled = true,
  isPending = false,
  onUpdate,
}: UseSubmissionRealtimeOptions): void {
  const onUpdateRef = useRef(onUpdate);
  useEffect(() => {
    onUpdateRef.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    if (!enabled) return;

    const filter = submissionId
      ? `id=eq.${submissionId}`
      : userId
        ? `user_id=eq.${userId}`
        : null;
    if (!filter) return;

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
            onUpdateRef.current(parsed.data);
          }
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [enabled, submissionId, userId]);

  useEffect(() => {
    if (!enabled || !submissionId || !isPending) return;

    const controller = new AbortController();
    let cancelled = false;
    let timerId: number | undefined;

    async function poll() {
      if (cancelled || !submissionId) return;
      try {
        const detail = await fetchSubmissionById(
          submissionId,
          controller.signal,
        );
        if (cancelled) return;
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
        if (detail.status !== "PENDING") return;
      } catch (err) {
        if (cancelled || isAbortError(err)) return;
      }

      if (!cancelled) {
        timerId = window.setTimeout(() => {
          void poll();
        }, POLL_INTERVAL_MS);
      }
    }

    timerId = window.setTimeout(() => {
      void poll();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      controller.abort();
      if (timerId !== undefined) {
        window.clearTimeout(timerId);
      }
    };
  }, [enabled, submissionId, isPending]);
}

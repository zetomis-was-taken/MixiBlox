import { useCallback, useEffect, useRef, useState } from "react";
import { countUtf8Bytes } from "../lib/luaWorkerProtocol";
import type {
  LuaRunnerState,
  LuaWorkerRequest,
  LuaWorkerResponse,
  UseLuaRunnerOptions,
  UseLuaRunnerResult,
} from "../types/shader";

const TARGET_FPS = 24;
const FRAME_INTERVAL_MS = 1000 / TARGET_FPS;
const MAX_PRINT_ENTRIES = 200;

function postToWorker(worker: Worker | null, message: LuaWorkerRequest): void {
  if (worker) {
    worker.postMessage(message);
  }
}

export function useLuaRunner(
  options: UseLuaRunnerOptions = {},
): UseLuaRunnerResult {
  const {
    initialCode = "",
    initialPlaying = false,
    autoLoad = true,
    staticOnly = false,
    fixedTime,
    loopDuration,
  } = options;

  const [state, setState] = useState<LuaRunnerState>(() => ({
    status: "idle",
    frame: null,
    error: null,
    lastFrameMs: null,
    fps: 0,
    t: fixedTime ?? 0,
    isPlaying: staticOnly ? false : initialPlaying,
    prints: [],
    codeBytes: countUtf8Bytes(initialCode),
  }));

  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef(0);
  const activeLoadIdRef = useRef(0);
  const inFlightRenderRef = useRef(false);
  const pendingRenderTimeRef = useRef<number | null>(null);
  const timeRef = useRef(fixedTime ?? 0);
  const statusRef = useRef<LuaRunnerState["status"]>("idle");
  const staticOnlyRef = useRef(staticOnly);
  const fixedTimeRef = useRef(fixedTime);
  const loopDurationRef = useRef(loopDuration);
  const isPlayingRef = useRef(staticOnly ? false : initialPlaying);
  const lastFrameTimeRef = useRef<number | null>(null);
  const printIdRef = useRef(0);
  const initialCodeRef = useRef(initialCode);
  const autoLoadRef = useRef(autoLoad);

  statusRef.current = state.status;
  staticOnlyRef.current = staticOnly;
  fixedTimeRef.current = fixedTime;
  loopDurationRef.current = loopDuration;
  isPlayingRef.current = staticOnly ? false : state.isPlaying;

  const sendRender = useCallback((t: number) => {
    const worker = workerRef.current;
    if (!worker) return;
    if (inFlightRenderRef.current) {
      pendingRenderTimeRef.current = t;
      return;
    }
    inFlightRenderRef.current = true;
    const requestId = ++requestIdRef.current;
    postToWorker(worker, { type: "render", requestId, t });
  }, []);

  const load = useCallback((code: string) => {
    const worker = workerRef.current;
    const requestId = ++requestIdRef.current;
    activeLoadIdRef.current = requestId;
    inFlightRenderRef.current = false;
    pendingRenderTimeRef.current = null;
    lastFrameTimeRef.current = null;
    statusRef.current = "loading";
    const codeBytes = countUtf8Bytes(code);

    setState((prev) => ({
      ...prev,
      status: "loading",
      error: null,
      prints: [],
      codeBytes,
    }));

    postToWorker(worker, { type: "load", requestId, code });
  }, []);

  useEffect(() => {
    const worker = new Worker(
      new URL("../workers/lua.worker.ts", import.meta.url),
      { type: "module" },
    );
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<LuaWorkerResponse>) => {
      const msg = event.data;

      if (msg.type === "print") {
        if (msg.requestId !== activeLoadIdRef.current) return;
        const entry = {
          id: ++printIdRef.current,
          message: msg.message,
          timestamp: msg.timestamp,
        };
        setState((prev) => ({
          ...prev,
          prints:
            prev.prints.length >= MAX_PRINT_ENTRIES
              ? [...prev.prints.slice(-(MAX_PRINT_ENTRIES - 1)), entry]
              : [...prev.prints, entry],
        }));
        return;
      }

      if (msg.type === "loaded") {
        if (msg.requestId !== activeLoadIdRef.current) return;
        const renderT = staticOnlyRef.current
          ? (fixedTimeRef.current ?? 0)
          : timeRef.current;
        timeRef.current = renderT;
        statusRef.current = "ready";
        setState((prev) => ({
          ...prev,
          status: "ready",
          error: null,
          t: renderT,
        }));
        sendRender(renderT);
        return;
      }

      if (msg.type === "frame") {
        if (msg.requestId < activeLoadIdRef.current) return;
        inFlightRenderRef.current = false;

        const now = performance.now();
        let nextFps = 0;
        if (isPlayingRef.current && lastFrameTimeRef.current !== null) {
          const dt = now - lastFrameTimeRef.current;
          if (dt > 0) {
            nextFps = Math.min(999, 1000 / dt);
          }
        }
        lastFrameTimeRef.current = isPlayingRef.current ? now : null;

        setState((prev) => ({
          ...prev,
          frame: msg.frame,
          lastFrameMs: msg.durationMs,
          t: msg.t,
          fps: isPlayingRef.current
            ? prev.fps > 0 && nextFps > 0
              ? prev.fps * 0.7 + nextFps * 0.3
              : nextFps
            : 0,
        }));

        if (pendingRenderTimeRef.current !== null && statusRef.current === "ready") {
          const nextPendingT = pendingRenderTimeRef.current;
          pendingRenderTimeRef.current = null;
          sendRender(nextPendingT);
        }
        return;
      }

      if (msg.type === "error") {
        if (msg.requestId < activeLoadIdRef.current) return;
        inFlightRenderRef.current = false;
        pendingRenderTimeRef.current = null;
        lastFrameTimeRef.current = null;
        statusRef.current = "error";
        setState((prev) => ({
          ...prev,
          status: "error",
          error: msg.error,
          lastFrameMs: msg.durationMs,
          fps: 0,
        }));
      }
    };

    worker.onerror = (event) => {
      inFlightRenderRef.current = false;
      pendingRenderTimeRef.current = null;
      statusRef.current = "error";
      setState((prev) => ({
        ...prev,
        status: "error",
        error: {
          code: "RUNTIME_ERROR",
          message: event.message || "Lua worker failed.",
        },
        fps: 0,
      }));
    };

    if (autoLoadRef.current && initialCodeRef.current.length > 0) {
      load(initialCodeRef.current);
    }

    return () => {
      postToWorker(worker, { type: "dispose" });
      worker.terminate();
      workerRef.current = null;
    };
  }, [load, sendRender]);

  useEffect(() => {
    if (!state.isPlaying || staticOnly || state.status !== "ready") {
      return;
    }

    let rafId = 0;
    let lastTick = performance.now();
    let accumulator = 0;

    const tick = (now: number) => {
      const elapsed = Math.min(250, now - lastTick);
      lastTick = now;
      accumulator += elapsed;

      if (accumulator >= FRAME_INTERVAL_MS && !inFlightRenderRef.current) {
        const nextT = timeRef.current + accumulator / 1000;
        const loop = loopDurationRef.current;
        timeRef.current = loop && loop > 0 ? nextT % loop : nextT;
        accumulator = 0;
        sendRender(timeRef.current);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [state.isPlaying, staticOnly, state.status, sendRender]);

  const play = useCallback(() => {
    if (staticOnlyRef.current) return;
    setState((prev) => (prev.isPlaying ? prev : { ...prev, isPlaying: true }));
  }, []);

  const pause = useCallback(() => {
    lastFrameTimeRef.current = null;
    setState((prev) =>
      prev.isPlaying ? { ...prev, isPlaying: false, fps: 0 } : prev,
    );
  }, []);

  const togglePlay = useCallback(() => {
    if (staticOnlyRef.current) return;
    setState((prev) => {
      const next = !prev.isPlaying;
      if (!next) lastFrameTimeRef.current = null;
      return { ...prev, isPlaying: next, fps: next ? prev.fps : 0 };
    });
  }, []);

  const setTime = useCallback(
    (t: number) => {
      const nextT = Math.max(0, t);
      timeRef.current = nextT;
      setState((prev) => ({ ...prev, t: nextT }));
      if (statusRef.current === "ready") {
        sendRender(nextT);
      }
    },
    [sendRender],
  );

  const resetTime = useCallback(() => {
    lastFrameTimeRef.current = null;
    setTime(0);
  }, [setTime]);

  const clearPrints = useCallback(() => {
    setState((prev) => (prev.prints.length === 0 ? prev : { ...prev, prints: [] }));
  }, []);

  return {
    state,
    load,
    play,
    pause,
    togglePlay,
    resetTime,
    setTime,
    clearPrints,
  };
}

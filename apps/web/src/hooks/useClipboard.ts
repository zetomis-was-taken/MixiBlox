import { useCallback, useEffect, useRef, useState } from "react";

interface UseClipboardOptions {
  resetMs?: number;
}

export function useClipboard<T = true>({
  resetMs = 1800,
}: UseClipboardOptions = {}) {
  const [copiedKey, setCopiedKey] = useState<T | null>(null);
  const [errorKey, setErrorKey] = useState<T | null>(null);
  const timerRef = useRef<number | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const scheduleReset = useCallback(() => {
    clearTimer();
    timerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
      setErrorKey(null);
      timerRef.current = null;
    }, resetMs);
  }, [clearTimer, resetMs]);

  const copy = useCallback(
    async (text: string, key: T = true as T): Promise<boolean> => {
      try {
        if (!navigator.clipboard?.writeText) {
          throw new Error("Clipboard unavailable");
        }
        await navigator.clipboard.writeText(text);
        setErrorKey(null);
        setCopiedKey(key);
        scheduleReset();
        return true;
      } catch {
        setCopiedKey(null);
        setErrorKey(key);
        scheduleReset();
        return false;
      }
    },
    [scheduleReset],
  );

  const reset = useCallback(() => {
    clearTimer();
    setCopiedKey(null);
    setErrorKey(null);
  }, [clearTimer]);

  return {
    copied: copiedKey !== null,
    copiedKey,
    error: errorKey !== null,
    errorKey,
    copy,
    reset,
  };
}

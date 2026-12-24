import type { Profile } from "@mixiblox/shared";
import { useCallback, useEffect, useState } from "react";
import { isAbortError } from "../lib/api";
import { fetchMyProfile } from "../lib/profileValidation";
import { supabase } from "../lib/supabase";
import type { UseProfileResult } from "../types/profile";

export function useProfile(): UseProfileResult {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);

  const retry = useCallback(() => {
    setRequestId((prev) => prev + 1);
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const data = await fetchMyProfile(signal);
        if (signal.aborted) return;
        setProfile(data);
        setLoading(false);
      } catch (err) {
        if (signal.aborted || isAbortError(err)) {
          return;
        }
        setError(
          err instanceof Error ? err.message : "Failed to load profile",
        );
        setLoading(false);
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [requestId]);

  return {
    profile,
    loading,
    error,
    retry,
    setProfile,
    signOut,
  };
}

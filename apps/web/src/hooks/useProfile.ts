import type { Profile } from "@mixiblox/shared";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { fetchMyProfile } from "../lib/profileValidation";
import { QUERY_STALE_TIME, queryKeys } from "../lib/queryClient";
import { supabase } from "../lib/supabase";
import type { UseProfileResult } from "../types/profile";
import { useAuth } from "./useAuth";

export function useProfile(): UseProfileResult {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: queryKeys.profile.me(user?.id),
    queryFn: ({ signal }) => fetchMyProfile(signal),
    enabled: Boolean(user?.id),
    staleTime: QUERY_STALE_TIME.DYNAMIC,
  });

  const { refetch } = query;
  const retry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const setProfile = useCallback(
    (profile: Profile) => {
      queryClient.setQueryData<Profile>(queryKeys.profile.me(user?.id), profile);
    },
    [queryClient, user?.id],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const error =
    user?.id && query.error
      ? query.error instanceof Error
        ? query.error.message
        : "Failed to load profile"
      : null;

  return {
    profile: user?.id ? (query.data ?? null) : null,
    loading: Boolean(user?.id) && query.isPending,
    error,
    retry,
    setProfile,
    signOut,
  };
}

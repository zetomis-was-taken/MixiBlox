import { useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { queryClient, queryKeys } from "../lib/queryClient";
import { supabase } from "../lib/supabase";
import type { AuthProviderProps } from "../types/auth";
import { AuthContext } from "./auth";

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const prevUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const next = session?.user ?? null;
      const nextUserId = next?.id ?? null;

      if (
        prevUserIdRef.current !== null &&
        prevUserIdRef.current !== nextUserId
      ) {
        queryClient.removeQueries({ queryKey: queryKeys.submissions.all });
        queryClient.removeQueries({ queryKey: queryKeys.profile.all });
      }
      prevUserIdRef.current = nextUserId;

      setUser((prev) => {
        if (
          prev &&
          next &&
          prev.id === next.id &&
          prev.updated_at === next.updated_at
        ) {
          return prev;
        }
        return next;
      });
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const value = useMemo(() => ({ loading, user }), [loading, user]);

  return <AuthContext value={value}>{children}</AuthContext>;
}

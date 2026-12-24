import { useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import type { AuthProviderProps } from "../types/auth";
import { AuthContext } from "./auth";

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser((prev) => {
        const next = session?.user ?? null;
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

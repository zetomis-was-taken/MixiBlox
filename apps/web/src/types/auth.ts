import type { User } from "@supabase/supabase-js";
import type { ReactNode } from "react";

export interface AuthContextValue {
  loading: boolean;
  user: User | null;
}

export interface AuthProviderProps {
  children: ReactNode;
}

export interface ProtectRouteProps {
  children?: ReactNode;
}

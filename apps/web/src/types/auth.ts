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

export interface GuestRouteProps {
  children?: ReactNode;
}

export interface AuthRedirectState {
  from?: {
    pathname: string;
    search?: string;
    hash?: string;
  };
}

export interface AuthPageShellProps {
  code: string;
  badge: string;
  title: string;
  subtitle: string;
  footerText: string;
  footerLinkText: string;
  footerLinkTo: string;
  children: ReactNode;
}

export interface LoginFieldErrors {
  email?: string;
  password?: string;
}

export interface RegisterFieldErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export interface AuthAlertProps {
  tone: "danger" | "success";
  message: string;
}

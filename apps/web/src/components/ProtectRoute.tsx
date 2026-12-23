import { Navigate, Outlet } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import type { ProtectRouteProps } from "../types/auth";
import { LoadingState } from "./ui";

export function ProtectRoute({ children }: ProtectRouteProps) {
  const { loading, user } = useAuth();

  if (loading) {
    return <LoadingState />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children ?? <Outlet />;
}

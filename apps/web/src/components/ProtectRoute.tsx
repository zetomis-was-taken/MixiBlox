import { Navigate, Outlet } from "react-router";
import { useAuth } from "../contexts/AuthContext";
import type { ProtectRouteProps } from "../types/auth";

export function ProtectRoute({ children }: ProtectRouteProps) {
  const { loading, user } = useAuth();

  if (loading) {
    return null;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children ?? <Outlet />;
}

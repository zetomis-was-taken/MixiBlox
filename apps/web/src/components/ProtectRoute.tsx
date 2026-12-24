import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";
import type { ProtectRouteProps } from "../types/auth";
import { LoadingState } from "./ui";

export function ProtectRoute({ children }: ProtectRouteProps) {
  const { loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingState className="min-h-screen" />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children ?? <Outlet />;
}

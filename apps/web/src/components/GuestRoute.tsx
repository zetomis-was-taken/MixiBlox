import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { getRedirectPath } from "../lib/authValidation";
import type { GuestRouteProps } from "../types/auth";
import { LoadingState } from "./ui";

export function GuestRoute({ children }: GuestRouteProps) {
  const { loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingState className="min-h-screen" />;
  }

  if (user) {
    return <Navigate to={getRedirectPath(location.state)} replace />;
  }

  return children ?? <Outlet />;
}

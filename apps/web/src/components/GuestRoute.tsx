import { useCallback, useMemo, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { getRedirectPath } from "../lib/authValidation";
import type { GuestRouteProps } from "../types/auth";
import type { LandingOutletContext } from "../types/landing";
import { LandingIntroOverlay } from "./landing/LandingIntroOverlay";
import { LoadingState } from "./ui";

export function GuestRoute({ children }: GuestRouteProps) {
  const { loading, user } = useAuth();
  const location = useLocation();
  const isLanding = location.pathname === "/";
  const [showLandingOverlay, setShowLandingOverlay] = useState(isLanding);
  const handleOverlayFinish = useCallback(() => {
    setShowLandingOverlay(false);
  }, []);
  const outletContext = useMemo<LandingOutletContext>(
    () => ({ landingIntroDone: !showLandingOverlay }),
    [showLandingOverlay],
  );

  if (isLanding) {
    if (!loading && user) {
      return <Navigate to={getRedirectPath(location.state)} replace />;
    }

    return (
      <>
        {!loading && (children ?? <Outlet context={outletContext} />)}
        {showLandingOverlay && (
          <LandingIntroOverlay
            key="landing-intro"
            ready={!loading}
            onFinish={handleOverlayFinish}
          />
        )}
      </>
    );
  }

  if (loading) {
    return <LoadingState className="min-h-screen" />;
  }

  if (user) {
    return <Navigate to={getRedirectPath(location.state)} replace />;
  }

  return children ?? <Outlet />;
}

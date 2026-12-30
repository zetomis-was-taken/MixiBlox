import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router";
import { GuestRoute } from "./components/GuestRoute";
import { AppLayout } from "./components/layout/AppLayout";
import { ProtectRoute } from "./components/ProtectRoute";
import { LoadingState } from "./components/ui";
import { LandingPage } from "./pages/LandingPage";
const LoginPage = lazy(() =>
  import("./pages/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import("./pages/RegisterPage").then((m) => ({ default: m.RegisterPage })),
);
const HomePage = lazy(() =>
  import("./pages/HomePage").then((m) => ({ default: m.HomePage })),
);
const ChallengesPage = lazy(() =>
  import("./pages/ChallengesPage").then((m) => ({ default: m.ChallengesPage })),
);
const ChallengeDetailPage = lazy(() =>
  import("./pages/ChallengeDetailPage").then((m) => ({
    default: m.ChallengeDetailPage,
  })),
);
const SandboxPage = lazy(() =>
  import("./pages/SandboxPage").then((m) => ({ default: m.SandboxPage })),
);
const SubmissionsPage = lazy(() =>
  import("./pages/SubmissionsPage").then((m) => ({
    default: m.SubmissionsPage,
  })),
);
const SubmissionDetailPage = lazy(() =>
  import("./pages/SubmissionDetailPage").then((m) => ({
    default: m.SubmissionDetailPage,
  })),
);
const ProfilePage = lazy(() =>
  import("./pages/ProfilePage").then((m) => ({ default: m.ProfilePage })),
);
const DocsLayout = lazy(() =>
  import("./components/docs/DocsLayout").then((m) => ({
    default: m.DocsLayout,
  })),
);
const DocsPage = lazy(() =>
  import("./pages/DocsPage").then((m) => ({ default: m.DocsPage })),
);
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage })),
);

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingState className="min-h-screen" />}>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>
          <Route element={<DocsLayout />}>
            <Route path="/docs" element={<DocsPage />} />
            <Route path="/docs/:slug" element={<DocsPage />} />
          </Route>
          <Route element={<AppLayout />}>
            <Route path="/sandbox" element={<SandboxPage />} />
            <Route path="/challenges" element={<ChallengesPage />} />
            <Route
              path="/challenges/:slug"
              element={<ChallengeDetailPage />}
            />
          </Route>
          <Route element={<ProtectRoute />}>
            <Route element={<AppLayout />}>
              <Route path="/home" element={<HomePage />} />
              <Route path="/submissions" element={<SubmissionsPage />} />
              <Route
                path="/submissions/:id"
                element={<SubmissionDetailPage />}
              />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

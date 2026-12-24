import { useState } from "react";
import { Link } from "react-router";
import { AvatarUploadSection } from "../components/profile/AvatarUploadSection";
import { PasswordForm } from "../components/profile/PasswordForm";
import { UsernameForm } from "../components/profile/UsernameForm";
import {
  Button,
  ErrorState,
  Heading,
  LoadingState,
  Panel,
} from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useProfile } from "../hooks/useProfile";
import { buttonClassName } from "../lib/buttonStyles";
import {
  formatProfileDate,
  getProfileInitials,
} from "../lib/profileValidation";

export function ProfilePage() {
  const { user } = useAuth();
  const { profile, loading, error, retry, setProfile, signOut } = useProfile();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  }

  if (loading) {
    return (
      <div className="w-full max-w-4xl px-5 py-6 sm:px-10 sm:py-10">
        <LoadingState label="Loading profile..." />
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="w-full max-w-4xl px-5 py-6 sm:px-10 sm:py-10">
        <ErrorState
          code="SYS // PROFILE"
          message={error ?? "Profile not found."}
          onRetry={retry}
          className="mx-0"
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl px-5 py-6 sm:px-10 sm:py-10 flex flex-col gap-6">
      <Panel
        variant="strong"
        code="SYS // PROFILE"
        bodyClassName="p-5 sm:p-6 flex flex-col gap-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="h-16 w-16 shrink-0 border-2 border-vh-border-strong bg-vh-ink-surface text-vh-ink-inverse flex items-center justify-center overflow-hidden">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={`${profile.username} avatar`}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-display text-2xl font-extrabold">
                  {getProfileInitials(profile.username)}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1 min-w-0">
              <Heading as="h1" variant="section" className="truncate">
                {profile.username}
              </Heading>
              {user?.email && (
                <p className="font-mono text-xs text-vh-ink-secondary truncate">
                  {user.email}
                </p>
              )}
              <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-vh-ink-muted">
                Joined {formatProfileDate(profile.createdAt)}
              </p>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            disabled={signingOut}
            onClick={() => void handleSignOut()}
          >
            {signingOut ? "Signing out..." : "Sign Out"}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-vh-border">
          <Link
            to="/submissions"
            className={buttonClassName({ variant: "secondary", size: "sm" })}
          >
            Submissions
          </Link>
          <Link
            to="/challenges"
            className={buttonClassName({ variant: "primary", size: "sm" })}
          >
            Challenges &gt;&gt;
          </Link>
        </div>
      </Panel>

      <AvatarUploadSection profile={profile} onUpdated={setProfile} />
      <UsernameForm profile={profile} onUpdated={setProfile} />
      <PasswordForm email={user?.email} />
    </div>
  );
}

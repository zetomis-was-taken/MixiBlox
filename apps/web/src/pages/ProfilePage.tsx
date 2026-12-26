import { useState } from "react";
import { Avatar } from "@base-ui/react/avatar";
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
    return <LoadingState label="Loading profile..." />;
  }

  if (error || !profile) {
    return (
      <ErrorState
        message={error ?? "Profile not found."}
        onRetry={retry}
        className="mx-0"
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-vh-border pb-5">
        <div className="flex flex-col gap-1">
          <Heading as="h1" variant="display">
            Profile
          </Heading>
          <p className="text-sm text-vh-ink-secondary">
            Manage your account details and credentials.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={signingOut}
          onClick={() => void handleSignOut()}
        >
          {signingOut ? "Signing out..." : "Sign Out"}
        </Button>
      </header>

      <Panel variant="canvas" bodyClassName="p-5 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Avatar.Root className="h-16 w-16 shrink-0 border border-vh-border bg-vh-surface-alt text-vh-ink flex items-center justify-center overflow-hidden">
              {profile.avatarUrl && (
                <Avatar.Image
                  src={profile.avatarUrl}
                  alt={`${profile.username} avatar`}
                  className="h-full w-full object-cover"
                />
              )}
              <Avatar.Fallback className="font-display text-2xl font-extrabold">
                {getProfileInitials(profile.username)}
              </Avatar.Fallback>
            </Avatar.Root>

            <div className="flex flex-col gap-1 min-w-0">
              <Heading as="h2" variant="section" className="truncate">
                {profile.username}
              </Heading>
              {user?.email && (
                <p className="font-mono text-xs text-vh-ink-secondary truncate">
                  {user.email}
                </p>
              )}
              <p className="font-mono text-xs text-vh-ink-muted">
                Joined {formatProfileDate(profile.createdAt)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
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
              Challenges
            </Link>
          </div>
        </div>
      </Panel>

      <AvatarUploadSection profile={profile} onUpdated={setProfile} />
      <UsernameForm profile={profile} onUpdated={setProfile} />
      <PasswordForm email={user?.email} />
    </div>
  );
}
